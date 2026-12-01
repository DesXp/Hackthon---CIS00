"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  Plus,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Wallet,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface CatalogCareerDetailProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  onStartGuided: () => void;
}

function getAiMeterConfig(nivel: CatalogExplorerItem["nivelTransformacion"]) {
  switch (nivel) {
    case "alta":
      return {
        label: "Alta transformación con IA",
        positionPct: 82,
        toneText: "text-[#B83B0B]",
        markerBg: "bg-[#F25C1F]",
      };
    case "media-alta":
      return {
        label: "Transformación media-alta",
        positionPct: 65,
        toneText: "text-[#0B1B3A]",
        markerBg: "bg-[#0B1B3A]",
      };
    case "media":
      return {
        label: "Transformación moderada",
        positionPct: 45,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
      };
    default:
      return {
        label: "Alta ventaja humana presencial",
        positionPct: 24,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
      };
  }
}

export function CatalogCareerDetail({
  item,
  isComparing,
  onToggleCompare,
  onStartGuided,
}: CatalogCareerDetailProps) {
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const aiMeter = getAiMeterConfig(item.nivelTransformacion);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  return (
    <div
      aria-label={`Detalle completo de ${c.nombre}`}
      className="overflow-hidden rounded-[20px] bg-white"
    >
      {/* Cabecera coloreada según el área profesional */}
      <div className={`${theme.headerBg} p-5 text-white sm:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4 pr-14">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
              <CareerAreaIcon area={c.area} className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-white/80">
                {c.area} · {c.tipo}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                {c.nombre}
              </h3>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isComparing}
            onClick={() => onToggleCompare(c.id)}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isComparing
                ? "border-[#16A34A] bg-[#16A34A] text-white"
                : "border-white/30 bg-white/12 text-white hover:bg-white/25"
            }`}
          >
            {isComparing ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>En comparador</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Comparar</span>
              </>
            )}
          </button>
        </div>

        {/* 4 KPIs instantáneos arriba */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-white/15 bg-white/10 p-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Duración</span>
            </span>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-white">
              {c.duracion_anios} años
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Costo ref.</span>
            </span>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-white">
              {cost.chipText}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3">
            <span className="text-xs font-semibold text-white/80">
              Ingreso inicial*
            </span>
            <p className="mt-1 text-sm font-extrabold tabular-nums text-white">
              {salary.label}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-3">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-white/80">
              <TrendingUp className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
              <span>Señal 2030</span>
            </span>
            <p className="mt-1 text-sm font-extrabold text-[#86EFAC]">
              {market.senialCorta2030}
            </p>
          </div>
        </div>
      </div>

      {/* Cuerpo ancho de 2 columnas — TODO visible de un vistazo sin acordeones ocultos */}
      <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-12">
        {/* COLUMNA IZQUIERDA (7 cols): Día a día, Demanda 2030, Independencia/Exterior e IA */}
        <div className="space-y-5 lg:col-span-7">
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Un día real en esta carrera
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
              {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
            </p>
            <p className="mt-2 text-xs text-[#475569]">
              <strong className="text-[#0B1B3A]">Mientras estudias:</strong>{" "}
              {market.oportunidadesEstudiando}
            </p>
          </section>

          {/* Oferta, demanda y proyección 2030 con fuentes */}
          <section>
            <h4 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Oferta, demanda y proyección rumbo al 2030
            </h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {market.senialesDemanda.map((sig) => (
                <div
                  key={sig.eje}
                  className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-3"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#0B1B3A]">{sig.eje}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {sig.resumen}
                    </p>
                  </div>
                  <p className="mt-2 text-xs font-bold text-[#475569]">
                    Fuente: {sig.fuente}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Independencia laboral & Proyección en el extranjero */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  <Briefcase className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>Independencia laboral</span>
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${theme.badgeSoft}`}>
                  {market.nivelIndependencia.nivel}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                {market.nivelIndependencia.resumen}
              </p>
              <p className="mt-2 text-xs text-[#475569]">
                <strong className="text-[#0B1B3A]">Dependiente:</strong> {market.trabajoDependiente}
              </p>
              <p className="mt-1 text-xs text-[#475569]">
                <strong className="text-[#0B1B3A]">Propio/Indep.:</strong> {market.trabajoIndependiente}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  <Globe2 className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>En el extranjero</span>
                </span>
                <span className="rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-extrabold text-[#0B1B3A]">
                  {market.proyeccionExterior.nivel.split(" ")[0]}
                </span>
              </div>
              <p className="mt-1 text-xs font-bold text-[#475569]">
                {market.proyeccionExterior.nivel}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#334155]">
                {market.proyeccionExterior.resumen}
              </p>
            </div>
          </section>

          {/* Impacto de la IA */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-[#0B1B3A]">
                <Bot className="h-4 w-4" aria-hidden="true" />
                <span>Frente a la IA (2026–2030)</span>
              </span>
              <span className={aiMeter.toneText}>{aiMeter.label}</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full ${aiMeter.markerBg}`}
                style={{ width: `${aiMeter.positionPct}%` }}
              />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold text-[#475569]">Automatiza / acelera:</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#475569]">
                  {item.automatiza.slice(0, 3).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-bold text-[#15803D]">
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Habilidades humanas ganadoras:</span>
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[#0F172A]">
                  {item.habilidadesHumanas.slice(0, 3).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* COLUMNA DERECHA (5 cols): Competencias, Salidas, Requisitos, Alerta honesta y CTA */}
        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Competencias y fortalezas que requiere
            </h4>
            <ul className="mt-2.5 space-y-1.5 text-xs font-medium text-[#0F172A]">
              {market.competenciasClave.map((comp) => (
                <li key={comp} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{comp}</span>
                </li>
              ))}
            </ul>
            {c.intereses_afines.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E2E8F0] pt-2.5">
                {c.intereses_afines.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${theme.badgeSoft}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Salidas laborales en Perú
            </h4>
            <ul className="mt-2 space-y-1.5 text-xs text-[#334155]">
              {c.salidas_laborales.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs text-[#334155]">
            <h4 className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Cursos clave y requisitos</span>
            </h4>
            <p className="mt-2">
              <strong className="text-[#0F172A]">Cursos del colegio:</strong>{" "}
              {c.cursos_relacionados.join(", ")}
            </p>
            <p className="mt-1.5">
              <strong className="text-[#0F172A]">Requisitos ref.:</strong> {c.requisitos}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 font-bold text-[#15803D]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Verifica licenciamiento MINEDU / SUNEDU antes de matricularte.</span>
            </p>
          </section>

          <div className="rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#78350F]">
            <p className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <span>
                <strong className="text-[#92400E]">Alerta honesta:</strong>{" "}
                {market.alertaHonesta}
              </span>
            </p>
          </div>

          <Button
            variant="primary"
            size="lg"
            onClick={onStartGuided}
            className="w-full"
          >
            <span>Contrastar con mis 3 rutas (4–5 min)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
