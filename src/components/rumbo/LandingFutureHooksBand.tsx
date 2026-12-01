"use client";

import React from "react";
import { ArrowRight, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { SOCIAL_FORCES_2030 } from "@/lib/career-market-meta";
import { Button } from "@/components/ui/button";

interface LandingFutureHooksBandProps {
  audience: "estudiante" | "familia";
  onStartExploration: () => void;
}

const DIFFERENTIATORS = [
  {
    title: "Explica el porqué en lenguaje simple",
    detail:
      "Conecta tus intereses y fortalezas reales con cada carrera, sin veredictos cerrados ni jerga psicológica.",
  },
  {
    title: "Costos reales en soles (S/) sin sorpresas",
    detail:
      "Compara opción pública S/ 0, privada y mudanza regional antes de comprometer el presupuesto familiar.",
  },
  {
    title: "Prueba gratis 7 días antes de elegir",
    detail:
      "Cada ruta incluye un micro-reto práctico para comprobar si la carrera realmente te da energía.",
  },
  {
    title: "Conversación en casa en 15 minutos",
    detail:
      "Modo Familia reúne datos verificados y preguntas concretas para decidir juntos, sin presión ni peleas.",
  },
] as const;

export function LandingFutureHooksBand({
  audience,
  onStartExploration,
}: LandingFutureHooksBandProps) {
  return (
    <section
      aria-label="Elige con el Perú de 2030 a la vista"
      className="w-full bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Cabecera con gancho según audiencia */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Estudio social y laboral · Perú 2030</span>
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl lg:text-4xl">
            {audience === "familia"
              ? "El mercado laboral ya cambió: conoce el Perú de 2030 para orientar mejor a tu hijo"
              : "Elige con el Perú de 2030 a la vista, no solo con las carreras de moda"}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569] sm:text-lg">
            {audience === "familia"
              ? "Las reglas del trabajo de hoy no son las de hace 20 años. Estas 3 tendencias reales te ayudan a apoyarlo con criterio, tranquilidad y datos verificados."
              : "Tres cambios reales ya están moviendo qué carreras crecen y cuáles requieren especializarse. Rumbo cruza tus intereses y fortalezas con este panorama."}
          </p>
        </div>

        {/* 3 fuerzas verificadas — segmentadas para lectura en 3 segundos */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {SOCIAL_FORCES_2030.map((force) => (
            <article
              key={force.id}
              className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-6 shadow-xs"
            >
              <div>
                <span className="inline-block rounded-full border border-[#0F766E]/25 bg-[#F0FDFA] px-2.5 py-0.5 text-xs font-extrabold text-[#0F766E]">
                  {force.etiquetaCorta}
                </span>
                <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                  {force.cifra}
                </p>
                <h3 className="mt-1 text-base font-extrabold text-[#0B1B3A]">
                  {force.titulo}
                </h3>

                <div className="mt-3 space-y-2.5">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                      Qué está pasando
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                      {force.resumenCorto}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] p-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                      Qué significa al elegir
                    </p>
                    <p className="mt-1 text-xs leading-relaxed font-semibold text-[#166534]">
                      {force.impactoCarreras}
                    </p>
                  </div>
                </div>
              </div>
              <p className="mt-3.5 text-xs font-bold text-[#475569]">
                Fuente: {force.fuente}
              </p>
            </article>
          ))}
        </div>

        {/* Bloque "¿Por qué Rumbo y no otro portal?" */}
        <div className="mt-10 rounded-[24px] border border-[#E2E8F0] bg-[#EEF2F8]/65 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>¿Por qué quedarte aquí y no en un test genérico?</span>
              </p>
              <h3 className="mt-1.5 text-xl font-extrabold text-[#0B1B3A] sm:text-2xl">
                {audience === "familia"
                  ? "Claridad financiera, rutas técnicas licenciadas y cero presión comercial"
                  : "3 caminos reversibles en 4–5 min, sin registro y con datos reales"}
              </h3>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={onStartExploration}
              className="w-full shrink-0 sm:w-auto"
            >
              <span>
                {audience === "familia"
                  ? "Probar recorrido en familia"
                  : "Descubrir mis 3 caminos (4–5 min)"}
              </span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {DIFFERENTIATORS.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-4"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <p className="text-sm font-extrabold text-[#0B1B3A]">
                    {item.title}
                  </p>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
