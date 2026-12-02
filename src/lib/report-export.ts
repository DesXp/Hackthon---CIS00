import type { OrientarResponse } from "./schemas";
import { getCareerCostInfo, getCareerSalaryRange } from "./career-ui-meta";

const APP_PUBLIC_URL = "https://rumbo-vocacional.vercel.app";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Construye enlace directo de WhatsApp (100% en navegador, el número nunca se envía ni guarda).
 */
export function buildWhatsappShareUrl(
  result: OrientarResponse,
  rawPeruPhone?: string
): string {
  const summary =
    result.modoFamilia?.mensajeWhatsapp ??
    `Mis 3 caminos en Rumbo Perú (${result.resumenPerfil.ciudad}):\n` +
      result.rutas
        .map(
          (r) =>
            `• ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.duracion_anios} años)`
        )
        .join("\n");

  const digits = (rawPeruPhone ?? "").replace(/\D/g, "");
  // Si ingresa un celular peruano de 9 dígitos (ej. 987654321), prefijamos 51
  const phonePrefix =
    digits.length === 9
      ? `51${digits}`
      : digits.length === 11 && digits.startsWith("51")
        ? digits
        : "";

  return phonePrefix
    ? `https://wa.me/${phonePrefix}?text=${encodeURIComponent(summary)}`
    : `https://wa.me/?text=${encodeURIComponent(summary)}`;
}

/**
 * Descarga un reporte HTML autónomo (funciona offline en celular/PC e imprimible a PDF).
 */
export function downloadHtmlReport(result: OrientarResponse): void {
  const fecha = new Date().toLocaleDateString("es-PE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const routeRows = result.rutas
    .map((r) => {
      const c = r.datosOficialesCsv;
      const cost = getCareerCostInfo(
        c.pension_mensual_min_soles_ref,
        c.pension_mensual_max_soles_ref
      );
      const salary = getCareerSalaryRange(r.carreraId);
      return `
        <article class="card">
          <div class="pill">${escapeHtml(r.rol)}</div>
          <h2>${escapeHtml(c.nombre)}</h2>
          <p class="meta">${c.duracion_anios} años · ${escapeHtml(c.tipo)} · ${escapeHtml(c.area)}</p>
          <div class="grid">
            <div><span>Costo ref.:</span><strong>${escapeHtml(cost.tableText)}</strong></div>
            <div><span>Sueldo inicial ref.*:</span><strong>${escapeHtml(salary.label)}</strong></div>
          </div>
          <p>${escapeHtml(r.porQueEncaja)}</p>
          <p class="note"><strong>Qué implica:</strong> ${escapeHtml(r.alertaRealidad)}</p>
          <p class="step"><strong>Micro-reto 7 días (gratis):</strong> ${escapeHtml(r.pasoWoop)}</p>
        </article>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Rumbo Perú — Mi Orientación Vocacional</title>
  <style>
    body { font-family: Inter, system-ui, -apple-system, sans-serif; background: #F8FAFC; color: #0F172A; margin: 0; padding: 24px; line-height: 1.55; }
    .wrap { max-width: 900px; margin: 0 auto; }
    .hero { background: #0B1B3A; color: #fff; padding: 28px; border-radius: 18px; margin-bottom: 24px; }
    .hero h1 { margin: 0 0 8px; font-size: 26px; }
    .hero p { margin: 0; color: #CBD5E1; font-size: 14px; }
    .card { background: #fff; border: 1px solid #E2E8F0; border-radius: 16px; padding: 20px; margin-bottom: 16px; }
    .pill { display: inline-block; background: #EEF2F8; color: #0B1B3A; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
    .card h2 { margin: 10px 0 4px; font-size: 20px; color: #0B1B3A; }
    .meta { margin: 0 0 12px; color: #64748B; font-size: 13px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #F8FAFC; padding: 12px; border-radius: 10px; margin-bottom: 12px; font-size: 13px; }
    .grid span { display: block; color: #64748B; }
    .note { font-size: 13px; color: #475569; }
    .step { font-size: 13px; background: #F0FDF4; color: #15803D; padding: 10px 12px; border-radius: 10px; }
    footer { font-size: 12px; color: #64748B; margin-top: 24px; border-top: 1px solid #E2E8F0; padding-top: 14px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <h1>Rumbo Perú · Tus 3 caminos para explorar</h1>
      <p>Generado el ${escapeHtml(fecha)} · Ciudad: ${escapeHtml(result.resumenPerfil.ciudad)} · 100% anónimo (sin datos personales)</p>
    </header>
    ${routeRows}
    <footer>
      <p>${escapeHtml(result.avisoEtico)}</p>
      <p>*Sueldos referenciales iniciales MTPE Mi Carrera. Pensiones referenciales del catálogo oficial Manantial (40 carreras). Verifica siempre licenciamiento vigente en MINEDU y SUNEDU.</p>
      <p>Rumbo Vocacional IA Perú (sin registro ni datos personales) · <a href="${APP_PUBLIC_URL}" style="color:#0B1B3A;">${APP_PUBLIC_URL}</a></p>
    </footer>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "rumbo-mi-orientacion.html";
  a.click();
  URL.revokeObjectURL(url);
}
