export type LlmProviderName = "gemini" | "openrouter";
export type LlmEndpointName = "orientar" | "chat";

export type LlmFailureReason =
  | "http_error"
  | "timeout"
  | "network_error"
  | "empty_response"
  | "invalid_json"
  | "invalid_schema"
  | "guardrail_rejected";

export interface ProviderFailureRecord {
  at: string;
  endpoint: LlmEndpointName;
  model: string;
  reason: LlmFailureReason;
  statusCode?: number;
}

export interface ProviderStats {
  successCount: number;
  failureCount: number;
  lastSuccessAt: string | null;
  lastFailure: ProviderFailureRecord | null;
  failuresByReason: Record<string, number>;
}

export interface LlmTelemetrySnapshot {
  startedAt: string;
  webhookConfigured: boolean;
  providers: Record<LlmProviderName, ProviderStats>;
  deterministicFallbackCount: number;
}

interface InternalTelemetryState {
  startedAt: string;
  providers: Record<LlmProviderName, ProviderStats>;
  deterministicFallbackCount: number;
  lastAlertSentAt: Record<LlmProviderName, number>;
}

const ALERT_COOLDOWN_MS = 15 * 60 * 1000;
const WEBHOOK_TIMEOUT_MS = 3000;

const globalTelemetry = globalThis as unknown as {
  __rumboLlmTelemetry?: InternalTelemetryState;
};

function createEmptyProviderStats(): ProviderStats {
  return {
    successCount: 0,
    failureCount: 0,
    lastSuccessAt: null,
    lastFailure: null,
    failuresByReason: {},
  };
}

function getTelemetryState(): InternalTelemetryState {
  if (!globalTelemetry.__rumboLlmTelemetry) {
    globalTelemetry.__rumboLlmTelemetry = {
      startedAt: new Date().toISOString(),
      providers: {
        gemini: createEmptyProviderStats(),
        openrouter: createEmptyProviderStats(),
      },
      deterministicFallbackCount: 0,
      lastAlertSentAt: {
        gemini: 0,
        openrouter: 0,
      },
    };
  }
  return globalTelemetry.__rumboLlmTelemetry;
}

function resolveValidWebhookUrl(): string | null {
  const raw = process.env.ALERT_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    const isHttps = parsed.protocol === "https:";
    const isLocalHttp =
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
    return isHttps || isLocalHttp ? parsed.toString() : null;
  } catch {
    return null;
  }
}

async function dispatchWebhookAlert(
  webhookUrl: string,
  failure: ProviderFailureRecord & { provider: LlmProviderName }
): Promise<void> {
  const statusLabel = failure.statusCode ? ` (HTTP ${failure.statusCode})` : "";
  const message = `[Rumbo Vocacional IA] Fallo en proveedor ${failure.provider}${statusLabel} en /api/${failure.endpoint} | modelo=${failure.model} | motivo=${failure.reason} | ${failure.at}`;

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: message,
      content: message,
      rumboAlert: failure,
    }),
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
  });
}

function maybeNotifyWebhook(
  provider: LlmProviderName,
  failure: ProviderFailureRecord
): void {
  const webhookUrl = resolveValidWebhookUrl();
  if (!webhookUrl) return;

  const state = getTelemetryState();
  const now = Date.now();
  if (now - state.lastAlertSentAt[provider] < ALERT_COOLDOWN_MS) {
    return;
  }
  state.lastAlertSentAt[provider] = now;

  void dispatchWebhookAlert(webhookUrl, { provider, ...failure }).catch(() => {
    // Nunca propagar fallos del webhook hacia el flujo del estudiante
  });
}

export function classifyFetchError(err: unknown): LlmFailureReason {
  if (
    err instanceof Error &&
    (err.name === "AbortError" || err.name === "TimeoutError")
  ) {
    return "timeout";
  }
  return "network_error";
}

export function recordLlmSuccess(params: {
  provider: LlmProviderName;
  endpoint: LlmEndpointName;
}): void {
  const state = getTelemetryState();
  const stats = state.providers[params.provider];
  stats.successCount += 1;
  stats.lastSuccessAt = new Date().toISOString();
}

export function recordLlmFailure(params: {
  provider: LlmProviderName;
  endpoint: LlmEndpointName;
  model: string;
  reason: LlmFailureReason;
  statusCode?: number;
}): void {
  const state = getTelemetryState();
  const stats = state.providers[params.provider];
  const reasonKey =
    params.reason === "http_error" && params.statusCode
      ? `http_${params.statusCode}`
      : params.reason;

  const failureRecord: ProviderFailureRecord = {
    at: new Date().toISOString(),
    endpoint: params.endpoint,
    model: params.model,
    reason: params.reason,
    ...(params.statusCode !== undefined ? { statusCode: params.statusCode } : {}),
  };

  stats.failureCount += 1;
  stats.lastFailure = failureRecord;
  stats.failuresByReason[reasonKey] = (stats.failuresByReason[reasonKey] ?? 0) + 1;

  // Log estructurado sin PII ni API keys
  console.warn(
    "[rumbo-llm-fallback]",
    JSON.stringify({
      provider: params.provider,
      ...failureRecord,
    })
  );

  maybeNotifyWebhook(params.provider, failureRecord);
}

export function recordDeterministicFallback(params: {
  endpoint: LlmEndpointName;
}): void {
  const state = getTelemetryState();
  state.deterministicFallbackCount += 1;
  console.info(
    "[rumbo-llm-deterministic]",
    JSON.stringify({
      endpoint: params.endpoint,
      at: new Date().toISOString(),
    })
  );
}

export function getLlmTelemetrySnapshot(): LlmTelemetrySnapshot {
  const state = getTelemetryState();
  return {
    startedAt: state.startedAt,
    webhookConfigured: resolveValidWebhookUrl() !== null,
    deterministicFallbackCount: state.deterministicFallbackCount,
    providers: {
      gemini: {
        ...state.providers.gemini,
        failuresByReason: { ...state.providers.gemini.failuresByReason },
        lastFailure: state.providers.gemini.lastFailure
          ? { ...state.providers.gemini.lastFailure }
          : null,
      },
      openrouter: {
        ...state.providers.openrouter,
        failuresByReason: { ...state.providers.openrouter.failuresByReason },
        lastFailure: state.providers.openrouter.lastFailure
          ? { ...state.providers.openrouter.lastFailure }
          : null,
      },
    },
  };
}

export function resetLlmTelemetryForTests(): void {
  delete globalTelemetry.__rumboLlmTelemetry;
}
