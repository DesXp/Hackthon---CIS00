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
  sanitizePii,
} from "@/lib/security";
import {
  loadCareerEnrichment,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "@/lib/data-loader";
import type { CareerCsvRow, CareerId } from "@/lib/schemas";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import { recordDeterministicFallback } from "@/lib/llm-telemetry";
import {
  buildDeterministicChatReply,
  classifyChatTurnIntent,
  isCareerOptionsRequest,
  isOutsideVocationalScope,
  isQuestionAboutPreviousRoutes,
  selectRelevantCatalogCareers,
  type ChatTurnIntent,
  type ChatTraceStep,
} from "@/lib/chat-grounding";
import { tryLlmGroundedChatReply } from "@/lib/chat-llm";
import { isAffirmativeCatalogConfirmation } from "@/lib/chat-intent";
import {
  extractStudentSignalsFromText,
  interestIdToLabel,
} from "@/lib/student-memory";

export type { ChatTraceStep };

const MAX_BODY_BYTES = 16 * 1024;
const MAX_TURNS_PER_SESSION = 15;
const SERVER_TURN_WINDOW_MS = 30 * 60_000;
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

function normalizeChatText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getActiveInterestLabels(params: {
  question: string;
  history: { role: "user" | "agent"; text: string }[];
  studentMemorySummary: string;
  fallbackLabels: string[];
}): string[] {
  const recentUserTurns = [
    ...params.history.filter((turn) => turn.role === "user"),
    { role: "user" as const, text: params.question },
  ].reverse();

  for (const turn of recentUserTurns) {
    const ids = extractStudentSignalsFromText(turn.text).interesesIds ?? [];
    if (ids.length > 0) return ids.map(interestIdToLabel).slice(0, 3);
  }

  const memoryIds =
    extractStudentSignalsFromText(params.studentMemorySummary).interesesIds ?? [];
  if (memoryIds.length > 0) return memoryIds.map(interestIdToLabel).slice(0, 3);

  return params.fallbackLabels.slice(0, 3);
}

function hasPreviousRouteReference(params: {
  question: string;
  history: { role: "user" | "agent"; text: string }[];
  routes: CareerCsvRow[];
}): boolean {
  if (classifyChatTurnIntent(params.question) === "interest_share") return false;
  const namesAndIds = params.routes.flatMap((route) => [route.nombre, route.id]);
  if (isQuestionAboutPreviousRoutes(params.question, namesAndIds)) return true;

  const historyHasRoutes = params.history.some(
    (turn) =>
      turn.role === "agent" &&
      params.routes.some((route) =>
        normalizeChatText(turn.text).includes(normalizeChatText(route.nombre))
      )
  );
  const refersDeictically =
    /\b(esa|ese|esas|esos|esta|este|estas|estos|la primera|la segunda|la tercera|por que|encaja|compara|costo|duracion|pension|sueldo)\b/i.test(
      normalizeChatText(params.question)
    );
  return historyHasRoutes && refersDeictically;
}

function hasConsentForOutsideCatalogIdeas(
  question: string,
  history: { role: "user" | "agent"; text: string }[]
): boolean {
  const normalizedQuestion = normalizeChatText(question);
  if (
    /\b(fuera del catalogo|ideas generales|opciones no incluidas|aunque no aparezca en el catalogo|fuera de la lista)\b/.test(
      normalizedQuestion
    )
  ) {
    return true;
  }

  const lastAgentTurn = [...history].reverse().find((turn) => turn.role === "agent");
  const assistantOfferedExpansion = Boolean(
    lastAgentTurn &&
      /ideas generales fuera del catalogo|explorar ideas fuera del catalogo/i.test(
        normalizeChatText(lastAgentTurn.text)
      )
  );
  return (
    assistantOfferedExpansion &&
    /^(si|claro|dale|adelante|por favor|quiero|me gustaria|cuentame|cuentame mas)\b/.test(
      normalizedQuestion.trim()
    )
  );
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
          : "Soy Rumbo, una demo de orientación vocacional. Esta versión conversa sobre intereses, habilidades y las carreras de nuestro catálogo, pero no resuelve tareas de código y su información es parcial. La iremos ampliando en próximas actualizaciones. ¿Quieres explorar alguna actividad o carrera?";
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

    if (isOutsideVocationalScope(pii.sanitizedText, history)) {
      return jsonApiResponse(
        {
          estado: "ok",
          reply:
            "Soy Rumbo, una demo de orientación vocacional. Esta versión trabaja con información parcial sobre intereses, habilidades y las 40 carreras del catálogo Manantial, así que no tengo datos completos para esa consulta. La iremos ampliando en próximas actualizaciones. Si quieres, podemos volver a explorar una actividad, habilidad o carrera.",
          piiRedactado: pii.piiDetected,
          motor: "determinista_csv",
          trace: {
            steps: [
              {
                label: "Alcance de la demo",
                detail:
                  "La consulta no corresponde a orientación vocacional; se explicó el alcance sin llamar al proveedor IA.",
                status: "shield",
              },
            ],
            sources: ["Alcance de la demo Rumbo Vocacional IA"],
          },
        },
        200,
        responseHeaders
      );
    }

    // 3. El contexto de carreras se selecciona por la intención actual, no por tener rutas previas.
    const careerMap = loadOfficialCareerMap();
    const allCareers = loadOfficialCareers();
    const enrichment = loadCareerEnrichment();
    const previousRouteCareers = Array.from(
      new Map(
        [...careerIds, ...exploredCareerIds]
          .map((id) => careerMap.get(id as CareerId))
          .filter((career): career is NonNullable<typeof career> => Boolean(career))
          .map((career) => [career.id, career] as const)
      ).values()
    );
    const previousRouteNames = previousRouteCareers.flatMap((career) => [
      career.nombre,
      career.id,
    ]);
    const mentionsCatalogCareer = allCareers.some((career) => {
      const normalizedName = normalizeChatText(career.nombre);
      return normalizedName.length >= 5 &&
        normalizeChatText(pii.sanitizedText).includes(normalizedName);
    });
    const intentCandidate = classifyChatTurnIntent(
      pii.sanitizedText,
      previousRouteNames
    );
    const intent: ChatTurnIntent =
      intentCandidate === "interest_share" || intentCandidate === "previous_routes"
        ? intentCandidate
        : intentCandidate === "career_request" ||
            isCareerOptionsRequest(pii.sanitizedText) ||
            isAffirmativeCatalogConfirmation(pii.sanitizedText, history) ||
            mentionsCatalogCareer
          ? "career_request"
          : "general";
    const refersToPreviousRoutes = hasPreviousRouteReference({
      question: pii.sanitizedText,
      history,
      routes: previousRouteCareers,
    });
    const activeInterestLabels = getActiveInterestLabels({
      question: pii.sanitizedText,
      history,
      studentMemorySummary,
      fallbackLabels: ejesEtiquetas,
    });
    const effectiveIntent = refersToPreviousRoutes ? "previous_routes" : intent;
    const allowOutsideCatalogIdeas = hasConsentForOutsideCatalogIdeas(
      pii.sanitizedText,
      history
    );

    const careerSearchQuery = [
      pii.sanitizedText,
      ...history
        .filter((turn) => turn.role === "user")
        .slice(-3)
        .map((turn) => turn.text),
    ]
      .join(" ")
      .trim();

    const selectedRoutes =
      effectiveIntent === "previous_routes"
        ? previousRouteCareers
        : effectiveIntent === "career_request" && !allowOutsideCatalogIdeas
          ? selectRelevantCatalogCareers(careerSearchQuery, allCareers, {
              studentMemorySummary: "",
              ejesEtiquetas: activeInterestLabels,
              // Previously explored routes only apply when the current turn refers to them.
              exploredCareerIds: [],
              careerMap,
            })
          : [];
    const effectiveRouteReasons =
      effectiveIntent === "previous_routes" ? routeReasons : [];
    const catalogMatchStatus:
      | "matched"
      | "no_match"
      | "needs_interest"
      | "not_searched" =
      selectedRoutes.length > 0
        ? "matched"
        : effectiveIntent === "career_request"
          ? activeInterestLabels.length > 0
            ? "no_match"
            : "needs_interest"
          : "not_searched";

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
        label:
          effectiveIntent === "career_request" ||
          effectiveIntent === "previous_routes"
            ? "Consulta al catálogo oficial"
            : "Seguimiento de la conversación",
        detail:
          selectedRoutes.length > 0
            ? `Usó opciones pertinentes: ${selectedRoutes.map((r) => r.nombre).slice(0, 3).join(", ")}`
            : effectiveIntent === "career_request"
              ? "No usó carreras genéricas para completar una lista"
              : "Respondió al turno sin forzar una lista de carreras",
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
      intent: effectiveIntent,
      activeInterestLabels,
      catalogMatchStatus,
      allCareers,
      allowOutsideCatalogIdeas,
      viewMode,
      audience,
      guidanceContext,
      studentMemorySummary,
      history,
      routes: selectedRoutes,
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: activeInterestLabels,
      routeReasons: effectiveRouteReasons,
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
      intent: effectiveIntent,
      allowOutsideCatalogIdeas,
      selectedRoutes,
      ejesEtiquetas: activeInterestLabels,
      routeReasons: effectiveRouteReasons,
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
