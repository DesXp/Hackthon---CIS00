import { NextRequest } from "next/server";
import { z } from "zod";
import { isTrustedOrigin, jsonApiResponse } from "@/lib/api-security";
import {
  buildPeruCrisisCard,
  checkRateLimit,
  detectEmotionalCrisis,
  isNarrativeEthicallySafe,
  sanitizePii,
  wrapUntrustedUserText,
} from "@/lib/security";
import { loadCareerEnrichment, loadOfficialCareerMap } from "@/lib/data-loader";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import type { CareerCsvRow, CareerId } from "@/lib/schemas";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_TURNS_PER_SESSION = 12;
const SERVER_TURN_WINDOW_MS = 30 * 60_000;

const serverTurnTracker = new Map<string, { count: number; resetAt: number }>();

const ChatRequestSchema = z.object({
  message: z.string().min(2).max(260),
  careerIds: z.array(z.string().regex(/^C([0-3][0-9]|40)$/)).min(1).max(3),
  ciudad: z.string().max(60).optional().default("Lima"),
  presupuestoMensual: z.number().min(0).max(10000).optional().default(800),
  turnCount: z.number().int().min(1).max(20).optional().default(1),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "agent"]),
        text: z.string().max(300),
      })
    )
    .max(4)
    .optional()
    .default([]),
});

export interface ChatTraceStep {
  label: string;
  detail: string;
  status: "done" | "shield";
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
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
  history: { role: "user" | "agent"; text: string }[];
  routes: CareerCsvRow[];
  ciudad: string;
  presupuestoMensual: number;
  allowedAmounts: number[];
  allowedYears: number[];
}): Promise<{ reply: string; provider: "gemini" | "groq" } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (!geminiKey && !groqKey) return null;

  const contextLines = params.routes
    .map(
      (r) =>
        `- ${r.id} ${r.nombre} (${r.tipo}, ${r.duracion_anios} años, pensión ref. S/ ${r.pension_mensual_min_soles_ref}–${r.pension_mensual_max_soles_ref}/mes, salidas: ${r.salidas_laborales.slice(0, 3).join(", ")})`
    )
    .join("\n");

  const historyText = params.history
    .slice(-3)
    .map((h) => `${h.role === "user" ? "Estudiante" : "Rumbo"}: ${sanitizePii(h.text).sanitizedText}`)
    .join("\n");

  const systemPrompt =
    "Eres Rumbo, un orientador vocacional en Perú para escolares (15-17 años). " +
    "Responde en máximo 3 frases claras en español, usando solo las carreras, duraciones y montos S/ dados. " +
    "Si te piden elegir por el estudiante, devuelve la decisión con amabilidad mostrando las 3 hipótesis. " +
    "Si preguntan algo fuera de orientación vocacional, redirige con amabilidad. " +
    "Sin URLs, sin lenguaje prescriptivo ni porcentajes de afinidad inventados.";

  const userPrompt =
    `Contexto del estudiante: ciudad ${params.ciudad}, presupuesto S/ ${params.presupuestoMensual}/mes.\n` +
    `Rutas del catálogo oficial:\n${contextLines}\n` +
    (historyText ? `Últimos turnos:\n${historyText}\n` : "") +
    `\nPregunta actual: ${wrapUntrustedUserText(params.sanitizedQuestion)}`;

  const isGrounded = (text: string): boolean => {
    if (!isNarrativeEthicallySafe(text, params.allowedAmounts)) return false;
    const yearMatches = text.matchAll(/\b(\d{1,2})\s*a[ñn]os?\b/gi);
    for (const m of yearMatches) {
      const y = Number(m[1]);
      if (!params.allowedYears.includes(y) && y !== 2 && y !== 7) {
        return false;
      }
    }
    return true;
  };

  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 220 },
          }),
          signal: AbortSignal.timeout(6000),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text && isGrounded(text)) {
          return { reply: text, provider: "gemini" };
        }
      }
    } catch {
      // Fallback al siguiente proveedor o al motor determinista
    }
  }

  if (groqKey) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKey}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          temperature: 0.3,
          max_tokens: 220,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text && isGrounded(text)) {
          return { reply: text, provider: "groq" };
        }
      }
    } catch {
      // Fallback al motor determinista
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse({ error: "Origen no permitido." }, 403);
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(`chat:${clientIp}`);
  if (!rate.allowed) {
    return jsonApiResponse(
      { error: "Has enviado varios mensajes seguidos. Espera un minuto." },
      429
    );
  }

  let raw = "";
  try {
    raw = await req.text();
  } catch {
    return jsonApiResponse({ error: "No se pudo leer la solicitud." }, 400);
  }

  if (Buffer.byteLength(raw, "utf-8") > MAX_BODY_BYTES) {
    return jsonApiResponse({ error: "Mensaje demasiado grande." }, 413);
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(raw);
  } catch {
    return jsonApiResponse({ error: "JSON inválido." }, 400);
  }

  const parsed = ChatRequestSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return jsonApiResponse(
      { error: "Consulta inválida. Envía una pregunta breve sobre tus rutas." },
      400
    );
  }

  const { message, careerIds, ciudad, presupuestoMensual, turnCount, history } = parsed.data;
  const serverTurn = consumeServerChatTurn(`${clientIp}:${careerIds.join(",")}`);
  const effectiveTurn = Math.max(turnCount, serverTurn);

  if (effectiveTurn > MAX_TURNS_PER_SESSION) {
    return jsonApiResponse(
      {
        estado: "ok",
        reply:
          "Llegaste al límite de 12 consultas en esta sesión para cuidar tu enfoque. Puedes revisar la pestaña Comparar o Modo Familia, o iniciar una nueva exploración.",
        piiRedactado: false,
        motor: "determinista_csv",
        trace: {
          steps: [
            {
              label: "Control de sesión en servidor",
              detail: "Tope de 12 turnos aplicado (protección anti-abuso).",
              status: "shield",
            },
          ],
          sources: ["Política de sesión acotada Rumbo"],
        },
      },
      200
    );
  }

  // 1. Escudo Zero-PII antes de cualquier procesamiento
  const pii = sanitizePii(message);

  // 2. Circuit-Breaker de crisis emocional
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
          sources: ["Línea 113 op. 5 (MINSA Perú)"],
        },
      },
      200
    );
  }

  // 3. Consulta anclada al CSV oficial + capa de enriquecimiento + LLM opcional validado
  const careerMap = loadOfficialCareerMap();
  const enrichment = loadCareerEnrichment();
  const routes = careerIds
    .map((id) => careerMap.get(id as CareerId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const allowedAmounts = [
    0,
    1260,
    presupuestoMensual,
    ...routes.flatMap((r) => [
      r.pension_mensual_min_soles_ref,
      r.pension_mensual_max_soles_ref,
    ]),
  ];

  const allowedYears = routes.map((r) => r.duracion_anios);

  const q = pii.sanitizedText.toLowerCase();
  const sources = new Set<string>(["Catálogo oficial Manantial (40 carreras CSV)"]);
  const steps: ChatTraceStep[] = [
    {
      label: "Escudo Zero-PII",
      detail: pii.piiDetected
        ? `Redactado automáticamente (${pii.redactedTypes.join(", ")})`
        : "Texto libre de datos personales",
      status: "shield",
    },
    {
      label: "Consulta al CSV oficial",
      detail: `Cruzó ${routes.map((r) => r.id).join(", ")} (duración y pensiones ref.)`,
      status: "done",
    },
  ];

  // Intentar respuesta con LLM real acotado al CSV si hay API key configurada
  const llmReply = await tryLlmGroundedChatReply({
    sanitizedQuestion: pii.sanitizedText,
    history,
    routes,
    ciudad,
    presupuestoMensual,
    allowedAmounts,
    allowedYears,
  });

  if (llmReply) {
    steps.push({
      label: `Redacción IA (${llmReply.provider})`,
      detail: "Validada sin montos inventados, URLs ni frases prescriptivas",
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
      200
    );
  }

  // Respaldo 100% determinista anclado al CSV
  let reply = "";

  if (
    /\b(rapido|rápido|corta|tiempo|anos|años|trabajar)\b/i.test(q)
  ) {
    const shortest = [...routes].sort((a, b) => a.duracion_anios - b.duracion_anios)[0];
    const salary = getCareerSalaryRange(shortest.id);
    sources.add("Estimación referencial del equipo (validar en MTPE Mi Carrera)");
    steps.push({
      label: "Comparación de duración",
      detail: `Menor duración: ${shortest.nombre} (${shortest.duracion_anios} años)`,
      status: "done",
    });
    reply = `La ruta que te permite trabajar más pronto es ${shortest.nombre} (${shortest.duracion_anios} años, ${shortest.tipo.toLowerCase()}). Su ingreso inicial referencial estimado es ${salary.label} y luego puedes convalidar créditos si deseas continuar (Ley 30512).`;
  } else if (
    /\b(publica|pública|gratis|barat\w*|costo\w*|dinero|pagar|beca)\b/i.test(q) ||
    q.includes("s/ 0")
  ) {
    const publicRoutes = routes.filter((r) => r.pension_mensual_min_soles_ref === 0);
    steps.push({
      label: "Filtro de viabilidad económica",
      detail: `Contexto ${ciudad} · presupuesto ref. S/ ${presupuestoMensual}/mes`,
      status: "done",
    });
    if (publicRoutes.length > 0) {
      const names = publicRoutes.map((r) => r.nombre).join(", ");
      reply = `Tienes opción pública gratuita (S/ 0 de pensión referencial) en: ${names}. Desde ${ciudad}, considera también preparación de admisión, movilidad y materiales; si requieres mudanza, Beca 18 cubre manutención referencial (~S/ 1,260/mes).`;
    } else {
      const cheapest = [...routes].sort(
        (a, b) => a.pension_mensual_min_soles_ref - b.pension_mensual_min_soles_ref
      )[0];
      const cost = getCareerCostInfo(
        cheapest.pension_mensual_min_soles_ref,
        cheapest.pension_mensual_max_soles_ref
      );
      reply = `De tus 3 opciones, la más accesible es ${cheapest.nombre} (${cost.tableText}). Puedes revisar becas PRONABEC o simular el costo mensual real en Modo Familia.`;
    }
  } else if (
    /\b(papa|papá|mama|mamá|familia|padres|explicar\w*)\b/i.test(q)
  ) {
    const pA = routes[0]?.nombre ?? "tu Plan A";
    const pB = routes[1]?.nombre ?? pA;
    sources.add("Evidencia MineduLAB / OCDE · Conversación Familiar");
    steps.push({
      label: "Guion empático Modo Familia",
      detail: "Generado sin enfrentar al estudiante con sus padres",
      status: "done",
    });
    reply = `Puedes abrir la conversación así: "No quiero elegir a ciegas; comparé datos reales de duración y pensiones en soles entre ${pA} y ${pB}. ¿Miramos juntos la guía de 1 página en Modo Familia?" En esa pestaña tienes el mensaje listo para WhatsApp.`;
  } else if (
    /\b(ia|inteligencia artificial|chatgpt|gpt|futuro|robot\w*|automat\w*)\b/i.test(q)
  ) {
    sources.add("O*NET / WEF Future of Jobs 2026 (Radar IA)");
    steps.push({
      label: "Consulta Radar IA 2026–2030",
      detail: "Cruce de tareas automatizables vs. habilidades humanas",
      status: "done",
    });
    const lines = routes.map((r) => {
      const enr = enrichment.carreras[r.id];
      const level = enr?.radarIa.nivelTransformacion ?? "media";
      const skill = enr?.radarIa.habilidadesHumanas[0] ?? "criterio humano aplicado";
      return `• ${r.nombre}: transformación ${level} (tu ventaja humana: ${skill}).`;
    });
    reply = `Según datos públicos de O*NET y el Foro Económico Mundial (WEF), la IA transforma tareas repetitivas pero eleva el valor de quien combina criterio humano + dominio técnico:\n${lines.join("\n")}`;
  } else {
    const summary = routes
      .map((r) => `• ${r.nombre} (${r.duracion_anios} años, ${r.tipo.toLowerCase()})`)
      .join("\n");
    reply = `Tus 3 rutas activas del catálogo oficial son:\n${summary}\nPregúntame cuál te permite trabajar más rápido, cuál tiene opción pública S/ 0, cómo impacta la IA o cómo explicárselo a tus papás.`;
  }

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
    200
  );
}
