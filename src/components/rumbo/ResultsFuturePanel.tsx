"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Globe2,
  ShieldCheck,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  getCareerMarketContext,
  SOCIAL_FORCES_2030,
} from "@/lib/career-market-meta";
import { getPlanTheme } from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface ResultsFuturePanelProps {
  rutas: RutaRecomendada[];
  onOpenRoute: (ruta: RutaRecomendada) => void;
}

export function ResultsFuturePanel({
  rutas,
  onOpenRoute,
}: ResultsFuturePanelProps) {
  return (
    <div className="space-y-6">
      {/* Bloque 1: Estudio social — 3 fuerzas del Perú rumbo al 2030 */}
      <section
        aria-label="Fuerzas sociales y laborales rumbo al 2030"
        className="rounded-2xl border border-[#E2E8F0] bg-[#0B1B3A] p-5 text-white shadow-xs sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#86EFAC]">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Datos oficiales Perú + contexto global 2030</span>
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">
              Datos observados en Perú y contexto global de habilidades al 2030
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#CBD5E1]">
              Separamos las cifras nacionales verificadas (INEI, MTPE Mi Carrera y MINEDU) de las expectativas globales de grandes empleadores (WEF 2025, no predicción local).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {SOCIAL_FORCES_2030.map((force) => (
            <article
              key={force.id}
              className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/6 p-4"
            >
              <div>
                <span className="inline-block rounded-full bg-white/12 px-2.5 py-0.5 text-xs font-bold text-[#99F6E4]">
                  {force.etiquetaCorta}
                </span>
                <p className="mt-2.5 text-xl font-extrabold tabular-nums text-[#86EFAC]">
                  {force.cifra}
                </p>
                <h3 className="mt-1 text-sm font-extrabold text-white">
                  {force.titulo}
                </h3>
                <div className="mt-2.5 space-y-2">
                  <div className="rounded-xl bg-white/8 p-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#94A3B8]">
                      Qué pasa
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#E2E8F0]">
                      {force.resumenCorto}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#86EFAC]/25 bg-[#16A34A]/15 p-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#86EFAC]">
                      Impacto en carreras
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed font-medium text-white">
                      {force.impactoCarreras}
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-2.5 text-xs font-bold text-[#94A3B8]">
                Fuente: {force.fuente}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Bloque 2: Señales de demanda + IA + alerta honesta por cada una de las 3 rutas */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#0B1B3A] sm:text-xl">
            Qué impulsa y qué cambia en tus 3 caminos al 2030
          </h2>
          <p className="mt-0.5 text-sm text-[#475569]">
            Señales cualitativas con fuente verificada (sin porcentajes inventados) para evaluar empleabilidad real antes de elegir.
          </p>
        </div>

        <div className="space-y-4">
          {rutas.map((ruta) => {
            const c = ruta.datosOficialesCsv;
            const theme = getPlanTheme(ruta.rol);
            const market = getCareerMarketContext(c);

            return (
              <article
                key={ruta.carreraId}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}
                    >
                      <CareerAreaIcon area={c.area} className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            theme.key === "A"
                              ? "solidBrand"
                              : theme.key === "B"
                                ? "solidSuccess"
                                : "solidAccent"
                          }
                          className="text-xs font-semibold"
                        >
                          {theme.shortTitle}
                        </Badge>
                        <span className="text-xs font-semibold text-[#475569]">
                          {c.area} · {c.duracion_anios} años ({c.tipo === "Programa técnico" ? "Técnica" : "Univ."})
                        </span>
                      </div>
                      <h3 className="mt-1 text-lg font-extrabold text-[#0B1B3A]">
                        {c.nombre}
                      </h3>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold text-[#15803D]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{market.senialCorta2030}</span>
                  </span>
                </div>

                {/* 3 señales de demanda con fuente */}
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {market.senialesDemanda.map((sig) => (
                    <div
                      key={sig.eje}
                      className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                    >
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                          {sig.eje}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                          {sig.resumen}
                        </p>
                      </div>
                      <p className="mt-2 text-xs font-bold text-[#475569]">
                        Fuente: {sig.fuente}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Impacto IA: qué automatiza vs qué habilidad humana gana valor */}
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                      <Bot className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                      <span>Tareas que automatiza o acelera la IA</span>
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#334155]">
                      {ruta.radarIa.automatiza.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4]/70 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Habilidades humanas que ganan valor</span>
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#0F172A]">
                      {ruta.radarIa.habilidadesHumanas.slice(0, 3).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Alerta honesta + acción */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D97706]/30 bg-[#FFFBEB] px-4 py-3">
                  <div className="flex items-start gap-2 text-xs leading-relaxed text-[#78350F]">
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="text-[#92400E]">Alerta honesta:</strong>{" "}
                      {market.alertaHonesta}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onOpenRoute(ruta)}
                    className="shrink-0 bg-white"
                  >
                    <span>Ver ficha y reto 7 días</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-[#475569]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
          <span>
            Nota de transparencia: las 3 rutas provienen estrictamente del catálogo base de 40 carreras; las señales de demanda 2030 son contexto verificado para conversar mejor en casa.
          </span>
        </div>
      </div>
    </div>
  );
}
