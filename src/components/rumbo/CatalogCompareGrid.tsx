"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  Plus,
  Scale,
  TrendingUp,
  UserCheck,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import {
  COMPARE_SERIES_STYLES,
  getCareerScorecard,
} from "@/lib/compare-metrics";
import { Button } from "@/components/ui/button";
import { CatalogCompareCharts } from "@/components/rumbo/CatalogCompareCharts";

interface CatalogCompareGridProps {
  items: CatalogExplorerItem[];
  onRemove: (id: string) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onBackToExplore: () => void;
}

function LevelMeter({
  value,
  tone,
}: {
  value: number;
  tone: "green" | "blue" | "amber";
}) {
  const fillClass =
    tone === "green"
      ? "bg-[#16A34A]"
      : tone === "amber"
        ? "bg-[#D97706]"
        : "bg-[#0B1B3A]";
  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={`${value} de 5`}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={`h-2 w-3.5 rounded-full ${
            step <= value ? fillClass : "bg-[#E2E8F0]"
          }`}
        />
      ))}
    </span>
  );
}

export function CatalogCompareGrid({
  items,
  onRemove,
  onOpenDetail,
  onBackToExplore,
}: CatalogCompareGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
        <Scale className="mx-auto h-10 w-10 text-[#0B1B3A]" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-extrabold text-[#0B1B3A]">
          Aún no elegiste carreras para comparar
        </h3>
        <p className="mt-1 text-sm text-[#475569]">
          Toca <strong>+ Comparar</strong> en hasta 3 carreras del catálogo para ver su mapa radar, sueldo vs. pensión en soles y señales 2030 lado a lado.
        </p>
        <div className="mt-5">
          <Button variant="primary" onClick={onBackToExplore}>
            Volver a explorar carreras
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bloque superior: Resumen 1 vistazo + Radar comparativo + Dinero/Tiempo siempre visibles */}
      <CatalogCompareCharts items={items} />

      {/* Comparador lado a lado: tarjetas escaneables con datos únicos de cada carrera */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {items.map((item, idx) => {
          const c = item.career;
          const isTech = c.tipo === "Programa técnico";
          const seriesStyle =
            COMPARE_SERIES_STYLES[idx] ?? COMPARE_SERIES_STYLES[0];
          const areaTheme = getAreaVisualTheme(c.area);
          const cost = getCareerCostInfo(
            c.pension_mensual_min_soles_ref,
            c.pension_mensual_max_soles_ref
          );
          const salary = getCareerSalaryRange(c.id);
          const market = getCareerMarketContext(c);
          const scorecard = getCareerScorecard(item);

          return (
            <article
              key={c.id}
              className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border-2 bg-white shadow-xs"
              style={{ borderColor: `${seriesStyle.hex}33` }}
            >
              <div>
                {/* Cabecera vinculada 1-a-1 al color de serie del gráfico Radar */}
                <div
                  className={`${seriesStyle.headerBg} flex items-start justify-between gap-2 p-5 text-white`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-extrabold text-white">
                        <span
                          className={`h-2 w-2 rounded-full ${areaTheme.dotColor}`}
                          aria-hidden="true"
                        />
                        <span>{c.area}</span>
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-white/85">
                        {seriesStyle.label}
                      </span>
                    </div>
                    <h3 className="mt-2 break-words text-xl font-extrabold leading-snug text-white">
                      {c.nombre}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-white/80">
                      {c.tipo} · {c.duracion_anios} años
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Quitar ${c.nombre}`}
                    onClick={() => onRemove(c.id)}
                    className="shrink-0 cursor-pointer rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-5 text-sm">
                  {/* Bloque 1: 3 datos clave de bolsillo */}
                  <dl className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-semibold text-[#475569]">
                        {isTech ? (
                          <Wrench className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        ) : (
                          <GraduationCap className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                        )}
                        <span>Duración</span>
                      </dt>
                      <dd className="font-extrabold tabular-nums text-[#0F172A]">
                        {c.duracion_anios} años ({isTech ? "Técnica" : "Univ."})
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-semibold text-[#475569]">
                        <Wallet className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        <span>Costo mensual</span>
                      </dt>
                      <dd
                        className={`text-right font-extrabold tabular-nums ${
                          cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                        }`}
                      >
                        {cost.chipText}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-semibold text-[#475569]">
                        <Clock className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                        <span>Sueldo inicial*</span>
                      </dt>
                      <dd className="font-extrabold tabular-nums text-[#0B1B3A]">
                        {salary.label}
                      </dd>
                    </div>
                  </dl>

                  {/* Bloque 2: Semáforo visual de Tendencias 2030 (lectura en 3 segundos) */}
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                      Tendencias 2030 en un vistazo
                    </p>
                    <div className="mt-2.5 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-[#334155]">
                          <TrendingUp className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                          <span>Demanda</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0F172A]">
                            {scorecard.demandaNivelCorto}
                          </span>
                          <LevelMeter
                            value={scorecard.demanda2030}
                            tone={
                              scorecard.demandaTono === "alta"
                                ? "green"
                                : scorecard.demandaTono === "competitiva"
                                  ? "amber"
                                  : "blue"
                            }
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-[#334155]">
                          <Briefcase className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                          <span>Independencia</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0F172A]">
                            {market.nivelIndependencia.nivel}
                          </span>
                          <LevelMeter value={scorecard.independencia} tone="blue" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-[#334155]">
                          <Globe2 className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                          <span>Exterior / remoto</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0F172A]">
                            {market.proyeccionExterior.nivel.split(" ")[0]}
                          </span>
                          <LevelMeter value={scorecard.exterior} tone="blue" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-[#334155]">
                          <UserCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                          <span>Ventaja humana</span>
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0F172A]">
                            {scorecard.aiScore >= 4 ? "Alta" : "Con IA"}
                          </span>
                          <LevelMeter
                            value={scorecard.aiScore}
                            tone={scorecard.aiScore >= 4 ? "green" : "amber"}
                          />
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 border-t border-[#E2E8F0] pt-2 text-xs text-[#475569]">
                      Fuente: {market.fuenteDemanda}
                    </p>
                  </div>

                  {/* Bloque 3: Qué hace ÚNICA a esta carrera (específico por carrera, cero repetición) */}
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                        Un día real en esta carrera
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                        {cleanUiCopy(item.diaReal)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                        En qué trabajarás en Perú
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#334155]">
                        {c.salidas_laborales.map((salida) => (
                          <li key={salida} className="flex items-start gap-1.5">
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                              aria-hidden="true"
                            />
                            <span className="font-medium text-[#0F172A]">
                              {salida}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] p-3 text-xs">
                      <p className="font-extrabold text-[#15803D]">
                        Habilidad humana que la IA no reemplaza
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[#166534]">
                        {item.habilidadesHumanas.slice(0, 2).map((hab) => (
                          <li key={hab}>{hab}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cursos del colegio que más ayudan</span>
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {c.cursos_relacionados.map((curso) => (
                          <span
                            key={curso}
                            className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-semibold text-[#334155]"
                          >
                            {curso}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
                      <p className="font-extrabold text-[#0B1B3A]">
                        Micro-reto gratuito (7 días):
                      </p>
                      <p className="mt-0.5 text-[#334155]">
                        {item.microRetoTitulo}
                      </p>
                    </div>

                    <div className="flex items-start gap-1.5 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] p-2.5 text-xs text-[#78350F]">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong>Ojo:</strong> {market.alertaHonesta}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] p-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onOpenDetail(item)}
                >
                  <span>Ver ficha completa y fuentes</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </article>
          );
        })}

        {items.length < 3 && (
          <button
            type="button"
            onClick={onBackToExplore}
            className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]/50"
          >
            <Plus className="h-8 w-8 text-[#0B1B3A]" aria-hidden="true" />
            <span className="text-base font-extrabold text-[#0B1B3A]">
              Agregar otra carrera ({items.length}/3)
            </span>
            <span className="text-xs text-[#475569]">
              Compara una técnica de 3 años vs. universitaria
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
