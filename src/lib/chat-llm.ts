import { isNarrativeEthicallySafe, sanitizePii } from "@/lib/security";
import type { CareerCsvRow, CareerEnrichment } from "@/lib/schemas";
import { resolveFreeOpenRouterModel } from "@/lib/openrouter-model-policy";
import { resolveGeminiFreeModelCandidates } from "@/lib/gemini-model-policy";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import {
  classifyFetchError,
  recordLlmFailure,
  recordLlmSuccess,
} from "@/lib/llm-telemetry";
import {
  buildGroundedChatPrompts,
  type ChatAudienceMode,
  type ChatTurnIntent,
  type ChatViewMode,
} from "@/lib/chat-grounding";

const LLM_PROVIDER_TIMEOUT_MS = 6500;

function isValidConfiguredKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  if (trimmed.length < 12) return false;
  return !/your_|dummy|placeholder|example|changeme|00000/i.test(trimmed);
}

function normalizeChatText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export async function tryLlmGroundedChatReply(params: {
  sanitizedQuestion: string;
  intent: ChatTurnIntent;
  activeInterestLabels: string[];
  catalogMatchStatus: "matched" | "no_match" | "needs_interest" | "not_searched";
  allCareers: CareerCsvRow[];
  allowOutsideCatalogIdeas: boolean;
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
    const normalizedReply = normalizeChatText(text);
    const allowedCareerIds = new Set(params.routes.map((career) => career.id));
    const allowedCareerNames = params.routes.map((career) =>
      normalizeChatText(career.nombre)
    );
    const unanchoredOfficialCareer = params.allCareers.some(
      (career) =>
        !allowedCareerIds.has(career.id) &&
        !allowedCareerNames.some((allowedName) =>
          allowedName.includes(normalizeChatText(career.nombre))
        ) &&
        normalizedReply.includes(normalizeChatText(career.nombre))
    );
    if (
      (params.intent !== "general" || params.allowOutsideCatalogIdeas) &&
      unanchoredOfficialCareer
    ) {
      return false;
    }

    if (
      params.intent === "interest_share" &&
      /\b(te recomiendo|te sugiero|podrias estudiar|una carrera (?:podria|que podrias)|carreras? como|las carreras son|opciones (?:son|serian|podrian ser)|profesiones como)\b/i.test(
        normalizedReply
      )
    ) {
      return false;
    }
    if (
      params.catalogMatchStatus === "no_match" &&
      !params.allowOutsideCatalogIdeas &&
      /\b(te recomiendo|te sugiero|podrias estudiar|una carrera (?:podria|que podrias)|carreras? como|opciones? (?:son|serian|podrian ser)|algunas carreras (?:son|podrian ser)|profesiones como)\b/i.test(
        normalizedReply
      )
    ) {
      return false;
    }
    if (
      params.allowOutsideCatalogIdeas &&
      params.routes.length === 0 &&
      /(?:S\/\s*[\d,.]+|\b\d+\s*(?:a[ñn]os?|meses?)\b)/i.test(text)
    ) {
      return false;
    }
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
              generationConfig: { temperature: 0.35, maxOutputTokens: 340 },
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
            max_tokens: 340,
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
