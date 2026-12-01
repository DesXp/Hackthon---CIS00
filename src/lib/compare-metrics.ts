import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import type { CareerCsvRow, RiasecKey } from "@/lib/schemas";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";

export const RMV_PERU_SOLES = 1130;

export interface CompareSeriesStyle {
  index: number;
  label: string;
  hex: string;
  softBg: string;
  borderHex: string;
  headerBg: string;
  badgeBg: string;
}

/**
 * Paleta consistente de 3 series para vincular Radar, Barras y Tarjetas
 * (0 púrpura/violeta; colores oficiales del sistema de diseño).
 */
export const COMPARE_SERIES_STYLES: readonly CompareSeriesStyle[] = [
  {
    index: 0,
    label: "Opción 1",
    hex: "#0B1B3A",
    softBg: "bg-[#EEF2F8]",
    borderHex: "#0B1B3A",
    headerBg: "bg-[#0B1B3A]",
    badgeBg: "bg-[#0B1B3A] text-white",
  },
  {
    index: 1,
    label: "Opción 2",
    hex: "#0F766E",
    softBg: "bg-[#F0FDFA]",
    borderHex: "#0F766E",
    headerBg: "bg-[#115E59]",
    badgeBg: "bg-[#0F766E] text-white",
  },
  {
    index: 2,
    label: "Opción 3",
    hex: "#EA580C",
    softBg: "bg-[#FFF7ED]",
    borderHex: "#EA580C",
    headerBg: "bg-[#9A3412]",
    badgeBg: "bg-[#EA580C] text-white",
  },
] as const;

export interface CareerScorecard {
  /** Escala 1–5 derivada estrictamente de datos reales del CSV y capa de mercado */
  salidaRapida: number;
  costoAccesible: number;
  ingresoInicial: number;
  independencia: number;
  exterior: number;
  demanda2030: number;
  /** Etiquetas legibles para padres y alumnos no tecnológicos */
  demandaNivelCorto: string;
  demandaTono: "alta" | "solida" | "competitiva";
  aiNivelCorto: string;
  aiScore: number;
}

export function getCareerScorecard(item: CatalogExplorerItem): CareerScorecard {
  const c = item.career;
  const market = getCareerMarketContext(c);
  const salary = getCareerSalaryRange(c.id);
  const avgSalary = (salary.min + salary.max) / 2;

  // 1. Salida rápida (duración oficial CSV)
  const salidaRapida =
    c.duracion_anios <= 3
      ? 5
      : c.duracion_anios === 4
        ? 4
        : c.duracion_anios === 5
          ? 3
          : c.duracion_anios === 6
            ? 2
            : 1;

  // 2. Costo accesible (pensión oficial CSV)
  const hasPublic = c.pension_mensual_min_soles_ref === 0;
  const maxP = c.pension_mensual_max_soles_ref;
  const costoAccesible = hasPublic
    ? maxP <= 1200
      ? 5
      : maxP <= 2200
        ? 4
        : 3
    : maxP <= 1400
      ? 3
      : 2;

  // 3. Ingreso inicial referencial relativo al catálogo (S/ 2,350 a S/ 5,850)
  const ingresoInicial =
    avgSalary >= 4500
      ? 5
      : avgSalary >= 3600
        ? 4
        : avgSalary >= 2900
          ? 3
          : avgSalary >= 2400
            ? 2
            : 1;

  // 4. Independencia laboral
  const independencia =
    market.nivelIndependencia.nivel === "Alta"
      ? 5
      : market.nivelIndependencia.nivel === "Media-Alta"
        ? 4
        : 3;

  // 5. Proyección exterior / remoto
  const exterior = market.proyeccionExterior.nivel.startsWith("Alta")
    ? 5
    : market.proyeccionExterior.nivel.startsWith("Media-Alta")
      ? 4
      : 3;

  // 6. Demanda 2030 (derivada de las señales con fuente por área/carrera)
  const shortSig = market.senialCorta2030.toLowerCase();
  let demanda2030 = 4;
  let demandaTono: "alta" | "solida" | "competitiva" = "solida";
  if (
    shortSig.includes("alta") ||
    shortSig.includes("estructural") ||
    shortSig.includes("crece") ||
    c.id === "C11" ||
    c.id === "C12" ||
    c.id === "C37"
  ) {
    demanda2030 = 5;
    demandaTono = "alta";
  } else if (
    shortSig.includes("competitiva") ||
    shortSig.includes("portafolio") ||
    shortSig.includes("especializ")
  ) {
    demanda2030 = 3;
    demandaTono = "competitiva";
  }

  // 7. Impacto IA (lectura clara en lenguaje cotidiano)
  const aiMap: Record<
    CatalogExplorerItem["nivelTransformacion"],
    { label: string; score: number }
  > = {
    "baja-media": { label: "Ventaja presencial alta", score: 5 },
    media: { label: "Cambio moderado con IA", score: 4 },
    "media-alta": { label: "IA como herramienta diaria", score: 3 },
    alta: { label: "Alta transformación IA", score: 2 },
  };
  const ai = aiMap[item.nivelTransformacion];

  return {
    salidaRapida,
    costoAccesible,
    ingresoInicial,
    independencia,
    exterior,
    demanda2030,
    demandaNivelCorto: market.senialCorta2030,
    demandaTono,
    aiNivelCorto: ai.label,
    aiScore: ai.score,
  };
}

const AREA_BASE_COMPETENCIES: Record<string, Record<RiasecKey, number>> = {
  Tecnología: { R: 3, I: 5, A: 2, S: 2, E: 3, C: 4 },
  Ingeniería: { R: 5, I: 5, A: 2, S: 2, E: 3, C: 4 },
  Salud: { R: 3, I: 4, A: 1, S: 5, E: 2, C: 4 },
  Industria: { R: 5, I: 3, A: 2, S: 2, E: 3, C: 4 },
  Negocios: { R: 1, I: 3, A: 2, S: 3, E: 5, C: 5 },
  "Arte y diseño": { R: 3, I: 2, A: 5, S: 3, E: 3, C: 2 },
  "Sociales y comunicación": { R: 1, I: 3, A: 4, S: 5, E: 4, C: 3 },
  Servicios: { R: 4, I: 2, A: 3, S: 5, E: 4, C: 3 },
};

function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Perfil de 6 competencias cotidianas que pide cada carrera (escala 1–5),
 * refinado con sus intereses afines, cursos y salidas oficiales del CSV
 * para diferenciar carreras incluso dentro de la misma área.
 */
export function getCareerCompetencyProfile(
  career: CareerCsvRow
): Record<RiasecKey, number> {
  const base = {
    ...(AREA_BASE_COMPETENCIES[career.area] ?? {
      R: 3,
      I: 3,
      A: 3,
      S: 3,
      E: 3,
      C: 3,
    }),
  };

  const blob = normalize(
    [
      career.nombre,
      career.intereses_afines.join(" "),
      career.cursos_relacionados.join(" "),
      career.salidas_laborales.join(" "),
    ].join(" ")
  );

  const bump = (key: RiasecKey, delta: number) => {
    base[key] = Math.max(1, Math.min(5, base[key] + delta));
  };

  if (/derecho|leyes|normativa|contabilidad|finanzas|auditoria/.test(blob)) {
    bump("C", 2);
    bump("I", 1);
    bump("A", -2);
  }
  if (/comunicacion|periodismo|audiovisual|diseno|arquitectura|musica|arte/.test(blob)) {
    bump("A", 1);
    bump("E", 1);
    bump("C", -1);
  }
  if (/educacion|docencia|psicologia|trabajo social|enfermeria|medicina|nutricion/.test(blob)) {
    bump("S", 1);
    bump("I", 1);
    bump("E", -1);
  }
  if (/taller|mecanica|electricidad|gastronomia|laboratorio|obra|campo|redes/.test(blob)) {
    bump("R", 1);
  }
  if (/marketing|administracion|negocios|comercio|turismo|gestion|emprend/.test(blob)) {
    bump("E", 1);
  }
  if (/datos|software|ciencia|matematica|estadistica|fisica|quimica|ciberseguridad/.test(blob)) {
    bump("I", 1);
  }
  if (career.tipo === "Programa técnico") {
    bump("R", 1);
  }

  return base;
}

export interface CompareRadarRow {
  eje: string;
  ayuda: string;
  [seriesKey: string]: string | number;
}

export function buildRealityRadarData(
  items: CatalogExplorerItem[]
): CompareRadarRow[] {
  const scorecards = items.map((item) => getCareerScorecard(item));
  const axes: Array<{
    eje: string;
    ayuda: string;
    pick: (s: CareerScorecard) => number;
  }> = [
    { eje: "Salida rápida", ayuda: "Menos años para empezar a trabajar", pick: (s) => s.salidaRapida },
    { eje: "Costo accesible", ayuda: "Pública S/ 0 y pensión más manejable", pick: (s) => s.costoAccesible },
    { eje: "Ingreso inicial", ayuda: "Rango salarial inicial referencial", pick: (s) => s.ingresoInicial },
    { eje: "Demanda 2030", ayuda: "Fuerza de demanda con fuentes Perú/WEF", pick: (s) => s.demanda2030 },
    { eje: "Independencia", ayuda: "Opción de trabajar por cuenta propia", pick: (s) => s.independencia },
    { eje: "Exterior / remoto", ayuda: "Salida internacional o trabajo remoto", pick: (s) => s.exterior },
  ];

  return axes.map((axis) => {
    const row: CompareRadarRow = { eje: axis.eje, ayuda: axis.ayuda };
    scorecards.forEach((sc, idx) => {
      row[`c${idx}`] = axis.pick(sc);
    });
    return row;
  });
}

export function buildCompetencyRadarData(
  items: CatalogExplorerItem[]
): CompareRadarRow[] {
  const profiles = items.map((item) => getCareerCompetencyProfile(item.career));
  const axes: Array<{ key: RiasecKey; eje: string; ayuda: string }> = [
    { key: "R", eje: "Práctico", ayuda: "Trabajo manual, técnico o en campo" },
    { key: "I", eje: "Analítico", ayuda: "Investigar, calcular o analizar datos" },
    { key: "A", eje: "Creativo", ayuda: "Crear, comunicar o diseñar soluciones" },
    { key: "S", eje: "Social", ayuda: "Enseñar, cuidar o acompañar personas" },
    { key: "E", eje: "Gestión", ayuda: "Liderar proyectos, negociar o emprender" },
    { key: "C", eje: "Orden", ayuda: "Normas, procesos, detalle y precisión" },
  ];

  return axes.map((axis) => {
    const row: CompareRadarRow = { eje: axis.eje, ayuda: axis.ayuda };
    profiles.forEach((profile, idx) => {
      row[`c${idx}`] = profile[axis.key];
    });
    return row;
  });
}
