"use client";

import React from "react";
import { ArrowRight, BarChart3, TrendingUp } from "lucide-react";
import {
  AI_LEVEL_LABELS,
  PERU_EVIDENCE_METRICS,
  type EvidenceAreaSummary,
  type PeruEvidenceMetric,
} from "@/lib/evidence-explorer";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface EvidencePeruPanoramaTabProps {
  areaSummaries: EvidenceAreaSummary[];
  onSelectArea: (area: string) => void;
}

const TONE_STYLES: Record<
  PeruEvidenceMetric["tone"],
  { border: string; bg: string; headline: string; badge: string }
> = {
  navy: {
    border: "border-[#0B1B3A]/20",
    bg: "bg-[#EEF2F8]/60",
    headline: "text-[#0B1B3A]",
    badge: "bg-[#0B1B3A] text-white",
  },
  green: {
    border: "border-[#16A34A]/25",
    bg: "bg-[#F0FDF4]/70",
    headline: "text-[#15803D]",
    badge: "bg-[#15803D] text-white",
  },
  amber: {
    border: "border-[#D97706]/30",
    bg: "bg-[#FFFBEB]/80",
    headline: "text-[#92400E]",
    badge: "bg-[#92400E] text-white",
  },
  orange: {
    border: "border-[#F25C1F]/25",
    bg: "bg-[#FFF4EE]/75",
    headline: "text-[#B83B0B]",
    badge: "bg-[#C8400D] text-white",
  },
};

export function EvidencePeruPanoramaTab({
  areaSummaries,
  onSelectArea,
}: EvidencePeruPanoramaTabProps) {
  return (
    <div className="space-y-8">
      {/* 4 cifras defendibles de investigación en Perú */}
      <div>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold text-[#0B1B3A]">
              Realidad educativa y laboral en Perú (cifras auditadas)
            </h3>
            <p className="mt-1 text-sm text-[#475569]">
              Por qué elegir con datos comparables y conversar en casa reduce el abandono temprano.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-bold text-[#475569]">
            <BarChart3 className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
            <span>Fuentes primarias 2022–2026</span>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {PERU_EVIDENCE_METRICS.map((metric) => {
            const tone = TONE_STYLES[metric.tone];
            return (
              <article
                key={metric.id}
                className={`flex flex-col justify-between rounded-[20px] border p-5 ${tone.border} ${tone.bg}`}
              >
                <div>
                  <p
                    className={`text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${tone.headline}`}
                  >
                    {metric.headline}
                  </p>
                  <h4 className="mt-1.5 text-base font-extrabold text-[#0B1B3A]">
                    {metric.label}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                    {metric.detail}
                  </p>
                  <p className="mt-2.5 rounded-xl border border-[#E2E8F0] bg-white/90 px-3 py-2 text-xs leading-relaxed text-[#475569]">
                    {metric.caveat}
                  </p>
                </div>
                <p className="mt-3 text-xs font-bold text-[#475569]">
                  Fuente: {metric.source}
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* Comparativa interactiva de las 8 áreas reales del catálogo */}
      <div>
        <div className="mb-4">
          <h3 className="text-xl font-extrabold text-[#0B1B3A]">
            Compara las 8 áreas del catálogo oficial y navega directo a sus carreras
          </h3>
          <p className="mt-1 text-sm text-[#475569]">
            Cada tarjeta resume cuántas opciones tiene el área, cuántas ofrecen modalidad pública (S/ 0), rango de ingreso referencial y proyección al 2028. Haz clic en un área para ver sus carreras.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {areaSummaries.map((summary) => {
            const aiMeta = AI_LEVEL_LABELS[summary.dominantAiLevel];
            return (
              <article
                key={summary.area}
                className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CareerAreaIcon
                        area={summary.area}
                        className="h-10 w-10 shrink-0"
                      />
                      <div>
                        <h4 className="text-base font-extrabold text-[#0B1B3A]">
                          {summary.area}
                        </h4>
                        <p className="text-xs font-semibold tabular-nums text-[#475569]">
                          {summary.total} opciones · {summary.techCount} téc. / {summary.univCount} univ. · {summary.durationRangeLabel}
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#15803D]">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>+{summary.growthPct2028}% al 2028</span>
                    </span>
                  </div>

                  {/* Barra de cobertura pública S/ 0 */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#475569]">
                        Cobertura pública (S/ 0) en catálogo
                      </span>
                      <span className="tabular-nums text-[#15803D]">
                        {summary.publicCount}/{summary.total} ({summary.publicPct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                      <div
                        className="h-full rounded-full bg-[#16A34A]"
                        style={{ width: `${summary.publicPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Datos comparativos clave */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2.5 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                    <div>
                      <span className="block font-semibold text-[#475569]">
                        Ingreso inicial ref.*
                      </span>
                      <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                        S/ {summary.salaryMin.toLocaleString("es-PE")} – S/{" "}
                        {summary.salaryMax.toLocaleString("es-PE")}
                      </span>
                    </div>
                    <div>
                      <span className="block font-semibold text-[#475569]">
                        Privada hasta
                      </span>
                      <span className="font-extrabold tabular-nums text-[#0F172A]">
                        S/ {summary.maxPrivateTuition.toLocaleString("es-PE")}/mes
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${aiMeta.badgeClass}`}
                    >
                      {aiMeta.short}
                    </span>
                    <span className="text-xs text-[#475569]">
                      Ej.: {summary.sampleCareers.join(", ")}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                  <span className="text-xs text-[#475569]">
                    {summary.fuenteDemanda}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectArea(summary.area)}
                    className="group inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#0B1B3A] bg-[#EEF2F8] px-3 py-1.5 text-xs font-extrabold text-[#0B1B3A] transition-[background-color,border-color,transform] duration-150 hover:bg-[#0B1B3A] hover:text-white active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                  >
                    <span>Ver {summary.total} carreras</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
