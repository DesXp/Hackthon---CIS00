import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { getCareerScorecard } from "@/lib/compare-metrics";

const APP_PUBLIC_URL = "https://rumbo-vocacional.vercel.app";

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Normaliza caracteres fuera de WinAnsi (ej. flechas/rayas tipográficas)
 * manteniendo tildes y eñes del español intactas en Helvetica de jsPDF.
 */
function pdfSafeText(text: string): string {
  return text
    .replace(/[–—]/g, "-")
    .replace(/→/g, "->")
    .replace(/•/g, "-")
    .replace(/·/g, " | ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function buildCareerWhatsappText(item: CatalogExplorerItem): string {
  const c = item.career;
  const market = getCareerMarketContext(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);
  const topSignal = market.senialesDemanda[0];

  const lines = [
    `*Ficha de carrera — Rumbo Vocacional Perú*`,
    ``,
    `*${c.nombre}*`,
    `${c.area} · ${c.tipo} · ${c.duracion_anios} años`,
    ``,
    `• *Costo ref.:* ${cost.chipText}`,
    `• *Ingreso inicial ref.*:* ${salary.label}`,
    `• *Señal 2030:* ${market.senialCorta2030}`,
    `• *Independencia:* ${market.nivelIndependencia.nivel} | *Exterior:* ${market.proyeccionExterior.nivel.split(" ")[0]}`,
    ``,
    `*Un día real:* ${cleanUiCopy(item.diaReal)}`,
    ``,
    `*Salidas en Perú:* ${c.salidas_laborales.join(", ")}.`,
    `*Ventaja humana frente a la IA:* ${item.habilidadesHumanas.slice(0, 2).join(" · ")}.`,
    topSignal
      ? `*Tendencia 2030 (${topSignal.fuente}):* ${topSignal.resumen}`
      : "",
    `*Alerta honesta:* ${market.alertaHonesta}`,
    ``,
    `Verifica licenciamiento MINEDU/SUNEDU. Explora las 40 carreras en: ${APP_PUBLIC_URL}`,
  ].filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""));

  return lines.join("\n");
}

/**
 * Construye enlace directo de WhatsApp (100% en navegador: el número nunca se envía ni almacena).
 */
export function buildCareerWhatsappUrl(
  item: CatalogExplorerItem,
  rawPeruPhone?: string
): string {
  const text = buildCareerWhatsappText(item);
  const digits = (rawPeruPhone ?? "").replace(/\D/g, "");
  const phonePrefix =
    digits.length === 9
      ? `51${digits}`
      : digits.length === 11 && digits.startsWith("51")
        ? digits
        : "";

  return phonePrefix
    ? `https://wa.me/${phonePrefix}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Descarga un PDF A4 vectorial y nítido de la carrera seleccionada en 1 clic.
 * Importa jsPDF dinámicamente para no afectar el peso inicial de la página.
 */
export async function downloadCareerSheetPdf(
  item: CatalogExplorerItem
): Promise<string> {
  const { jsPDF } = await import("jspdf");
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const scorecard = getCareerScorecard(item);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = 210;
  const margin = 14;
  const contentW = pageW - margin * 2;
  const [ar, ag, ab] = hexToRgb(theme.hex);

  // 1. Cabecera corporativa (azul marino + acento del área)
  doc.setFillColor(11, 27, 58);
  doc.rect(0, 0, pageW, 42, "F");
  doc.setFillColor(ar, ag, ab);
  doc.rect(0, 42, pageW, 2.2, "F");

  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text(
    pdfSafeText(`RUMBO VOCACIONAL PERÚ  |  ${c.area.toUpperCase()}  |  ${c.tipo.toUpperCase()}`),
    margin,
    13
  );

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  const titleLines = doc.splitTextToSize(pdfSafeText(c.nombre), contentW);
  doc.text(titleLines.slice(0, 2), margin, 23);

  doc.setTextColor(203, 213, 225);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(
    pdfSafeText(
      `Ficha informativa verificada (Catálogo oficial 40 carreras Perú) - ${new Date().toLocaleDateString("es-PE")}`
    ),
    margin,
    36
  );

  // 2. Cuatro KPIs en fila
  const kpiY = 50;
  const kpiGap = 3.5;
  const kpiW = (contentW - kpiGap * 3) / 4;
  const kpis = [
    { label: "DURACIÓN", value: `${c.duracion_anios} años` },
    { label: "COSTO REF.", value: cost.chipText },
    { label: "INGRESO INICIAL*", value: salary.label },
    { label: "SEÑAL 2030", value: market.senialCorta2030 },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (kpiW + kpiGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, kpiY, kpiW, 18, 2.5, 2.5, "FD");
    doc.setTextColor(71, 85, 105);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.text(pdfSafeText(kpi.label), x + 3, kpiY + 5.5);
    doc.setTextColor(11, 27, 58);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const valLines = doc.splitTextToSize(pdfSafeText(kpi.value), kpiW - 6);
    doc.text(valLines.slice(0, 2), x + 3, kpiY + 11);
  });

  // 3. Cuerpo en 2 columnas equilibradas
  const colGap = 7;
  const colW = (contentW - colGap) / 2;
  const leftX = margin;
  const rightX = margin + colW + colGap;

  let leftY = 75;
  let rightY = 75;

  const drawSectionTitle = (title: string, x: number, y: number): number => {
    doc.setTextColor(ar, ag, ab);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(pdfSafeText(title.toUpperCase()), x, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(x, y + 1.8, x + colW, y + 1.8);
    return y + 6.2;
  };

  const drawParagraph = (
    text: string,
    x: number,
    y: number,
    fontSize = 8.7,
    color: [number, number, number] = [51, 65, 85],
    bold = false
  ): number => {
    doc.setTextColor(...color);
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(pdfSafeText(text), colW);
    doc.text(lines, x, y);
    return y + lines.length * (fontSize * 0.45) + 2;
  };

  // COLUMNA IZQUIERDA
  leftY = drawSectionTitle("Un día real en esta carrera", leftX, leftY);
  leftY = drawParagraph(cleanUiCopy(item.diaReal), leftX, leftY);
  leftY = drawParagraph(
    `Mientras estudias: ${market.oportunidadesEstudiando}`,
    leftX,
    leftY,
    8.3,
    [71, 85, 105]
  );
  leftY += 3;

  leftY = drawSectionTitle("Oferta, demanda y proyección 2030", leftX, leftY);
  for (const sig of market.senialesDemanda) {
    leftY = drawParagraph(
      `${sig.eje} (${sig.fuente}):`,
      leftX,
      leftY,
      8.5,
      [11, 27, 58],
      true
    );
    leftY -= 1.2;
    leftY = drawParagraph(sig.resumen, leftX, leftY, 8.3);
  }
  leftY += 3;

  leftY = drawSectionTitle("Independencia y proyección exterior", leftX, leftY);
  leftY = drawParagraph(
    `Independencia laboral (${market.nivelIndependencia.nivel}): ${market.nivelIndependencia.resumen}`,
    leftX,
    leftY,
    8.4
  );
  leftY = drawParagraph(
    `En el extranjero (${market.proyeccionExterior.nivel}): ${market.proyeccionExterior.resumen}`,
    leftX,
    leftY,
    8.4
  );

  // COLUMNA DERECHA
  rightY = drawSectionTitle("Mapa de indicadores (escala 1 a 5)", rightX, rightY);
  const metrics = [
    ["Salida rápida", scorecard.salidaRapida],
    ["Costo accesible", scorecard.costoAccesible],
    ["Ingreso inicial ref.", scorecard.ingresoInicial],
    ["Demanda 2030", scorecard.demanda2030],
    ["Independencia", scorecard.independencia],
    ["Exterior / remoto", scorecard.exterior],
  ] as const;

  for (const [label, score] of metrics) {
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.text(pdfSafeText(label), rightX, rightY);
    const barX = rightX + 36;
    const barW = colW - 46;
    doc.setFillColor(226, 232, 240);
    doc.roundedRect(barX, rightY - 3, barW, 3.2, 1.2, 1.2, "F");
    doc.setFillColor(ar, ag, ab);
    doc.roundedRect(barX, rightY - 3, (barW * score) / 5, 3.2, 1.2, 1.2, "F");
    doc.setTextColor(71, 85, 105);
    doc.text(`${score}/5`, rightX + colW - 7, rightY);
    rightY += 5.4;
  }
  rightY += 3;

  rightY = drawSectionTitle("Competencias y salidas en Perú", rightX, rightY);
  rightY = drawParagraph(
    `Competencias: ${market.competenciasClave.join(" | ")}`,
    rightX,
    rightY,
    8.3
  );
  rightY = drawParagraph(
    `Salidas laborales: ${c.salidas_laborales.join(" | ")}`,
    rightX,
    rightY,
    8.4,
    [11, 27, 58],
    true
  );
  rightY += 2.5;

  rightY = drawSectionTitle("Frente a la IA (2026-2030)", rightX, rightY);
  rightY = drawParagraph(
    `Automatiza: ${item.automatiza.slice(0, 2).join(" | ")}`,
    rightX,
    rightY,
    8.3,
    [71, 85, 105]
  );
  rightY = drawParagraph(
    `Ventaja humana: ${item.habilidadesHumanas.slice(0, 2).join(" | ")}`,
    rightX,
    rightY,
    8.4,
    [21, 128, 61],
    true
  );
  rightY += 2.5;

  rightY = drawSectionTitle("Cursos, requisitos y prueba 7 días", rightX, rightY);
  rightY = drawParagraph(
    `Cursos del colegio: ${c.cursos_relacionados.join(", ")}`,
    rightX,
    rightY,
    8.3
  );
  rightY = drawParagraph(`Requisitos ref.: ${c.requisitos}`, rightX, rightY, 8.3);
  rightY = drawParagraph(
    `Micro-reto gratis (7 días): ${item.microRetoTitulo}`,
    rightX,
    rightY,
    8.3,
    [11, 27, 58],
    true
  );

  // 4. Alerta honesta destacada en la parte inferior
  const alertY = Math.min(256, Math.max(leftY, rightY) + 5);
  doc.setFillColor(255, 251, 235);
  doc.setDrawColor(217, 119, 6);
  doc.roundedRect(margin, alertY, contentW, 18, 2.5, 2.5, "FD");
  doc.setTextColor(146, 64, 14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("ALERTA HONESTA:", margin + 3.5, alertY + 6);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(120, 53, 15);
  const alertLines = doc.splitTextToSize(
    pdfSafeText(market.alertaHonesta),
    contentW - 7
  );
  doc.text(alertLines.slice(0, 2), margin + 3.5, alertY + 11);

  // 5. Pie de página institucional con fuentes
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, 281, pageW - margin, 281);
  doc.setTextColor(71, 85, 105);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.text(
    pdfSafeText(
      "*Sueldos iniciales referenciales (contrastar en MTPE Mi Carrera). Verifica licenciamiento vigente en MINEDU / SUNEDU."
    ),
    margin,
    286
  );
  doc.text(
    pdfSafeText(
      `Rumbo Vocacional IA Peru (sin registro ni datos personales)  |  ${APP_PUBLIC_URL}`
    ),
    margin,
    290.5
  );

  const filename = `ficha-${slugify(c.nombre)}-rumbo.pdf`;
  doc.save(filename);
  return filename;
}
