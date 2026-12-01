import type {
  EvidenceInterestId,
  EvidenceSkillId,
} from "@/lib/evidence-explorer";
import {
  INTEREST_SHORT_LABELS,
  SKILL_SHORT_LABELS,
} from "@/lib/evidence-explorer";
import { sanitizePii, stripAccents } from "@/lib/security";
import {
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
} from "@/lib/sjt-content";

export const STUDENT_MEMORY_STORAGE_KEY = "rumbo_student_memory_v1";
export const STUDENT_MEMORY_EVENT = "rumbo:student-memory";

export type ModalityPreference = "tecnica" | "universitaria" | "publica";
export type TriajeChoice = "descubrir" | "comparar" | "bloqueo";

export interface ExploredCareerRef {
  id: string;
  nombre: string;
  area: string;
}

export interface StudentMemory {
  ciudad?: string;
  presupuestoMensual?: number;
  preferenciaModalidad?: ModalityPreference;
  triaje?: TriajeChoice;
  interesesIds: EvidenceInterestId[];
  fortalezasIds: EvidenceSkillId[];
  preocupaciones: string[];
  presionFamiliar?: boolean;
  areasExploradas: string[];
  carrerasExploradas: ExploredCareerRef[];
  notasLibres: string[];
  updatedAt: number;
}

export type StudentMemoryChipKind =
  | "ciudad"
  | "presupuesto"
  | "modalidad"
  | "interes"
  | "fortaleza"
  | "area"
  | "carrera"
  | "presionFamiliar";

export interface StudentMemoryChip {
  key: string;
  kind: StudentMemoryChipKind;
  value: string;
  label: string;
}

export const EMPTY_STUDENT_MEMORY: StudentMemory = {
  interesesIds: [],
  fortalezasIds: [],
  preocupaciones: [],
  areasExploradas: [],
  carrerasExploradas: [],
  notasLibres: [],
  updatedAt: 0,
};

export const PERU_CITIES_KNOWN = [
  "Lima",
  "Arequipa",
  "Cusco",
  "Trujillo",
  "Chiclayo",
  "Piura",
  "Huancayo",
  "Puno",
  "Iquitos",
  "Tacna",
  "Cajamarca",
  "Ayacucho",
  "Chimbote",
  "Ica",
  "Juliaca",
  "Tarapoto",
  "Huaraz",
  "Moquegua",
  "Tumbes",
  "Pucallpa",
] as const;

const INTEREST_REGEX_MAP: ReadonlyArray<{
  id: EvidenceInterestId;
  pattern: RegExp;
}> = [
  {
    id: "technology",
    pattern:
      /\b(program\w*|software|sistemas|apps?|computaci[oó]n|inform[aá]tica|ciberseguridad|redes|videojuegos|inteligencia artificial|tecnolog[ií]a)\b/i,
  },
  {
    id: "health_science",
    pattern:
      /\b(medicina|salud|enfermer[ií]a|psicolog[ií]a|nutrici[oó]n|farmacia|pacientes|cl[ií]nica|terapia|odontolog[ií]a)\b/i,
  },
  {
    id: "creative_expression",
    pattern:
      /\b(dise[ñn]o|dibuj\w*|arte|creativ\w*|arquitectura|animaci[oó]n|audiovisual|video|fotograf[ií]a|m[uú]sica|ux|ui)\b/i,
  },
  {
    id: "people",
    pattern:
      /\b(ense[ñn]ar|docencia|educaci[oó]n|profesor\w*|ayudar a personas|comunidad|turismo|hoteler[ií]a|atenci[oó]n al cliente)\b/i,
  },
  {
    id: "organization",
    pattern:
      /\b(contabilidad|finanzas|log[ií]stica|cuentas|excel|ordenar procesos|presupuestos|auditor[ií]a)\b/i,
  },
  {
    id: "influence",
    pattern:
      /\b(negocios|emprend\w*|marketing|ventas|derecho|abogad\w*|leyes|liderar|administraci[oó]n|empresas?)\b/i,
  },
  {
    id: "nature",
    pattern:
      /\b(ciencia|investigar|biolog[ií]a|qu[ií]mica|medio ambiente|ambiental|laboratorio|naturaleza|experimentos)\b/i,
  },
  {
    id: "things",
    pattern:
      /\b(m[aá]quinas?|mec[aá]nica|mecatr[oó]nica|electricidad|electr[oó]nica|autos?|rob[oó]tica|construcci[oó]n|obras?|taller|min[ei]r[ií]a)\b/i,
  },
];

const SKILL_REGEX_MAP: ReadonlyArray<{
  id: EvidenceSkillId;
  pattern: RegExp;
}> = [
  {
    id: "problem_solving",
    pattern: /\b(resolver problemas|l[oó]gica|analizar|diagn[oó]stico|solucionar)\b/i,
  },
  {
    id: "quantitative_analysis",
    pattern: /\b(n[uú]meros|matem[aá]ticas?|c[aá]lculo|estad[ií]stica|datos)\b/i,
  },
  {
    id: "technical_hands_on",
    pattern: /\b(reparar|armar|trabajo manual|con las manos|herramientas|mantenimiento|equipos)\b/i,
  },
  {
    id: "creative_design",
    pattern: /\b(crear dise[ñn]os|dise[ñn]ar|dibujar|crear videos|historias visuales|ilustrar)\b/i,
  },
  {
    id: "social_empathy",
    pattern: /\b(escuchar|empat[ií]a|cuidar|explicar bien|paciencia con personas)\b/i,
  },
  {
    id: "systems_organization",
    pattern: /\b(organizar|ordenado|ordenada|planificar|cumplir plazos|detallista)\b/i,
  },
  {
    id: "digital_fluency",
    pattern: /\b(computadora|programas|herramientas digitales|tecnolog[ií]a f[aá]cil)\b/i,
  },
  {
    id: "leadership_persuasion",
    pattern: /\b(liderar|coordinar grupos|exponer|convencer|negociar|hablar en p[uú]blico)\b/i,
  },
];

export function detectExplicitCity(text: string): string | undefined {
  const norm = stripAccents(text);
  for (const city of PERU_CITIES_KNOWN) {
    const cityNorm = stripAccents(city);
    const re = new RegExp(`\\b${cityNorm}\\b`, "i");
    if (re.test(norm)) {
      return city;
    }
  }
  return undefined;
}

export function detectExplicitBudget(text: string): number | undefined {
  const norm = stripAccents(text).trim();
  if (
    /^0(\s*soles?)?$/i.test(norm) ||
    /^cero(\s*soles?)?$/i.test(norm) ||
    /\b(gratis|gratuita|sin pagar|sin dinero|sin plata|no tengo plata|cero soles|0 soles|no podemos pagar|no tengo dinero|no puedo pagar|solo publica)\b/i.test(
      norm
    ) ||
    /\bs\/\s*0\b/i.test(norm) ||
    /\b(?:presupuesto|pagar|maximo|hasta|tengo|disponible|solo|es)\D{0,16}\b0\b(?!\s*(?:anos|grado|ciclo|semestre))/i.test(
      norm
    )
  ) {
    return 0;
  }

  const match =
    norm.match(/\bs\/\s*(\d{1,5})\b/i) ??
    norm.match(/\b(\d{1,5})\s*soles\b/i) ??
    norm.match(
      /\b(?:presupuesto|pagar|maximo|hasta)\D{0,16}(\d{1,5})\b(?!\s*(?:anos|grado|ciclo|semestre))/i
    );

  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 10000) {
      return parsed;
    }
  }
  return undefined;
}

export function detectExplicitModality(text: string): ModalityPreference | undefined {
  const norm = stripAccents(text);
  if (/\b(tecnic\w*|instituto|3\s*anos|carrera corta|trabajar pronto)\b/i.test(norm)) {
    return "tecnica";
  }
  if (/\b(universidad|universitaria|5\s*anos|carrera larga|licenciatura)\b/i.test(norm)) {
    return "universitaria";
  }
  if (/\b(publica|estatal|nacional|beca\s*18|gratis|s\/\s*0)\b/i.test(norm)) {
    return "publica";
  }
  return undefined;
}

/**
 * Extrae únicamente señales explícitas del texto del estudiante (cero suposiciones por defecto,
 * cero PII). Si el usuario solo escribe "hola", devuelve un objeto vacío.
 */
export function extractStudentSignalsFromText(
  rawText: string
): Partial<StudentMemory> {
  const clean = sanitizePii(rawText.trim()).sanitizedText;
  if (!clean) return {};
  if (clean.length < 3 && clean !== "0") return {};

  const patch: Partial<StudentMemory> = {};

  const ciudad = detectExplicitCity(clean);
  if (ciudad) patch.ciudad = ciudad;

  const presupuesto = detectExplicitBudget(clean);
  if (presupuesto !== undefined) {
    patch.presupuestoMensual = presupuesto;
    if (presupuesto === 0) {
      patch.preferenciaModalidad = "publica";
    }
  }

  const modalidad = detectExplicitModality(clean);
  if (modalidad) patch.preferenciaModalidad = modalidad;

  const interesesIds: EvidenceInterestId[] = [];
  for (const entry of INTEREST_REGEX_MAP) {
    if (entry.pattern.test(clean)) {
      interesesIds.push(entry.id);
    }
  }
  if (interesesIds.length > 0) patch.interesesIds = interesesIds.slice(0, 3);

  const fortalezasIds: EvidenceSkillId[] = [];
  for (const entry of SKILL_REGEX_MAP) {
    if (entry.pattern.test(clean)) {
      fortalezasIds.push(entry.id);
    }
  }
  if (fortalezasIds.length > 0) patch.fortalezasIds = fortalezasIds.slice(0, 3);

  const norm = stripAccents(clean);
  const preocupaciones: string[] = [];
  if (/\b(papas?|mama|papa|familia|padres|presion)\b/i.test(norm)) {
    patch.presionFamiliar = true;
    preocupaciones.push("Expectativas o presión familiar");
  }
  if (/\b(mudar\w*|otra ciudad|viajar|alquiler|cuarto)\b/i.test(norm)) {
    preocupaciones.push("Costo de mudarse de región");
  }
  if (/\b(caro|no alcanza|econom\w*|dinero|pagar|pension|beca)\b/i.test(norm)) {
    preocupaciones.push("Presupuesto familiar y pensiones");
  }
  if (/\b(bloqueo|estres|ansiedad|miedo a equivocar|presionado|agobiado)\b/i.test(norm)) {
    patch.triaje = "bloqueo";
    preocupaciones.push("Duda o presión al decidir");
  }
  if (preocupaciones.length > 0) {
    patch.preocupaciones = preocupaciones;
  }

  const hasSubstantiveSignal = Boolean(
    patch.ciudad ||
      patch.presupuestoMensual !== undefined ||
      patch.preferenciaModalidad ||
      (patch.interesesIds && patch.interesesIds.length > 0) ||
      (patch.fortalezasIds && patch.fortalezasIds.length > 0) ||
      patch.presionFamiliar ||
      (patch.preocupaciones && patch.preocupaciones.length > 0)
  );

  if (hasSubstantiveSignal && clean.length >= 10) {
    patch.notasLibres = [clean.slice(0, 140)];
  }

  return patch;
}

export function interestLabelToId(label: string): EvidenceInterestId | null {
  const found = SETPOINT_INTERESTS.find((item) => item.etiqueta === label);
  return found?.id ?? null;
}

export function interestIdToLabel(id: EvidenceInterestId): string {
  const found = SETPOINT_INTERESTS.find((item) => item.id === id);
  return found?.etiqueta ?? INTEREST_SHORT_LABELS[id];
}

export function skillLabelToId(label: string): EvidenceSkillId | null {
  const found = SCCT_APPLIED_STRENGTHS.find((item) => item.etiqueta === label);
  return found?.id ?? null;
}

export function skillIdToLabel(id: EvidenceSkillId): string {
  const found = SCCT_APPLIED_STRENGTHS.find((item) => item.id === id);
  return found?.etiqueta ?? SKILL_SHORT_LABELS[id];
}

function dedupeStrings<T extends string>(items: T[], limit: number): T[] {
  return Array.from(new Set(items)).slice(-limit);
}

export function mergeStudentMemory(
  current: StudentMemory,
  patch: Partial<StudentMemory>
): StudentMemory {
  if (Object.keys(patch).length === 0) return current;

  const carrerasMap = new Map<string, ExploredCareerRef>();
  for (const c of current.carrerasExploradas) {
    carrerasMap.set(c.id, c);
  }
  if (patch.carrerasExploradas) {
    for (const c of patch.carrerasExploradas) {
      carrerasMap.set(c.id, c);
    }
  }

  return {
    ciudad: "ciudad" in patch ? patch.ciudad : current.ciudad,
    presupuestoMensual:
      "presupuestoMensual" in patch
        ? patch.presupuestoMensual
        : current.presupuestoMensual,
    preferenciaModalidad:
      "preferenciaModalidad" in patch
        ? patch.preferenciaModalidad
        : current.preferenciaModalidad,
    triaje: "triaje" in patch ? patch.triaje : current.triaje,
    interesesIds: patch.interesesIds
      ? dedupeStrings([...current.interesesIds, ...patch.interesesIds], 3)
      : current.interesesIds,
    fortalezasIds: patch.fortalezasIds
      ? dedupeStrings([...current.fortalezasIds, ...patch.fortalezasIds], 3)
      : current.fortalezasIds,
    preocupaciones: patch.preocupaciones
      ? dedupeStrings([...current.preocupaciones, ...patch.preocupaciones], 4)
      : current.preocupaciones,
    presionFamiliar:
      "presionFamiliar" in patch ? patch.presionFamiliar : current.presionFamiliar,
    areasExploradas: patch.areasExploradas
      ? dedupeStrings([...current.areasExploradas, ...patch.areasExploradas], 5)
      : current.areasExploradas,
    carrerasExploradas: Array.from(carrerasMap.values()).slice(-6),
    notasLibres: patch.notasLibres
      ? dedupeStrings(
          [
            ...current.notasLibres,
            ...patch.notasLibres.map((n) => sanitizePii(n).sanitizedText.slice(0, 140)),
          ],
          3
        )
      : current.notasLibres,
    updatedAt: Date.now(),
  };
}

export function removeStudentMemoryChip(
  current: StudentMemory,
  kind: StudentMemoryChipKind,
  value: string
): StudentMemory {
  const next: StudentMemory = { ...current, updatedAt: Date.now() };
  switch (kind) {
    case "ciudad":
      delete next.ciudad;
      return next;
    case "presupuesto":
      delete next.presupuestoMensual;
      return next;
    case "modalidad":
      delete next.preferenciaModalidad;
      return next;
    case "presionFamiliar":
      delete next.presionFamiliar;
      next.preocupaciones = next.preocupaciones.filter(
        (p) => !/familiar/i.test(p)
      );
      return next;
    case "interes":
      next.interesesIds = next.interesesIds.filter((id) => id !== value);
      return next;
    case "fortaleza":
      next.fortalezasIds = next.fortalezasIds.filter((id) => id !== value);
      return next;
    case "area":
      next.areasExploradas = next.areasExploradas.filter((a) => a !== value);
      return next;
    case "carrera":
      next.carrerasExploradas = next.carrerasExploradas.filter(
        (c) => c.id !== value
      );
      return next;
    default:
      return next;
  }
}

export function getStudentMemoryChips(
  memory: StudentMemory
): StudentMemoryChip[] {
  const chips: StudentMemoryChip[] = [];

  if (memory.ciudad) {
    chips.push({
      key: `ciudad:${memory.ciudad}`,
      kind: "ciudad",
      value: memory.ciudad,
      label: memory.ciudad,
    });
  }

  if (memory.presupuestoMensual !== undefined) {
    chips.push({
      key: `presupuesto:${memory.presupuestoMensual}`,
      kind: "presupuesto",
      value: String(memory.presupuestoMensual),
      label:
        memory.presupuestoMensual === 0
          ? "Pública S/ 0"
          : `Hasta S/ ${memory.presupuestoMensual}/mes`,
    });
  }

  if (memory.preferenciaModalidad) {
    const modLabel =
      memory.preferenciaModalidad === "tecnica"
        ? "Técnica (3 años)"
        : memory.preferenciaModalidad === "universitaria"
          ? "Universitaria"
          : "Opción pública S/ 0";
    chips.push({
      key: `modalidad:${memory.preferenciaModalidad}`,
      kind: "modalidad",
      value: memory.preferenciaModalidad,
      label: modLabel,
    });
  }

  for (const id of memory.interesesIds) {
    chips.push({
      key: `interes:${id}`,
      kind: "interes",
      value: id,
      label: INTEREST_SHORT_LABELS[id],
    });
  }

  for (const id of memory.fortalezasIds) {
    chips.push({
      key: `fortaleza:${id}`,
      kind: "fortaleza",
      value: id,
      label: SKILL_SHORT_LABELS[id],
    });
  }

  if (memory.presionFamiliar) {
    chips.push({
      key: "presionFamiliar:true",
      kind: "presionFamiliar",
      value: "true",
      label: "Conversación familiar",
    });
  }

  for (const career of memory.carrerasExploradas.slice(-2)) {
    chips.push({
      key: `carrera:${career.id}`,
      kind: "carrera",
      value: career.id,
      label: `Viste: ${career.nombre}`,
    });
  }

  return chips;
}

export function hasStudentMemorySignals(memory: StudentMemory): boolean {
  return (
    Boolean(memory.ciudad) ||
    memory.presupuestoMensual !== undefined ||
    Boolean(memory.preferenciaModalidad) ||
    memory.interesesIds.length > 0 ||
    memory.fortalezasIds.length > 0 ||
    Boolean(memory.presionFamiliar) ||
    memory.areasExploradas.length > 0 ||
    memory.carrerasExploradas.length > 0
  );
}

/**
 * Divide texto libre en frases cortas <= maxLen (60 por defecto) sin romper
 * palabras, cumpliendo siempre los límites estrictos de OrientarInputSchema.
 */
export function extractSafeFreeTokens(
  rawText: string,
  options?: { minLen?: number; maxLen?: number; maxItems?: number }
): string[] {
  const minLen = options?.minLen ?? 4;
  const maxLen = options?.maxLen ?? 60;
  const maxItems = options?.maxItems ?? 8;

  const segments = rawText
    .split(/[,.;?!\n]+/)
    .map((segment) => segment.replace(/\s+/g, " ").trim())
    .filter((segment) => segment.length >= minLen);

  const tokens: string[] = [];

  for (const segment of segments) {
    if (segment.length <= maxLen) {
      tokens.push(segment);
      continue;
    }

    const words = segment.split(" ");
    let current = "";
    for (const word of words) {
      const safeWord = word.slice(0, maxLen);
      const candidate = current ? `${current} ${safeWord}` : safeWord;
      if (candidate.length <= maxLen) {
        current = candidate;
      } else {
        if (current.length >= minLen) {
          tokens.push(current);
        }
        current = safeWord;
      }
    }
    if (current.length >= minLen) {
      tokens.push(current);
    }
  }

  return Array.from(new Set(tokens)).slice(0, maxItems);
}

/**
 * Resume únicamente los datos confirmados por el estudiante para el prompt del chatbot.
 * Devuelve "" si todavía no compartió ningún dato (evita cualquier suposición).
 */
export function buildStudentMemorySummary(memory: StudentMemory): string {
  const parts: string[] = [];

  if (memory.ciudad) {
    parts.push(`Ciudad confirmada: ${sanitizePii(memory.ciudad).sanitizedText}`);
  }
  if (memory.presupuestoMensual !== undefined) {
    parts.push(
      memory.presupuestoMensual === 0
        ? "Presupuesto confirmado: opción pública S/ 0"
        : `Presupuesto confirmado: hasta S/ ${memory.presupuestoMensual}/mes`
    );
  }
  if (memory.preferenciaModalidad) {
    const label =
      memory.preferenciaModalidad === "tecnica"
        ? "programa técnico (3 años)"
        : memory.preferenciaModalidad === "universitaria"
          ? "carrera universitaria"
          : "opción pública gratuita";
    parts.push(`Preferencia expresada: ${label}`);
  }
  if (memory.interesesIds.length > 0) {
    parts.push(
      `Intereses expresados: ${memory.interesesIds.map((id) => INTEREST_SHORT_LABELS[id]).join(", ")}`
    );
  }
  if (memory.fortalezasIds.length > 0) {
    parts.push(
      `Habilidades expresadas: ${memory.fortalezasIds.map((id) => SKILL_SHORT_LABELS[id]).join(", ")}`
    );
  }
  if (memory.presionFamiliar) {
    parts.push("Mencionó expectativas o presión familiar");
  }
  if (memory.areasExploradas.length > 0) {
    parts.push(`Áreas exploradas en la web: ${memory.areasExploradas.join(", ")}`);
  }
  if (memory.carrerasExploradas.length > 0) {
    parts.push(
      `Carreras revisadas en la web: ${memory.carrerasExploradas.map((c) => c.nombre).join(", ")}`
    );
  }

  return parts.join(". ").slice(0, 460);
}

export function sanitizeStoredMemory(raw: unknown): StudentMemory {
  if (!raw || typeof raw !== "object") return EMPTY_STUDENT_MEMORY;
  const obj = raw as Partial<StudentMemory>;

  const validInterestSet = new Set<string>(SETPOINT_INTERESTS.map((i) => i.id));
  const validSkillSet = new Set<string>(SCCT_APPLIED_STRENGTHS.map((s) => s.id));

  const ciudad =
    typeof obj.ciudad === "string" && obj.ciudad.trim().length >= 2
      ? sanitizePii(obj.ciudad.trim()).sanitizedText.slice(0, 40)
      : undefined;

  const presupuestoMensual =
    typeof obj.presupuestoMensual === "number" &&
    Number.isFinite(obj.presupuestoMensual) &&
    obj.presupuestoMensual >= 0 &&
    obj.presupuestoMensual <= 10000
      ? Math.round(obj.presupuestoMensual)
      : undefined;

  const preferenciaModalidad =
    obj.preferenciaModalidad === "tecnica" ||
    obj.preferenciaModalidad === "universitaria" ||
    obj.preferenciaModalidad === "publica"
      ? obj.preferenciaModalidad
      : undefined;

  const triaje =
    obj.triaje === "descubrir" ||
    obj.triaje === "comparar" ||
    obj.triaje === "bloqueo"
      ? obj.triaje
      : undefined;

  const interesesIds = Array.isArray(obj.interesesIds)
    ? obj.interesesIds
        .filter((id): id is EvidenceInterestId => typeof id === "string" && validInterestSet.has(id))
        .slice(0, 3)
    : [];

  const fortalezasIds = Array.isArray(obj.fortalezasIds)
    ? obj.fortalezasIds
        .filter((id): id is EvidenceSkillId => typeof id === "string" && validSkillSet.has(id))
        .slice(0, 3)
    : [];

  const preocupaciones = Array.isArray(obj.preocupaciones)
    ? obj.preocupaciones
        .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
        .map((p) => sanitizePii(p.trim()).sanitizedText.slice(0, 80))
        .slice(0, 4)
    : [];

  const areasExploradas = Array.isArray(obj.areasExploradas)
    ? obj.areasExploradas
        .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
        .slice(0, 5)
    : [];

  const carrerasExploradas = Array.isArray(obj.carrerasExploradas)
    ? obj.carrerasExploradas
        .filter(
          (c): c is ExploredCareerRef =>
            typeof c === "object" &&
            c !== null &&
            typeof c.id === "string" &&
            /^C(0[1-9]|[1-3][0-9]|40)$/.test(c.id) &&
            typeof c.nombre === "string" &&
            typeof c.area === "string"
        )
        .slice(0, 6)
    : [];

  const notasLibres = Array.isArray(obj.notasLibres)
    ? obj.notasLibres
        .filter((n): n is string => typeof n === "string" && n.trim().length > 0)
        .map((n) => sanitizePii(n.trim()).sanitizedText.slice(0, 140))
        .slice(0, 3)
    : [];

  return {
    ciudad,
    presupuestoMensual,
    preferenciaModalidad,
    triaje,
    interesesIds,
    fortalezasIds,
    preocupaciones,
    presionFamiliar: obj.presionFamiliar === true ? true : undefined,
    areasExploradas,
    carrerasExploradas,
    notasLibres,
    updatedAt: typeof obj.updatedAt === "number" ? obj.updatedAt : 0,
  };
}
