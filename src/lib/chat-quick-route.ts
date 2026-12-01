import type { EvidenceInterestId } from "@/lib/evidence-explorer";
import { OrientarInputSchema, type OrientarInput } from "@/lib/schemas";
import { sanitizePii } from "@/lib/security";
import {
  detectExplicitBudget,
  detectExplicitCity,
  extractSafeFreeTokens,
  interestIdToLabel,
  skillIdToLabel,
  type StudentMemory,
} from "@/lib/student-memory";

export type QuickRouteMissingField = "interes" | "presupuesto" | "ciudad";

export interface QuickRouteInterestOption {
  id: EvidenceInterestId;
  label: string;
}

export const QUICK_INTEREST_OPTIONS: readonly QuickRouteInterestOption[] = [
  { id: "technology", label: "Tecnología" },
  { id: "health_science", label: "Salud" },
  { id: "creative_expression", label: "Diseño y arte" },
  { id: "influence", label: "Negocios" },
  { id: "things", label: "Ingeniería / Máquinas" },
  { id: "people", label: "Personas / Educación" },
] as const;

export interface ChatQuickRouteSummary {
  confirmedCiudad?: string;
  confirmedBudget?: number;
  hasInterestSignal: boolean;
  missingFields: QuickRouteMissingField[];
  preferencia: string;
  payload: OrientarInput;
}

function detectPreference(text: string, memory?: StudentMemory): string {
  const norm = text.toLowerCase();
  if (
    memory?.preferenciaModalidad === "tecnica" ||
    /(t[eé]cnic|3\s*a[ñn]os|corta|r[aá]pid|instituto)/i.test(norm)
  ) {
    return "carrera corta técnica (3 años)";
  }
  if (
    memory?.preferenciaModalidad === "universitaria" ||
    /(universidad|5\s*a[ñn]os|carrera larga|licenciatura)/i.test(norm)
  ) {
    return "carrera universitaria";
  }
  if (memory?.preferenciaModalidad === "publica") {
    return "opción pública (S/ 0) o con beca";
  }
  return "comparar opciones técnicas y universitarias";
}

function inferRiasecSjt(text: string): {
  sjt1?: { best: "R" | "C" | "S"; worst: "R" | "C" | "S" };
  sjt2?: { best: "I" | "A" | "E"; worst: "I" | "A" | "E" };
} {
  const norm = text.toLowerCase();
  const scores1: Record<"R" | "C" | "S", number> = { R: 0, C: 0, S: 0 };
  const scores2: Record<"I" | "A" | "E", number> = { I: 0, A: 0, E: 0 };

  if (/(program|c[oó]dig|software|comput|mec[aá]nic|electr|m[aá]quin|redes|obra|robot|taller|hardware)/i.test(norm)) {
    scores1.R += 2;
    scores2.I += 1;
  }
  if (/(contab|finanz|n[uú]mer|excel|dato|orden|presupuesto|administr)/i.test(norm)) {
    scores1.C += 2;
  }
  if (/(salud|medic|enferm|psicolog|ense[ñn]|ayudar|personas|comunidad|ni[ñn]os)/i.test(norm)) {
    scores1.S += 2;
  }
  if (/(invest|cienc|laborat|biolog|qu[ií]m|f[ií]sic|an[aá]lis|matem[aá]t|ia\b|inteligencia)/i.test(norm)) {
    scores2.I += 2;
  }
  if (/(dise[ñn]|dibuj|arte|video|m[uú]sic|animac|creativ|arquitect|audiovis|juego|foto)/i.test(norm)) {
    scores2.A += 2;
  }
  if (/(negoc|empres|vend|market|lider|emprend|comerc|derech|gestion|abogad)/i.test(norm)) {
    scores2.E += 2;
  }

  const best1 = (Object.entries(scores1).sort((a, b) => b[1] - a[1])[0] ?? ["R", 0]) as [
    "R" | "C" | "S",
    number,
  ];
  const worst1 = (Object.entries(scores1).sort((a, b) => a[1] - b[1])[0] ?? ["C", 0]) as [
    "R" | "C" | "S",
    number,
  ];
  const best2 = (Object.entries(scores2).sort((a, b) => b[1] - a[1])[0] ?? ["I", 0]) as [
    "I" | "A" | "E",
    number,
  ];
  const worst2 = (Object.entries(scores2).sort((a, b) => a[1] - b[1])[0] ?? ["E", 0]) as [
    "I" | "A" | "E",
    number,
  ];

  return {
    sjt1: best1[1] > 0 && best1[0] !== worst1[0] ? { best: best1[0], worst: worst1[0] } : undefined,
    sjt2: best2[1] > 0 && best2[0] !== worst2[0] ? { best: best2[0], worst: worst2[0] } : undefined,
  };
}

function hasVocationalTopicSignal(text: string): boolean {
  return /(gusta|interesa|program|software|salud|medic|enferm|dise[ñn]|arte|negoc|admin|ingenier|mec[aá]nic|electr|psicolog|derech|contab|turismo|gastronom|arquitect|datos|ciencia|resolver problemas|crear cosas|tecnolog)/i.test(
    text
  );
}

function hasAnyChatSignal(text: string): boolean {
  return (
    hasVocationalTopicSignal(text) ||
    /(quiero|estudiar|carrera|t[eé]cnic|universid|soles|s\/|presupuesto|beca|p[uú]blica|cusco|arequipa|trujillo|piura|puno|huancayo|chiclayo|lima)/i.test(
      text
    )
  );
}

/**
 * Construye y valida con OrientarInputSchema el payload del botón "Armar mis 3 rutas"
 * e informa qué datos mínimos faltan (interés, presupuesto o ciudad) para guiar sin sobrecargar.
 */
export function buildChatQuickRouteSummary(
  userMessages: string[],
  memory?: StudentMemory
): ChatQuickRouteSummary | null {
  const joined = sanitizePii(userMessages.slice(-4).join(". ")).sanitizedText.trim();
  const hasMemoryVocational = Boolean(
    memory &&
      (memory.interesesIds.length > 0 ||
        memory.fortalezasIds.length > 0 ||
        memory.carrerasExploradas.length > 0 ||
        memory.ciudad ||
        memory.presupuestoMensual !== undefined)
  );

  if (joined.length < 8 && !hasMemoryVocational) return null;
  if (!hasAnyChatSignal(joined) && !hasMemoryVocational && userMessages.length < 2) {
    return null;
  }

  // Respetar siempre la memoria sincronizada (si el estudiante quitó un chip, no revivirlo)
  const confirmedCiudad = memory ? memory.ciudad : detectExplicitCity(joined);
  const confirmedBudget = memory
    ? memory.presupuestoMensual
    : detectExplicitBudget(joined);
  const preferencia = detectPreference(joined, memory);
  const { sjt1, sjt2 } = inferRiasecSjt(joined);

  const memoryInterests = (memory?.interesesIds ?? []).map((id) =>
    interestIdToLabel(id).slice(0, 60)
  );
  const exploredCareerTokens = (memory?.carrerasExploradas ?? [])
    .slice(-2)
    .map((c) => c.nombre.trim().slice(0, 60))
    .filter((name) => name.length >= 4);
  const memoryStrengths = (memory?.fortalezasIds ?? [])
    .map((id) => skillIdToLabel(id).slice(0, 60))
    .slice(0, 10);
  const textTokens = extractSafeFreeTokens(joined, {
    minLen: 4,
    maxLen: 60,
    maxItems: 8,
  });
  const interesesLibres = Array.from(
    new Set([...memoryInterests, ...exploredCareerTokens, ...textTokens])
  )
    .map((item) => item.slice(0, 60).trim())
    .filter((item) => item.length > 0)
    .slice(0, 8);

  const hasInterestSignal = Boolean(
    memoryInterests.length > 0 ||
      exploredCareerTokens.length > 0 ||
      memoryStrengths.length > 0 ||
      hasVocationalTopicSignal(joined)
  );

  const missingFields: QuickRouteMissingField[] = [];
  if (!hasInterestSignal) missingFields.push("interes");
  if (confirmedBudget === undefined) missingFields.push("presupuesto");
  if (!confirmedCiudad) missingFields.push("ciudad");

  const safeBudget =
    typeof confirmedBudget === "number" && Number.isFinite(confirmedBudget)
      ? Math.min(10000, Math.max(0, Math.round(confirmedBudget)))
      : 0;

  const candidatePayload: OrientarInput = {
    modo: "conversacional",
    turno1Triaje: memory?.triaje ?? "comparar",
    ...(sjt1 ? { sjt1 } : {}),
    ...(sjt2 ? { sjt2 } : {}),
    horizonte2Anios: joined.slice(0, 260),
    interesesLibres,
    fortalezasLibres: memoryStrengths,
    notas: {},
    contexto: {
      ciudad: (confirmedCiudad ?? "Perú (por definir)").slice(0, 60),
      presupuestoMensual: safeBudget,
      preferencia: preferencia.slice(0, 120),
      preocupacion: (
        memory?.presionFamiliar || /(pap[aá]|mam[aá]|familia|presi[oó]n)/i.test(joined)
          ? "presión familiar al elegir carrera"
          : /(dinero|caro|pagar|gratis|beca|presupuesto|s\/)/i.test(joined)
            ? "costos y presupuesto familiar"
            : "comparar caminos reales antes de decidir"
      ).slice(0, 220),
      presionFamiliar: Boolean(
        memory?.presionFamiliar || /(pap[aá]|mam[aá]|familia|presi[oó]n)/i.test(joined)
      ),
    },
  };

  const parsed = OrientarInputSchema.safeParse(candidatePayload);
  const safePayload: OrientarInput = parsed.success
    ? parsed.data
    : OrientarInputSchema.parse({
        modo: "conversacional",
        turno1Triaje: "comparar",
        horizonte2Anios: "",
        interesesLibres: interesesLibres.slice(0, 6),
        fortalezasLibres: memoryStrengths.slice(0, 6),
        notas: {},
        contexto: {
          ciudad: "Perú (por definir)",
          presupuestoMensual: safeBudget,
          preferencia: "comparar opciones técnicas y universitarias",
          preocupacion: "comparar caminos reales antes de decidir",
          presionFamiliar: false,
        },
      });

  return {
    confirmedCiudad,
    confirmedBudget,
    hasInterestSignal,
    missingFields,
    preferencia,
    payload: safePayload,
  };
}

export function formatMissingFieldsGuide(
  missing: QuickRouteMissingField[]
): string {
  const labels: Record<QuickRouteMissingField, string> = {
    interes: "1 tema de interés",
    presupuesto: "tu presupuesto mensual",
    ciudad: "tu ciudad / región",
  };
  const parts = missing.map((field) => labels[field]);
  if (parts.length === 0) return "";
  if (parts.length === 1) return `Para armar tus 3 rutas reales, elige ${parts[0]}:`;
  if (parts.length === 2) {
    return `Para armar tus 3 rutas reales, elige ${parts[0]} y ${parts[1]}:`;
  }
  return `Para armar tus 3 rutas reales, elige ${parts[0]}, ${parts[1]} y ${parts[2]}:`;
}
