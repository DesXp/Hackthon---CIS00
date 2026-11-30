import { NextRequest } from "next/server";
import { z } from "zod";
import { isTrustedOrigin, jsonApiResponse } from "@/lib/api-security";
import {
  buildPeruCrisisCard,
  checkRateLimit,
  detectEmotionalCrisis,
  sanitizePii,
} from "@/lib/security";
import { loadCareerEnrichment, loadOfficialCareerMap } from "@/lib/data-loader";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import type { CareerId } from "@/lib/schemas";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_TURNS_PER_SESSION = 12;

const ChatRequestSchema = z.object({
  message: z.string().min(2).max(260),
  careerIds: z.array(z.string().regex(/^C([0-3][0-9]|40)$/)).min(1).max(3),
  ciudad: z.string().max(60).optional().default("Lima"),
  presupuestoMensual: z.number().min(0).max(10000).optional().default(800),
  turnCount: z.number().int().min(1).max(20).optional().default(1),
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

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse({ error: "Origen no permitido." }, 403);
  }

  const rate = checkRateLimit(`chat:${getClientIp(req)}`);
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

  const { message, careerIds, ciudad, presupuestoMensual, turnCount } = parsed.data;

  if (turnCount > MAX_TURNS_PER_SESSION) {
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
              label: "Control de sesión",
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

  // 3. Consulta anclada estrictamente al CSV oficial + capa de enriquecimiento
  const careerMap = loadOfficialCareerMap();
  const enrichment = loadCareerEnrichment();
  const routes = careerIds
    .map((id) => careerMap.get(id as CareerId))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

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

  let reply = "";

  if (
    q.includes("rápido") ||
    q.includes("rapido") ||
    q.includes("corta") ||
    q.includes("tiempo") ||
    q.includes("años") ||
    q.includes("trabajar")
  ) {
    const shortest = [...routes].sort((a, b) => a.duracion_anios - b.duracion_anios)[0];
    const salary = getCareerSalaryRange(shortest.id);
    sources.add("MTPE · Mi Carrera (sueldos ref.)");
    steps.push({
      label: "Comparación de duración y empleabilidad",
      detail: `Menor duración: ${shortest.nombre} (${shortest.duracion_anios} años)`,
      status: "done",
    });
    reply = `La ruta que te permite trabajar más pronto es ${shortest.nombre} (${shortest.duracion_anios} años, ${shortest.tipo.toLowerCase()}). Su sueldo inicial referencial es ${salary.label} (MTPE) y luego puedes convalidar créditos si decides seguir a la universidad (Ley 30512).`;
  } else if (
    q.includes("pública") ||
    q.includes("publica") ||
    q.includes("gratis") ||
    q.includes("s/ 0") ||
    q.includes("barat") ||
    q.includes("costo") ||
    q.includes("dinero") ||
    q.includes("pagar") ||
    q.includes("beca")
  ) {
    const publicRoutes = routes.filter((r) => r.pension_mensual_min_soles_ref === 0);
    steps.push({
      label: "Filtro de viabilidad económica",
      detail: `Contexto ${ciudad} · presupuesto ref. S/ ${presupuestoMensual}/mes`,
      status: "done",
    });
    if (publicRoutes.length > 0) {
      const names = publicRoutes.map((r) => r.nombre).join(", ");
      reply = `Tienes opción pública gratuita (S/ 0 de pensión referencial) en: ${names}. Desde ${ciudad}, considera también costos de preparación de admisión, movilidad y materiales; si requieres mudanza, Beca 18 cubre manutención referencial (~S/ 1,260/mes).`;
    } else {
      const cheapest = [...routes].sort(
        (a, b) => a.pension_mensual_min_soles_ref - b.pension_mensual_min_soles_ref
      )[0];
      const cost = getCareerCostInfo(
        cheapest.pension_mensual_min_soles_ref,
        cheapest.pension_mensual_max_soles_ref
      );
      reply = `De tus 3 opciones, la más accesible es ${cheapest.nombre} (${cost.tableText}). Puedes revisar becas PRONABEC o simular el costo mensual real en la pestaña Modo Familia.`;
    }
  } else if (
    q.includes("papá") ||
    q.includes("papa") ||
    q.includes("mamá") ||
    q.includes("mama") ||
    q.includes("familia") ||
    q.includes("padres") ||
    q.includes("explicar")
  ) {
    const pA = routes[0]?.nombre ?? "tu Plan A";
    const pB = routes[1]?.nombre ?? pA;
    sources.add("Evidencia MineduLAB / OCDE · Conversación Familiar");
    steps.push({
      label: "Guion empático Modo Familia",
      detail: "Generado sin enfrentar al estudiante con sus padres",
      status: "done",
    });
    reply = `Puedes abrir la conversación así: "No quiero elegir a ciegas; comparé datos reales de duración y pensiones en soles entre ${pA} y ${pB}. ¿Miramos juntos la guía de 1 página en Modo Familia?" En esa pestaña tienes el mensaje listo para copiar a WhatsApp.`;
  } else if (
    q.includes("ia") ||
    q.includes("inteligencia") ||
    q.includes("futuro") ||
    q.includes("robot") ||
    q.includes("automat")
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
