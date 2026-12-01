import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import {
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
  type AppliedStrengthOption,
  type SetpointInterestOption,
} from "@/lib/sjt-content";

export type EvidenceInterestId = SetpointInterestOption["id"];
export type EvidenceSkillId = AppliedStrengthOption["id"];
export type EvidenceModalityFilter = "todas" | "tecnica" | "universitaria";
export type EvidenceCostFilter = "todas" | "publica" | "accesible";
export type EvidenceAiFilter =
  | "todos"
  | CatalogExplorerItem["nivelTransformacion"];
export type EvidenceSortBy =
  | "afinidad"
  | "menor_pension"
  | "menor_duracion"
  | "mayor_sueldo";

export interface EvidenceFilterState {
  query: string;
  interestId: EvidenceInterestId | null;
  skillId: EvidenceSkillId | null;
  areaFilter: string | null;
  modality: EvidenceModalityFilter;
  costMode: EvidenceCostFilter;
  aiImpact: EvidenceAiFilter;
  sortBy: EvidenceSortBy;
}

export interface EvidenceCareerMatch {
  item: CatalogExplorerItem;
  score: number;
  reasons: string[];
}

export interface PeruEvidenceMetric {
  id: string;
  headline: string;
  label: string;
  detail: string;
  caveat: string;
  source: string;
  tone: "navy" | "orange" | "green" | "amber";
}

export interface EvidenceAreaSummary {
  area: string;
  total: number;
  techCount: number;
  univCount: number;
  publicCount: number;
  publicPct: number;
  durationRangeLabel: string;
  minPrivateTuition: number;
  maxPrivateTuition: number;
  salaryMin: number;
  salaryMax: number;
  senialCorta2030: string;
  demandaNivel: string;
  fuenteDemanda: string;
  dominantAiLevel: CatalogExplorerItem["nivelTransformacion"];
  sampleCareers: string[];
}

export interface ModalitySummary {
  count: number;
  publicCount: number;
  publicPct: number;
  durationLabel: string;
  minPrivateTuition: number;
  maxPrivateTuition: number;
  salaryMin: number;
  salaryMax: number;
}

export interface ModalityComparisonData {
  tecnica: ModalitySummary;
  universitaria: ModalitySummary;
  modularExamples: ReadonlyArray<{
    from: string;
    to: string;
    note: string;
  }>;
}

export const DEFAULT_EVIDENCE_FILTERS: EvidenceFilterState = {
  query: "",
  interestId: null,
  skillId: null,
  areaFilter: null,
  modality: "todas",
  costMode: "todas",
  aiImpact: "todos",
  sortBy: "afinidad",
};

export const AI_LEVEL_LABELS: Record<
  CatalogExplorerItem["nivelTransformacion"],
  { short: string; badgeClass: string }
> = {
  alta: {
    short: "Alta transformación IA",
    badgeClass: "border-[#F25C1F]/30 bg-[#FFF4EE] text-[#B83B0B]",
  },
  "media-alta": {
    short: "Transformación media-alta",
    badgeClass: "border-[#0B1B3A]/20 bg-[#EEF2F8] text-[#0B1B3A]",
  },
  media: {
    short: "Transformación moderada",
    badgeClass: "border-[#16A34A]/25 bg-[#F0FDF4] text-[#15803D]",
  },
  "baja-media": {
    short: "Alta ventaja presencial",
    badgeClass: "border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D]",
  },
};

export const INTEREST_SHORT_LABELS: Record<EvidenceInterestId, string> = {
  technology: "Tecnología y apps",
  health_science: "Salud y bienestar",
  creative_expression: "Diseño y arte",
  people: "Personas y enseñanza",
  organization: "Cuentas y procesos",
  influence: "Negocios y liderazgo",
  nature: "Ciencia y ambiente",
  things: "Máquinas y obras",
};

export const SKILL_SHORT_LABELS: Record<EvidenceSkillId, string> = {
  problem_solving: "Resolver problemas",
  quantitative_analysis: "Números y datos",
  technical_hands_on: "Trabajo práctico",
  creative_design: "Diseño visual",
  social_empathy: "Escuchar y cuidar",
  systems_organization: "Orden y procesos",
  digital_fluency: "Fluidez digital",
  leadership_persuasion: "Coordinar y liderar",
};

const SKILL_MATCH_RULES: Record<
  EvidenceSkillId,
  { areas: string[]; courses: string[]; extraTerms: string[] }
> = {
  problem_solving: {
    areas: ["Tecnología", "Ingeniería", "Salud"],
    courses: ["matematica", "ciencia y tecnologia"],
    extraTerms: ["diagnostico", "arquitectura", "criterio", "analisis", "solucion", "clinico"],
  },
  quantitative_analysis: {
    areas: ["Ingeniería", "Negocios", "Tecnología"],
    courses: ["matematica", "ciencia y tecnologia"],
    extraTerms: ["datos", "finanzas", "contable", "calculo", "estadistica", "costeo", "modelos"],
  },
  technical_hands_on: {
    areas: ["Industria", "Ingeniería", "Servicios"],
    courses: ["educacion para el trabajo", "ciencia y tecnologia"],
    extraTerms: ["taller", "equipos", "mantenimiento", "obra", "campo", "tableros", "sensores", "gastronomia"],
  },
  creative_design: {
    areas: ["Arte y diseño", "Sociales y comunicación"],
    courses: ["arte y cultura", "comunicacion"],
    extraTerms: ["creativa", "visual", "ux", "arquitectura", "diseno", "multimedia", "narrativa", "marca"],
  },
  social_empathy: {
    areas: ["Salud", "Sociales y comunicación", "Servicios"],
    courses: ["comunicacion", "ciencias sociales"],
    extraTerms: ["empatia", "cuidado", "docencia", "hospitalidad", "mediacion", "pacientes", "servicio"],
  },
  systems_organization: {
    areas: ["Negocios", "Industria", "Tecnología"],
    courses: ["matematica", "educacion para el trabajo"],
    extraTerms: ["logistica", "procesos", "contabilidad", "auditoria", "calidad", "control", "seguridad"],
  },
  digital_fluency: {
    areas: ["Tecnología", "Arte y diseño", "Negocios"],
    courses: ["educacion para el trabajo", "ingles", "matematica"],
    extraTerms: ["software", "ciberseguridad", "redes", "digital", "python", "bim", "crm", "erp", "ux"],
  },
  leadership_persuasion: {
    areas: ["Negocios", "Sociales y comunicación", "Servicios"],
    courses: ["comunicacion", "ciencias sociales", "ingles"],
    extraTerms: ["negociacion", "liderazgo", "litigio", "marketing", "gestion", "comercial", "emprend"],
  },
};

const SEMANTIC_ALIASES: Record<string, string[]> = {
  programacion: ["software", "sistemas", "computacion", "datos", "informatica", "web", "redes"],
  codigo: ["software", "sistemas", "computacion", "datos", "redes"],
  ti: ["software", "sistemas", "redes", "ciberseguridad", "datos"],
  ia: ["datos", "software", "sistemas", "ciberseguridad", "digital"],
  salud: ["medicina", "enfermeria", "psicologia", "nutricion", "farmacia", "laboratorio"],
  dinero: ["finanzas", "contabilidad", "economia", "administracion", "negocios"],
  empresa: ["administracion", "negocios", "marketing", "contabilidad", "comercio"],
  dibujo: ["diseno", "arquitectura", "grafico", "audiovisual", "animacion"],
  maquinas: ["mecanica", "mecatronica", "electricidad", "electronica", "industrial"],
  leyes: ["derecho", "juridico", "litigio"],
  cocina: ["gastronomia", "turismo", "hoteleria"],
  gratis: ["publica", "0"],
  beca: ["publica", "0"],
};

export const PERU_EVIDENCE_METRICS: readonly PeruEvidenceMetric[] = [
  {
    id: "informalidad-juvenil",
    headline: "69,3% · 84,0%",
    label: "Informalidad laboral nacional y juvenil en Perú",
    detail:
      "Entre julio de 2025 y junio de 2026, 69,3% de los trabajadores tuvo empleo informal (63,7% urbano y 84,0% rural), y subió a 84,0% en jóvenes de 14 a 24 años.",
    caveat:
      "Por eso conviene comparar opciones con demanda formal documentada antes de comprometer años y presupuesto.",
    source: "INEI · Boletín de Empleo Nacional (II Trim. 2026)",
    tone: "amber",
  },
  {
    id: "participacion-superior",
    headline: "78,4% y 75,4%",
    label: "Mayor participación laboral con estudios superiores",
    detail:
      "En el II Trimestre de 2026, la tasa de actividad laboral alcanzó 78,4% en educación superior no universitaria y 75,4% en universitaria, frente a 63,7% en secundaria.",
    caveat:
      "Tanto la ruta técnica (3 años) como la universitaria amplían la participación laboral frente a culminar solo secundaria.",
    source: "INEI · Boletín de Empleo Nacional (II Trim. 2026)",
    tone: "navy",
  },
  {
    id: "licenciamiento-demanda",
    headline: "51 públicos · 48 000 vacantes",
    label: "Institutos licenciados MINEDU y demanda formal MTPE",
    detail:
      "Al 1 de julio de 2026, el MINEDU registraba 246 institutos licenciados (51 públicos y 195 privados), frente a 343 IEST públicos con 48 000 vacantes sin pensión en 2025-I.",
    caveat:
      "En 2025, empresas privadas formales (20+ trabajadores) proyectaron mayor demanda técnica en Gestión, Mecánica/Metalúrgica, Marketing, Contabilidad y Sistemas (MTPE Mi Carrera).",
    source: "MINEDU (2025–2026) · MTPE Mi Carrera (EDO 2025)",
    tone: "green",
  },
  {
    id: "demografia-hogar",
    headline: "2040 · 24,1% y 30%",
    label: "Envejecimiento en Perú y peso del gasto familiar",
    detail:
      "El INEI proyecta que en 2040 las personas de 60+ años superarán a menores de 15 y llegarán a 24,1% en 2050; a nivel mundial, las familias cubren en promedio 30% del gasto educativo.",
    caveat:
      "El costo de estudiar y las responsabilidades del hogar influyen en la continuidad; revisar opciones públicas sin pensión y becas ayuda a decidir con calma.",
    source: "INEI (Lib1852) · CEPLAN · UNESCO (2020/2022)",
    tone: "orange",
  },
];

export const METHOD_PILLARS = [
  {
    title: "Datos oficiales sin alterar",
    summary:
      "Las 40 carreras, su duración y rangos de pensión se consultan directamente del catálogo base del proyecto. La IA nunca inventa carreras ni cambia montos.",
    detail:
      "Los sueldos iniciales referenciales (MTPE Mi Carrera) y las tendencias globales de habilidades al 2030 (WEF 2025) se muestran en capas separadas con su alcance y fuente.",
  },
  {
    title: "Exploración trazable en 4–5 min",
    summary:
      "Combinamos 8 intereses cotidianos, 8 fortalezas transferibles, situaciones reales de decisión y presupuesto familiar para proponer 3 caminos comparables.",
    detail: "Cada ruta explica en lenguaje simple qué respuestas la respaldan y ofrece al menos una vía corta o puente.",
  },
  {
    title: "Límites claros y cero presión",
    summary:
      "Rumbo orienta para abrir conversación en casa; no decide por ti ni reemplaza a un psicólogo vocacional o a SOVIO (MTPE, gratuito).",
    detail: "Sin registro ni cuentas de menores: puedes explorar, comparar y borrar tu sesión local cuando quieras.",
  },
] as const;

export function normalizeEvidenceText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function hasActiveEvidenceFilters(filters: EvidenceFilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.interestId !== null ||
    filters.skillId !== null ||
    filters.areaFilter !== null ||
    filters.modality !== "todas" ||
    filters.costMode !== "todas" ||
    filters.aiImpact !== "todos"
  );
}

function buildSearchCorpus(item: CatalogExplorerItem): string {
  const { career } = item;
  return normalizeEvidenceText(
    [
      career.nombre,
      career.area,
      career.tipo,
      career.cursos_relacionados.join(" "),
      career.intereses_afines.join(" "),
      career.salidas_laborales.join(" "),
      career.requisitos,
      item.diaReal,
      item.habilidadesHumanas.join(" "),
      item.automatiza.join(" "),
      career.pension_mensual_min_soles_ref === 0 ? "publica gratuita 0" : "privada",
    ].join(" ")
  );
}

export function filterEvidenceCareers(
  items: CatalogExplorerItem[],
  filters: EvidenceFilterState
): EvidenceCareerMatch[] {
  const normalizedQuery = normalizeEvidenceText(filters.query.trim());
  const rawTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const selectedInterest = filters.interestId
    ? SETPOINT_INTERESTS.find((i) => i.id === filters.interestId) ?? null
    : null;
  const selectedSkill = filters.skillId
    ? SCCT_APPLIED_STRENGTHS.find((s) => s.id === filters.skillId) ?? null
    : null;
  const skillRule = filters.skillId ? SKILL_MATCH_RULES[filters.skillId] : null;

  const matches: EvidenceCareerMatch[] = [];

  for (const item of items) {
    const { career } = item;
    const isTech = career.tipo === "Programa técnico";
    const isPublic = career.pension_mensual_min_soles_ref === 0;

    if (filters.modality === "tecnica" && !isTech) continue;
    if (filters.modality === "universitaria" && isTech) continue;
    if (filters.costMode === "publica" && !isPublic) continue;
    if (
      filters.costMode === "accesible" &&
      !isPublic &&
      career.pension_mensual_min_soles_ref > 800
    ) {
      continue;
    }
    if (filters.aiImpact !== "todos" && item.nivelTransformacion !== filters.aiImpact) {
      continue;
    }
    if (filters.areaFilter && career.area !== filters.areaFilter) {
      continue;
    }

    const corpus = buildSearchCorpus(item);
    const normalizedName = normalizeEvidenceText(career.nombre);
    const normalizedCourses = career.cursos_relacionados.map(normalizeEvidenceText);

    if (rawTokens.length > 0) {
      const queryMatches = rawTokens.every((token) => {
        const expanded = [token, ...(SEMANTIC_ALIASES[token] ?? [])];
        return expanded.some((term) => corpus.includes(term));
      });
      if (!queryMatches) continue;
    }

    let score = 0;
    const reasons: string[] = [];

    if (selectedInterest) {
      const areaHit = selectedInterest.areasCsv.includes(career.area);
      const keywordHits = selectedInterest.keywords.filter((kw) =>
        corpus.includes(normalizeEvidenceText(kw))
      ).length;

      if (!areaHit && keywordHits === 0) continue;

      if (areaHit) score += 35;
      score += Math.min(keywordHits * 8, 24);
      reasons.push(`Interés: ${INTEREST_SHORT_LABELS[selectedInterest.id]}`);
    }

    if (selectedSkill && skillRule) {
      const areaHit = skillRule.areas.includes(career.area);
      const courseHit = skillRule.courses.some((course) =>
        normalizedCourses.some((c) => c.includes(course))
      );
      const termPool = [
        ...selectedSkill.keywords.map(normalizeEvidenceText),
        ...skillRule.extraTerms,
      ];
      const termHits = termPool.filter((term) => corpus.includes(term)).length;

      if (!areaHit && !courseHit && termHits === 0) continue;

      if (areaHit) score += 28;
      if (courseHit) score += 10;
      score += Math.min(termHits * 6, 24);
      reasons.push(`Habilidad: ${SKILL_SHORT_LABELS[selectedSkill.id]}`);
    }

    if (rawTokens.length > 0) {
      const titleHit = rawTokens.some((token) => normalizedName.includes(token));
      score += titleHit ? 30 : 12;
      reasons.push("Coincide con tu búsqueda");
    }

    if (filters.areaFilter) {
      score += 20;
      reasons.push(`Área: ${career.area}`);
    }

    if (isPublic) {
      score += 4;
      if (filters.costMode === "publica") reasons.push("Opción pública S/ 0");
    }
    if (isTech) {
      score += 2;
    }

    matches.push({ item, score, reasons: reasons.slice(0, 2) });
  }

  return matches.sort((a, b) => {
    if (filters.sortBy === "menor_pension") {
      const diff =
        a.item.career.pension_mensual_min_soles_ref -
        b.item.career.pension_mensual_min_soles_ref;
      if (diff !== 0) return diff;
      return (
        a.item.career.pension_mensual_max_soles_ref -
        b.item.career.pension_mensual_max_soles_ref
      );
    }
    if (filters.sortBy === "menor_duracion") {
      const diff = a.item.career.duracion_anios - b.item.career.duracion_anios;
      if (diff !== 0) return diff;
    }
    if (filters.sortBy === "mayor_sueldo") {
      const salA = getCareerSalaryRange(a.item.career.id).max;
      const salB = getCareerSalaryRange(b.item.career.id).max;
      if (salA !== salB) return salB - salA;
    }

    if (b.score !== a.score) return b.score - a.score;
    return a.item.career.nombre.localeCompare(b.item.career.nombre, "es");
  });
}

export function buildAreaSummaries(
  items: CatalogExplorerItem[]
): EvidenceAreaSummary[] {
  const byArea = new Map<string, CatalogExplorerItem[]>();
  for (const item of items) {
    const list = byArea.get(item.career.area) ?? [];
    list.push(item);
    byArea.set(item.career.area, list);
  }

  const summaries: EvidenceAreaSummary[] = [];

  for (const [area, group] of byArea.entries()) {
    const techCount = group.filter((g) => g.career.tipo === "Programa técnico").length;
    const univCount = group.length - techCount;
    const publicCount = group.filter(
      (g) => g.career.pension_mensual_min_soles_ref === 0
    ).length;

    const durations = group.map((g) => g.career.duracion_anios);
    const minDur = Math.min(...durations);
    const maxDur = Math.max(...durations);

    const positiveMins = group
      .map((g) => g.career.pension_mensual_min_soles_ref)
      .filter((n) => n > 0);
    const maxTuitions = group.map((g) => g.career.pension_mensual_max_soles_ref);

    const salaries = group.map((g) => getCareerSalaryRange(g.career.id));
    const salaryMin = Math.min(...salaries.map((s) => s.min));
    const salaryMax = Math.max(...salaries.map((s) => s.max));

    const market = getCareerMarketContext(group[0].career);

    const aiCounts = new Map<CatalogExplorerItem["nivelTransformacion"], number>();
    for (const g of group) {
      aiCounts.set(g.nivelTransformacion, (aiCounts.get(g.nivelTransformacion) ?? 0) + 1);
    }
    const dominantAiLevel =
      Array.from(aiCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "media";

    summaries.push({
      area,
      total: group.length,
      techCount,
      univCount,
      publicCount,
      publicPct: Math.round((publicCount / group.length) * 100),
      durationRangeLabel: minDur === maxDur ? `${minDur} años` : `${minDur}–${maxDur} años`,
      minPrivateTuition: positiveMins.length > 0 ? Math.min(...positiveMins) : 0,
      maxPrivateTuition: Math.max(...maxTuitions),
      salaryMin,
      salaryMax,
      senialCorta2030: market.senialCorta2030,
      demandaNivel: market.demandaNivel,
      fuenteDemanda: market.fuenteDemanda,
      dominantAiLevel,
      sampleCareers: group.slice(0, 3).map((g) => g.career.nombre),
    });
  }

  return summaries.sort((a, b) => b.total - a.total || a.area.localeCompare(b.area, "es"));
}

function summarizeModality(group: CatalogExplorerItem[]): ModalitySummary {
  if (group.length === 0) {
    return {
      count: 0,
      publicCount: 0,
      publicPct: 0,
      durationLabel: "—",
      minPrivateTuition: 0,
      maxPrivateTuition: 0,
      salaryMin: 0,
      salaryMax: 0,
    };
  }
  const publicCount = group.filter(
    (g) => g.career.pension_mensual_min_soles_ref === 0
  ).length;
  const durations = group.map((g) => g.career.duracion_anios);
  const minDur = Math.min(...durations);
  const maxDur = Math.max(...durations);

  const positiveMins = group
    .map((g) => g.career.pension_mensual_min_soles_ref)
    .filter((n) => n > 0);
  const maxTuitions = group.map((g) => g.career.pension_mensual_max_soles_ref);
  const salaries = group.map((g) => getCareerSalaryRange(g.career.id));

  return {
    count: group.length,
    publicCount,
    publicPct: Math.round((publicCount / group.length) * 100),
    durationLabel: minDur === maxDur ? `${minDur} años` : `${minDur}–${maxDur} años`,
    minPrivateTuition: positiveMins.length > 0 ? Math.min(...positiveMins) : 0,
    maxPrivateTuition: Math.max(...maxTuitions),
    salaryMin: Math.min(...salaries.map((s) => s.min)),
    salaryMax: Math.max(...salaries.map((s) => s.max)),
  };
}

export function buildModalityComparison(
  items: CatalogExplorerItem[]
): ModalityComparisonData {
  const tecnica = items.filter((i) => i.career.tipo === "Programa técnico");
  const universitaria = items.filter((i) => i.career.tipo === "Carrera universitaria");

  return {
    tecnica: summarizeModality(tecnica),
    universitaria: summarizeModality(universitaria),
    modularExamples: [
      {
        from: "Desarrollo de Software (3 años)",
        to: "Ingeniería de Software o Sistemas (5 años)",
        note: "Permite trabajar desde el 3.er año y convalidar créditos si existe convenio vigente.",
      },
      {
        from: "Contabilidad Técnica o Administración Técnica (3 años)",
        to: "Contabilidad o Administración Universitaria (5 años)",
        note: "Útil para aportar en casa pronto sin cerrar la meta de bachiller universitario.",
      },
      {
        from: "Diseño Gráfico Digital (3 años)",
        to: "Marketing Digital o Diseño Gráfico Universitario (5 años)",
        note: "Combina portafolio creativo temprano con estrategia comercial y digital.",
      },
    ],
  };
}
