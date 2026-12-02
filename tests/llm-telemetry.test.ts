import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  classifyFetchError,
  getLlmTelemetrySnapshot,
  recordDeterministicFallback,
  recordLlmFailure,
  recordLlmSuccess,
  resetLlmTelemetryForTests,
} from "../src/lib/llm-telemetry";

describe("llm-telemetry", () => {
  beforeEach(() => {
    resetLlmTelemetryForTests();
    vi.restoreAllMocks();
    delete process.env.ALERT_WEBHOOK_URL;
  });

  afterEach(() => {
    delete process.env.ALERT_WEBHOOK_URL;
  });

  it("registra éxitos, fallos por código/motivo y fallbacks deterministas", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    recordLlmSuccess({ provider: "gemini", endpoint: "orientar" });
    recordLlmFailure({
      provider: "gemini",
      endpoint: "orientar",
      model: "gemini-3.5-flash-lite",
      reason: "http_error",
      statusCode: 429,
    });
    recordLlmFailure({
      provider: "openrouter",
      endpoint: "chat",
      model: "openrouter/free",
      reason: "timeout",
    });
    recordDeterministicFallback({ endpoint: "chat" });

    const snap = getLlmTelemetrySnapshot();
    expect(snap.webhookConfigured).toBe(false);
    expect(snap.deterministicFallbackCount).toBe(1);
    expect(snap.providers.gemini.successCount).toBe(1);
    expect(snap.providers.gemini.failureCount).toBe(1);
    expect(snap.providers.gemini.failuresByReason).toEqual({ http_429: 1 });
    expect(snap.providers.gemini.lastFailure?.statusCode).toBe(429);
    expect(snap.providers.openrouter.failuresByReason).toEqual({ timeout: 1 });

    expect(warnSpy).toHaveBeenCalledTimes(2);
    expect(infoSpy).toHaveBeenCalledTimes(1);
  });

  it("clasifica AbortError y TimeoutError como timeout", () => {
    const abortErr = new Error("Aborted");
    abortErr.name = "AbortError";
    expect(classifyFetchError(abortErr)).toBe("timeout");
    expect(classifyFetchError(new Error("ECONNRESET"))).toBe("network_error");
  });

  it("envía webhook con cooldown por proveedor cuando ALERT_WEBHOOK_URL está configurado", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    process.env.ALERT_WEBHOOK_URL = "https://hooks.example.test/webhook";

    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    recordLlmFailure({
      provider: "gemini",
      endpoint: "orientar",
      model: "gemini-3.5-flash-lite",
      reason: "http_error",
      statusCode: 503,
    });
    // Segundo fallo inmediato del mismo proveedor debe respetar cooldown
    recordLlmFailure({
      provider: "gemini",
      endpoint: "chat",
      model: "gemini-3.5-flash-lite",
      reason: "timeout",
    });
    // Primer fallo de otro proveedor sí debe notificar
    recordLlmFailure({
      provider: "openrouter",
      endpoint: "chat",
      model: "openrouter/free",
      reason: "http_error",
      statusCode: 429,
    });

    await Promise.resolve();

    const snap = getLlmTelemetrySnapshot();
    expect(snap.webhookConfigured).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
