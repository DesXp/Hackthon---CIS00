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
  growthPct2028: number;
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
    id: "aspiracion-culminacion",
    headline: "91% vs. 40% / 19%",
    label: "Aspiración frente a culminación a tiempo",
    detail:
      "91% de escolares peruanos de 15 años aspira a estudios superiores, pero la culminación oportuna cae a 40% en universidad y 19% en carreras técnicas.",
    caveat: "Además, 39% sigue sin claridad vocacional pese a que 64% ya hizo un test tradicional.",
    source: "OCDE · Education and Skills in Peru (2026) / PISA 2022",
    tone: "navy",
  },
  {
    id: "demanda-tecnica",
    headline: "65% vs. 31–35%",
    label: "Demanda laboral técnica vs. matrícula",
    detail:
      "65% de las vacantes proyectadas busca perfiles técnicos, pero apenas 31%–35% de estudiantes se matricula en educación tecnológica.",
    caveat: "Matiz clave: solo 51 de 343 IESTP públicos (14.9%) cuentan con licenciamiento MINEDU; revisar calidad es indispensable.",
    source: "PRONABEC RDE 033-2026 · MTPE EDO · MINEDU",
    tone: "green",
  },
  {
    id: "economia-desinformacion",
    headline: "55.1% y solo 13%",
    label: "Abandono económico y baja consulta de salidas",
    detail:
      "55.1% de quienes interrumpen estudios superiores lo hace por barreras económicas o necesidad de trabajar; solo 13% revisa salidas laborales al elegir.",
    caveat: "En Perú, 61% del costo terciario recae en las familias y mudarse de región ronda ~S/ 1,260/mes de manutención.",
    source: "BID (2025 / ENAHO) · Banco Mundial / SENAJU · PRONABEC",
    tone: "amber",
  },
  {
    id: "impacto-familia",
    headline: "+8% retorno · 1.48x",
    label: "Efecto de informar a jóvenes y familias juntos",
    detail:
      "Entregar información clara sobre costos y salidas a estudiantes y padres elevó el retorno esperado (+8%) y redujo la deserción desde el primer año en Perú.",
    caveat: "Conversar en casa con datos a los 15 años reduce 1.48x el riesgo de quedar sin estudio ni empleo a los 25.",
    source: "MineduLAB / J-PAL / Banco Mundial · OCDE",
    tone: "orange",
  },
];

export const METHOD_PILLARS = [
  {
    title: "Datos oficiales sin alterar",
    summary:
      "Las 40 carreras, su duración y rangos de pensión se consultan directamente del catálogo base del proyecto. La IA nunca inventa carreras ni cambia montos.",
    detail: "Los sueldos iniciales y tendencias 2024–2028 se muestran como capa referencial con su fuente (MTPE / WEF).",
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
    const lastTrend = market.tendencia2024a2028[market.tendencia2024a2028.length - 1];
    const growthPct2028 = lastTrend ? Math.max(0, lastTrend.indice - 100) : 20;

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
      growthPct2028,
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
