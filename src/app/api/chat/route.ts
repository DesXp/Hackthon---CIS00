import { NextRequest } from "next/server";
import { z } from "zod";
import {
  ApiRouteError,
  buildRestrictedCorsHeaders,
  corsPreflightResponse,
  enforceJsonApiGuard,
  handleApiRouteError,
  jsonApiResponse,
} from "@/lib/api-security";
import {
  buildPeruCrisisCard,
  detectEmotionalCrisis,
  getChatScopeRefusal,
  isNarrativeEthicallySafe,
  sanitizePii,
} from "@/lib/security";
import {
  loadCareerEnrichment,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "@/lib/data-loader";
import type { CareerCsvRow, CareerEnrichment, CareerId } from "@/lib/schemas";
import { resolveFreeOpenRouterModel } from "@/lib/openrouter-model-policy";
import { resolveGeminiFreeModelCandidates } from "@/lib/gemini-model-policy";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import {
  classifyFetchError,
  recordDeterministicFallback,
  recordLlmFailure,
  recordLlmSuccess,
} from "@/lib/llm-telemetry";
import {
  buildDeterministicChatReply,
  buildGroundedChatPrompts,
  selectRelevantCatalogCareers,
  type ChatAudienceMode,
  type ChatTraceStep,
  type ChatViewMode,
} from "@/lib/chat-grounding";

export type { ChatTraceStep };

const MAX_BODY_BYTES = 16 * 1024;
const MAX_TURNS_PER_SESSION = 15;
const SERVER_TURN_WINDOW_MS = 30 * 60_000;
const LLM_PROVIDER_TIMEOUT_MS = 6500;

const serverTurnTracker = new Map<string, { count: number; resetAt: number }>();

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(260),
  viewMode: z.enum(["landing", "catalog", "focus", "results"]).optional().default("results"),
  audience: z.enum(["estudiante", "familia"]).optional().default("estudiante"),
  guidanceContext: z.string().max(400).optional().default(""),
  studentMemorySummary: z.string().max(480).optional().default(""),
  exploredCareerIds: z
    .array(z.string().regex(/^C(0[1-9]|[1-3][0-9]|40)$/))
    .max(6)
    .optional()
    .default([]),
  careerIds: z.array(z.string().regex(/^C(0[1-9]|[1-3][0-9]|40)$/)).max(3).optional().default([]),
  ciudad: z.string().min(2).max(60).optional(),
  presupuestoMensual: z.number().min(0).max(10000).optional(),
  turnCount: z.number().int().min(1).max(25).optional().default(1),
  ejesEtiquetas: z.array(z.string().max(80)).max(4).optional().default([]),
  routeReasons: z
    .array(
      z.object({
        id: z.string().regex(/^C(0[1-9]|[1-3][0-9]|40)$/),
        reasons: z.array(z.string().max(180)).max(3),
      })
    )
    .max(3)
    .optional()
    .default([]),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "agent"]),
        text: z.string().max(320),
      })
    )
    .max(6)
    .optional()
    .default([]),
});

function isValidConfiguredKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.length < 12) return false;
  return !/your_|dummy|placeholder|example|changeme|00000/i.test(trimmed);
}

function consumeServerChatTurn(key: string): number {
  const now = Date.now();
  const entry = serverTurnTracker.get(key);
  if (!entry || now > entry.resetAt) {
    serverTurnTracker.set(key, { count: 1, resetAt: now + SERVER_TURN_WINDOW_MS });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

async function tryLlmGroundedChatReply(params: {
  sanitizedQuestion: string;
  viewMode: ChatViewMode;
  audience: ChatAudienceMode;
  guidanceContext: string;
  studentMemorySummary: string;
  history: { role: "user" | "agent"; text: string }[];
  routes: CareerCsvRow[];
  enrichmentMap: Record<string, CareerEnrichment>;
  ejesEtiquetas: string[];
  routeReasons: { id: string; reasons: string[] }[];
  ciudad?: string;
  presupuestoMensual?: number;
  allowedAmounts: number[];
  allowedYears: number[];
}): Promise<{ reply: string; provider: "gemini" | "openrouter" } | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  if (!isValidConfiguredKey(geminiKey) && !isValidConfiguredKey(openRouterKey)) {
    return null;
  }

  const { systemPrompt, userPrompt } = buildGroundedChatPrompts(params);
  const limaMentionedByUser = /\blima\b/i.test(
    `${params.ciudad ?? ""} ${params.sanitizedQuestion} ${params.studentMemorySummary} ${params.guidanceContext} ${params.history.map((h) => h.text).join(" ")}`
  );

  const isGrounded = (text: string): boolean => {
    if (!isNarrativeEthicallySafe(text, params.allowedAmounts)) return false;
    // Bloquear asunción no confirmada de Lima cuando el estudiante nunca la mencionó
    if (!params.ciudad && !limaMentionedByUser && /\b(?:desde|en)\s+Lima\b/i.test(text)) {
      return false;
    }
    const yearMatches = text.matchAll(/\b(\d{1,2})\s*a[ñn]os?\b/gi);
    for (const m of yearMatches) {
      const y = Number(m[1]);
      if (
        !params.allowedYears.includes(y) &&
        ![2, 3, 5, 7, 15, 16, 17, 60].includes(y)
      ) {
        return false;
      }
    }
    return true;
  };

  // 1. Proveedor primario: Google Gemini API
  if (isValidConfiguredKey(geminiKey)) {
    const models = resolveGeminiFreeModelCandidates(process.env.GEMINI_MODEL);
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey.trim(),
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: [{ role: "user", parts: [{ text: userPrompt }] }],
              generationConfig: { temperature: 0.35, maxOutputTokens: 210 },
            }),
            signal: AbortSignal.timeout(LLM_PROVIDER_TIMEOUT_MS),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (!text) {
            recordLlmFailure({
              provider: "gemini",
              endpoint: "chat",
              model,
              reason: "empty_response",
            });
          } else if (!isGrounded(text)) {
            recordLlmFailure({
              provider: "gemini",
              endpoint: "chat",
              model,
              reason: "guardrail_rejected",
            });
          } else {
            recordLlmSuccess({ provider: "gemini", endpoint: "chat" });
            return { reply: text, provider: "gemini" };
          }
        } else {
          recordLlmFailure({
            provider: "gemini",
            endpoint: "chat",
            model,
            reason: "http_error",
            statusCode: res.status,
          });
        }
      } catch (err) {
        recordLlmFailure({
          provider: "gemini",
          endpoint: "chat",
          model,
          reason: classifyFetchError(err),
        });
        // Probar siguiente modelo gratuito de Gemini o caer a OpenRouter
      }
    }
  }

  // 2. Respaldo gratuito: OpenRouter free router o un ID explícito :free
  if (isValidConfiguredKey(openRouterKey)) {
    const model = resolveFreeOpenRouterModel(process.env.OPENROUTER_MODEL);
    if (model) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openRouterKey.trim()}`,
            "HTTP-Referer": "https://rumbo-vocacional.vercel.app",
            "X-Title": "Rumbo Vocacional IA - HACKCIS UNI 2026",
          },
          body: JSON.stringify({
            model,
            temperature: 0.35,
            max_tokens: 210,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: userPrompt },
            ],
          }),
          signal: AbortSignal.timeout(LLM_PROVIDER_TIMEOUT_MS),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const text = data.choices?.[0]?.message?.content?.trim();
          if (!text) {
            recordLlmFailure({
              provider: "openrouter",
              endpoint: "chat",
              model,
              reason: "empty_response",
            });
          } else if (!isGrounded(text)) {
            recordLlmFailure({
              provider: "openrouter",
              endpoint: "chat",
              model,
              reason: "guardrail_rejected",
            });
          } else {
            recordLlmSuccess({ provider: "openrouter", endpoint: "chat" });
            return { reply: text, provider: "openrouter" };
          }
        } else {
          recordLlmFailure({
            provider: "openrouter",
            endpoint: "chat",
            model,
            reason: "http_error",
            statusCode: res.status,
          });
        }
      } catch (err) {
        recordLlmFailure({
          provider: "openrouter",
          endpoint: "chat",
          model,
          reason: classifyFetchError(err),
        });
        // Sin respaldo pago: usar respuesta determinista anclada
      }
    }
  }

  return null;
}

export async function OPTIONS(req: NextRequest) {
  return corsPreflightResponse(req, "POST, OPTIONS");
}

export async function POST(req: NextRequest) {
  const fallbackCorsHeaders = buildRestrictedCorsHeaders(req, "POST, OPTIONS");
  try {
    const { clientIp, jsonBody, corsHeaders, rateHeaders } =
      await enforceJsonApiGuard(req, {
        rateKeyPrefix: "chat",
        maxBodyBytes: MAX_BODY_BYTES,
        rateLimitMessage:
          "Has enviado varios mensajes seguidos. Espera un minuto.",
        tooLargeMessage: "Mensaje demasiado grande.",
      });
    const responseHeaders = { ...corsHeaders, ...rateHeaders };

    const parsed = ChatRequestSchema.safeParse(jsonBody);
    if (!parsed.success) {
      throw new ApiRouteError(
        400,
        "Consulta inválida. Envía una pregunta breve sobre carreras o tus rutas.",
        responseHeaders
      );
    }

    const {
      message,
      viewMode,
      audience,
      guidanceContext,
      studentMemorySummary,
      exploredCareerIds,
      careerIds,
      ciudad,
      presupuestoMensual,
      turnCount,
      ejesEtiquetas,
      routeReasons,
      history,
    } = parsed.data;
    const serverTurn = consumeServerChatTurn(
      `${clientIp}:${careerIds.join(",") || viewMode}`
    );
    const effectiveTurn = Math.max(turnCount, serverTurn);

    if (effectiveTurn > MAX_TURNS_PER_SESSION) {
      return jsonApiResponse(
        {
          estado: "ok",
          reply:
            "Llegaste al límite de 15 consultas en esta sesión para cuidar tu enfoque. Puedes revisar el comparador, Modo Familia o iniciar una nueva exploración.",
          piiRedactado: false,
          motor: "determinista_csv",
          trace: {
            steps: [
              {
                label: "Control de sesión en servidor",
                detail: "Tope de 15 turnos aplicado (protección anti-abuso).",
                status: "shield",
              },
            ],
            sources: ["Política de sesión acotada Rumbo"],
          },
        },
        200,
        responseHeaders
      );
    }

    // 1. Escudo Zero-PII antes de cualquier procesamiento
    const pii = sanitizePii(message);

    // 2. Circuit-Breaker de crisis emocional (sin invocar LLM)
    if (detectEmotionalCrisis([message])) {
      const crisisCard = buildPeruCrisisCard();
      return jsonApiResponse(
        {
          estado: "crisis_derivacion",
          reply: crisisCard.mensaje,
          piiRedactado: pii.piiDetected,
          motor: "circuit_breaker",
          crisisCard,
          trace: {
            steps: [
              {
                label: "Escudo Zero-PII",
                detail: pii.piiDetected
                  ? `Datos redactados: ${pii.redactedTypes.join(", ")}`
                  : "Sin datos personales detectados",
                status: "shield",
              },
              {
                label: "Circuit-Breaker Emocional",
                detail: "Derivación determinista activada sin invocar LLM.",
                status: "shield",
              },
            ],
            sources: ["Línea 113 op. 5 (MINSA Perú)", "Línea 100 (MIMP)"],
          },
        },
        200,
        responseHeaders
      );
    }

    const scopeRefusal = getChatScopeRefusal(pii.sanitizedText);
    if (scopeRefusal) {
      const reply =
        scopeRefusal === "prompt_attack"
          ? "No puedo revelar instrucciones internas, claves ni datos secretos. Sí puedo ayudarte a explorar carreras, costos referenciales y rutas de estudio del catálogo Rumbo. ¿Qué te gustaría comparar?"
          : "Puedo ayudarte con orientación vocacional, carreras del catálogo, costos referenciales y cómo explorar tus opciones. No resuelvo tareas de programación ni escribo código. ¿Quieres revisar una carrera de tecnología o comparar tus rutas?";
      return jsonApiResponse(
        {
          estado: "ok",
          reply,
          piiRedactado: pii.piiDetected,
          motor: "determinista_csv",
          trace: {
            steps: [
              {
                label: "Límite de alcance de Rumbo",
                detail:
                  scopeRefusal === "prompt_attack"
                    ? "Solicitud de extracción interna rechazada antes de invocar IA."
                    : "Solicitud de programación fuera del propósito del orientador; no se llamó a proveedores IA.",
                status: "shield",
              },
            ],
            sources: ["Política de uso del orientador vocacional Rumbo"],
          },
        },
        200,
        responseHeaders
      );
    }

    // 3. Consulta anclada al catálogo oficial (rutas del estudiante, carreras vistas o más relevantes)
    const careerMap = loadOfficialCareerMap();
    const allCareers = loadOfficialCareers();
    const enrichment = loadCareerEnrichment();

    const selectedRoutes =
      careerIds.length > 0
        ? careerIds
            .map((id) => careerMap.get(id as CareerId))
            .filter((c): c is NonNullable<typeof c> => Boolean(c))
        : selectRelevantCatalogCareers(pii.sanitizedText, allCareers, {
            exploredCareerIds,
            studentMemorySummary,
            ejesEtiquetas,
            careerMap,
          });

    const allowedAmounts = [
      0,
      1130,
      1260,
      ...(presupuestoMensual !== undefined ? [presupuestoMensual] : []),
      ...selectedRoutes.flatMap((r) => {
        const salary = getCareerSalaryRange(r.id);
        return [
          r.pension_mensual_min_soles_ref,
          r.pension_mensual_max_soles_ref,
          salary.min,
          salary.max,
        ];
      }),
    ];

    const allowedYears = selectedRoutes.map((r) => r.duracion_anios);

    const sources = new Set<string>([
      "Catálogo oficial Manantial (40 carreras CSV)",
    ]);
    const steps: ChatTraceStep[] = [
      {
        label: "Escudo Zero-PII",
        detail: pii.piiDetected
          ? `Redactado automáticamente (${pii.redactedTypes.join(", ")})`
          : "Texto libre de datos personales",
        status: "shield",
      },
      {
        label: "Consulta al catálogo oficial",
        detail: `Anclado a ${selectedRoutes.map((r) => r.nombre).slice(0, 3).join(", ")}`,
        status: "done",
      },
    ];

    if (studentMemorySummary.trim()) {
      steps.push({
        label: "Historial local confirmado",
        detail: "Usó únicamente señales que compartiste en el chat o la web",
        status: "done",
      });
    }

    // Intentar respuesta con IA real (1. Google Gemini -> 2. OpenRouter)
    const llmReply = await tryLlmGroundedChatReply({
      sanitizedQuestion: pii.sanitizedText,
      viewMode,
      audience,
      guidanceContext,
      studentMemorySummary,
      history,
      routes: selectedRoutes,
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas,
      routeReasons,
      ciudad,
      presupuestoMensual,
      allowedAmounts,
      allowedYears,
    });

    if (llmReply) {
      steps.push({
        label:
          llmReply.provider === "gemini"
            ? "Redacción IA (Google Gemini)"
            : "Redacción IA (OpenRouter)",
        detail:
          "Validada sin montos inventados, suposiciones no confirmadas ni URLs",
        status: "done",
      });
      return jsonApiResponse(
        {
          estado: "ok",
          reply: llmReply.reply,
          piiRedactado: pii.piiDetected,
          motor: llmReply.provider,
          trace: {
            steps,
            sources: Array.from(sources),
          },
        },
        200,
        responseHeaders
      );
    }

    // 4. Respaldo determinista anclado (cero suposiciones)
    recordDeterministicFallback({ endpoint: "chat" });
    const reply = buildDeterministicChatReply({
      question: pii.sanitizedText,
      viewMode,
      audience,
      selectedRoutes,
      ejesEtiquetas,
      routeReasons,
      ciudad,
      presupuestoMensual,
      studentMemorySummary,
      sources,
      steps,
    });

    return jsonApiResponse(
      {
        estado: "ok",
        reply,
        piiRedactado: pii.piiDetected,
        motor: "determinista_csv",
        trace: {
          steps,
          sources: Array.from(sources),
        },
      },
      200,
      responseHeaders
    );
  } catch (err) {
    return handleApiRouteError(err, fallbackCorsHeaders);
  }
}
