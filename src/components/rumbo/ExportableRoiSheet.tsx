"use client";

import React from "react";
import { toast } from "sonner";
import { CheckCircle2, Copy, Printer, TrendingUp } from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";

interface ExportableRoiSheetProps {
  rutas: RutaRecomendada[];
  onExported?: () => void;
}

export function ExportableRoiSheet({
  rutas,
  onExported,
}: ExportableRoiSheetProps) {
  const techRoute = rutas.find(
    (r) => r.datosOficialesCsv.tipo === "Programa técnico"
  );
  const maxYears = Math.max(
    ...rutas.map((r) => r.datosOficialesCsv.duracion_anios),
    5
  );

  function handlePrintPdf() {
    onExported?.();
    window.print();
  }

  async function handleCopyWhatsapp() {
    const lines = [
      "Rumbo Perú — Comparativa de 3 Caminos en Soles",
      "",
      ...rutas.map((r, idx) => {
        const csv = r.datosOficialesCsv;
        const plan = (["Plan A", "Plan B", "Plan C"] as const)[idx] ?? "Plan";
        const cost = getCareerCostInfo(
          csv.pension_mensual_min_soles_ref,
          csv.pension_mensual_max_soles_ref
        );
        const salary = getCareerSalaryRange(r.carreraId);
        return `• ${plan}: ${csv.nombre} (${csv.duracion_anios} años)\n  Costo: ${cost.chipText}\n  Ingreso inicial ref.: ${salary.label}`;
      }),
      "",
      "Basado en catálogo oficial MINEDU / SUNEDU y sueldos referenciales MTPE.",
      "Explora las 40 carreras en: https://rumbo-vocacional.vercel.app",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      onExported?.();
      toast.success("Resumen en soles copiado. Listo para pegar en WhatsApp.");
    } catch {
      toast.error("No se pudo copiar automáticamente. Usa Imprimir / Guardar PDF.");
    }
  }

  return (
    <div className="print-only-clean space-y-6 rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-8">
      {/* Cabecera de la ficha exportable (Stitch #29) */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <span className="inline-block rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            Ficha Exportable · Retorno e Inversión en Soles
          </span>
          <h3 className="mt-2 text-2xl font-extrabold text-[#0B1B3A]">
            Comparativa de Inversión y Línea de Tiempo (Años 1 al {maxYears + 1})
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            Cifras referenciales en soles (S/) para conversar en casa con claridad.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2.5">
          <Button variant="outline" size="sm" onClick={handleCopyWhatsapp}>
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Copiar para WhatsApp</span>
          </Button>
          <Button variant="primary" size="sm" onClick={handlePrintPdf}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Imprimir / Guardar PDF</span>
          </Button>
        </div>
      </div>

      {/* Destacado de aceleración técnica si existe ruta de 3 años */}
      {techRoute && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0B1B3A] p-5 text-white">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A]/25 text-[#86EFAC]">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-white">
                Ventaja de ingreso temprano con {techRoute.datosOficialesCsv.nombre} (
                {techRoute.datosOficialesCsv.duracion_anios} años)
              </p>
              <p className="mt-0.5 text-sm text-[#CBD5E1]">
                Permite trabajar antes, generar ingresos propios y luego convalidar la universidad si deseas continuar.
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-white/15 px-4 py-2 text-center">
            <span className="block text-xs font-bold text-[#CBD5E1]">
              Aceleración laboral
            </span>
            <span className="text-lg font-extrabold tabular-nums text-[#86EFAC]">
              +{(maxYears - techRoute.datosOficialesCsv.duracion_anios) * 12} meses
            </span>
          </div>
        </div>
      )}

      {/* 1. Comparativa de las 3 rutas en tarjetas ROI */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {rutas.map((ruta, idx) => {
          const csv = ruta.datosOficialesCsv;
          const planKey = (["A", "B", "C"] as const)[idx] ?? "A";
          const theme = getPlanTheme(planKey);
          const cost = getCareerCostInfo(
            csv.pension_mensual_min_soles_ref,
            csv.pension_mensual_max_soles_ref
          );
          const salary = getCareerSalaryRange(ruta.carreraId);
          const isTech = csv.tipo === "Programa técnico";
          const totalPrivateEst =
            csv.pension_mensual_max_soles_ref * 10 * csv.duracion_anios;

          return (
            <div
              key={ruta.carreraId}
              className={`relative flex flex-col justify-between rounded-2xl p-5 ${
                isTech
                  ? "border-2 border-[#16A34A] bg-white shadow-md"
                  : `border border-[#E2E8F0] ${theme.softBg}`
              }`}
            >
              {isTech && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#16A34A] px-3 py-0.5 text-xs font-extrabold text-white shadow-sm">
                  Ingreso laboral más ágil
                </span>
              )}

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white ${theme.solidBg}`}
                  >
                    Plan {planKey}
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#475569]">
                    {csv.duracion_anios} años
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold leading-tight text-[#0B1B3A]">
                    {csv.nombre}
                  </h4>
                  <p className="mt-0.5 text-xs font-semibold text-[#475569]">
                    {csv.tipo} · {csv.area}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-white p-3.5 text-sm">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[#475569]">Opción pública:</span>
                    <span
                      className={`font-extrabold tabular-nums ${
                        cost.hasPublic ? "text-[#15803D]" : "text-[#475569]"
                      }`}
                    >
                      {cost.hasPublic ? "S/ 0 pensión" : "Solo privada"}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[#475569]">Privada ref. total:</span>
                    <span className="font-bold tabular-nums text-[#0F172A]">
                      ~S/ {totalPrivateEst.toLocaleString("es-PE")}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 border-t border-[#E2E8F0] pt-2">
                    <span className="text-[#475569]">Sueldo inicial ref.:</span>
                    <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                      S/ {salary.min.toLocaleString("es-PE")}+/mes
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 border-t border-[#E2E8F0] pt-3 text-xs leading-relaxed text-[#475569]">
                <strong className="text-[#0F172A]">Clave familiar:</strong>{" "}
                {isTech
                  ? "Menor tiempo de estudio y posibilidad de trabajar mientras convalida universidad."
                  : cost.hasPublic
                    ? "Existe alternativa en institución pública gratuita (requiere preparación para admisión)."
                    : "Considerar becas (Beca 18 / Pronabec) o escalas de pensión antes de postular."}
              </p>
            </div>
          );
        })}
      </div>

      {/* 2. Línea de tiempo visual: ¿Cuándo empieza a ingresar dinero al hogar? */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-extrabold text-[#0B1B3A]">
            Línea de tiempo: ¿Cuándo empieza a generar ingresos?
          </h4>
          <span className="text-xs font-semibold text-[#475569]">
            Horizonte comparativo de {maxYears + 1} años
          </span>
        </div>

        <div className="space-y-3.5">
          {rutas.map((ruta, idx) => {
            const csv = ruta.datosOficialesCsv;
            const planKey = (["A", "B", "C"] as const)[idx] ?? "A";
            const theme = getPlanTheme(planKey);
            const totalHorizon = maxYears + 1;
            const studyPct = Math.round((csv.duracion_anios / totalHorizon) * 100);
            const workPct = 100 - studyPct;

            return (
              <div key={ruta.carreraId} className="space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#0F172A]">
                    Plan {planKey} · {csv.nombre}
                  </span>
                  <span className="text-xs font-bold tabular-nums text-[#475569]">
                    Estudio: {csv.duracion_anios} años · Egreso en año{" "}
                    {csv.duracion_anios + 1}
                  </span>
                </div>
                <div className="flex h-8 w-full overflow-hidden rounded-xl bg-[#E2E8F0]">
                  <div
                    style={{ width: `${studyPct}%` }}
                    className="flex items-center justify-center bg-[#0B1B3A]/20 px-2 text-xs font-bold text-[#0B1B3A]"
                  >
                    Estudio ({csv.duracion_anios}a)
                  </div>
                  <div
                    style={{ width: `${workPct}%` }}
                    className={`flex items-center justify-center px-2 text-xs font-extrabold text-white ${theme.solidBg}`}
                  >
                    <CheckCircle2
                      className="mr-1 hidden h-3.5 w-3.5 sm:inline"
                      aria-hidden="true"
                    />
                    Ingresos
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
