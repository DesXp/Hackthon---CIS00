"use client";

import React, { useState } from "react";
import {
  Building2,
  Calculator,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface LandingFamilySectionProps {
  publicCareersCount: number;
  totalCareers: number;
  onStartExploration: () => void;
}

type FamilyScenarioId = "publica_local" | "mudanza_lima" | "tecnica_licenciada";

const FAMILY_SCENARIOS: Record<
  FamilyScenarioId,
  {
    tabLabel: string;
    title: string;
    badge: string;
    rows: { label: string; sub: string; amount: string; highlight?: boolean }[];
    totalLabel: string;
    totalAmount: string;
    note: string;
  }
> = {
  publica_local: {
    tabLabel: "Pública en tu ciudad",
    title: "Universidad o instituto público en tu región",
    badge: "S/ 0 pensión",
    rows: [
      {
        label: "Pensión mensual",
        sub: "UNMSM / UNI / UNSA / IESTP público licenciado",
        amount: "S/ 0 / mes",
        highlight: true,
      },
      {
        label: "Pasajes, copias y materiales",
        sub: "Gasto mensual referencial viviendo en casa",
        amount: "S/ 250 – 380 / mes",
      },
      {
        label: "Verificación clave antes de postular",
        sub: "Confirmar licenciamiento en TUNI.PE o MINEDU",
        amount: "Gratis",
      },
    ],
    totalLabel: "Gasto mensual estimado en casa",
    totalAmount: "S/ 250 – 380",
    note: "Ideal si el presupuesto familiar es ajustado y buscan menor riesgo financiero.",
  },
  mudanza_lima: {
    tabLabel: "Mudanza regional",
    title: "Mudanza a Lima o capital regional (Pública)",
    badge: "Ref. Beca 18",
    rows: [
      {
        label: "Pensión en institución pública",
        sub: "UNMSM / UNI / IESTP Público",
        amount: "S/ 0 / mes",
        highlight: true,
      },
      {
        label: "Alimentación y materiales",
        sub: "Referencia mensual estudiante",
        amount: "S/ 550 / mes",
      },
      {
        label: "Alojamiento y transporte",
        sub: "Referencia Beca 18 / migración regional",
        amount: "S/ 710 / mes",
      },
    ],
    totalLabel: "Manutención referencial total",
    totalAmount: "S/ 1,260",
    note: "Aunque la pensión sea S/ 0, mudarse implica manutención mensual. Rumbo te avisa antes.",
  },
  tecnica_licenciada: {
    tabLabel: "Técnica 3 años",
    title: "Programa técnico en instituto licenciado (3 años)",
    badge: "Retorno más rápido",
    rows: [
      {
        label: "Pensión referencial privada accesible",
        sub: "Catálogo oficial (también hay IESTP públicos S/ 0)",
        amount: "S/ 450 – 800 / mes",
      },
      {
        label: "Duración para empezar a trabajar",
        sub: "2 años menos de gastos frente a una carrera de 5 años",
        amount: "3 años",
        highlight: true,
      },
      {
        label: "Requisito crítico de calidad",
        sub: "Elegir instituto licenciado por MINEDU + convenio escrito",
        amount: "Obligatorio",
      },
    ],
    totalLabel: "Inversión mensual referencial",
    totalAmount: "S/ 450 – 800",
    note: "Especialidades técnicas licenciadas tienen alta demanda y permiten luego convalidar.",
  },
};

export function LandingFamilySection({
  publicCareersCount,
  totalCareers,
  onStartExploration,
}: LandingFamilySectionProps) {
  const [scenario, setScenario] = useState<FamilyScenarioId>("publica_local");
  const current = FAMILY_SCENARIOS[scenario];

  return (
    <section
      id="para-familias"
      aria-label="Modo Familia y claridad financiera"
      className="relative w-full scroll-mt-24 overflow-hidden bg-[#0B1B3A] py-16 text-white sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#16A34A]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="mb-3 inline-block rounded-full border border-[#16A34A]/40 bg-[#16A34A]/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#86EFAC]">
            Para madres, padres y tutores · Modo Familia
          </span>
          <h2 className="mb-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
            Cómo orientarlo y planificar los costos en casa con claridad.
          </h2>
          <p className="text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
            Apoyar el futuro de tu hijo es más sencillo cuando tienen números claros. Compara 3 escenarios referenciales en soles aquí mismo y lleva a casa una guía de 1 página para conversar en alrededor de 15 minutos.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Izquierda: Foto documental + 3 garantías para padres */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative overflow-hidden rounded-[20px] border border-white/20 shadow-2xl">
              <img
                src="/images/stitch/family-table.png"
                alt="Familia peruana conversando en la mesa de su casa sobre opciones de carrera con una laptop y cuaderno"
                loading="lazy"
                decoding="async"
                className="h-64 w-full object-cover sm:h-72"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#071228]/95 via-[#071228]/30 to-transparent p-5">
                <div className="rounded-xl border border-white/15 bg-black/60 p-3.5 backdrop-blur-md">
                  <p className="text-sm font-medium leading-relaxed text-[#F1F5F9]">
                    <strong className="text-[#86EFAC]">
                      {publicCareersCount} de {totalCareers} carreras del catálogo
                    </strong>{" "}
                    cuentan con modalidad pública sin pensión mensual (sujeto a vacantes, admisión y gastos propios), y las técnicas de 3 años destacan en demanda formal cuando se elige un instituto licenciado.
                  </p>
                  <p className="mt-1.5 text-xs font-bold text-[#86EFAC]">
                    Fuentes verificadas: INEI · MTPE Mi Carrera · MINEDU · SUNEDU
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <div className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span className="text-xs leading-relaxed font-medium text-[#E2E8F0] sm:text-sm">
                  <strong>Cero presión comercial:</strong> no vendemos cursos ni llamamos a tu casa.
                </span>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span className="text-xs leading-relaxed font-medium text-[#E2E8F0] sm:text-sm">
                  <strong>Alerta honesta de licenciamiento:</strong> te decimos qué verificar en TUNI.PE y MINEDU antes de pagar matrícula.
                </span>
              </div>
            </div>
          </div>

          {/* Derecha: Simulador interactivo rápido de 3 escenarios en soles */}
          <div className="lg:col-span-7">
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 text-[#0F172A] shadow-2xl sm:p-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <span className="mb-1 inline-block rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#0B1B3A]">
                    Simulador rápido interactivo
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0B1B3A]">
                    {current.title}
                  </h3>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EE] text-[#F25C1F]">
                  <Calculator className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>

              {/* Selector de 3 escenarios clicables */}
              <div
                role="tablist"
                aria-label="Escenarios de presupuesto familiar"
                className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3"
              >
                {(Object.keys(FAMILY_SCENARIOS) as FamilyScenarioId[]).map((id) => {
                  const active = scenario === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setScenario(id)}
                      className={`min-h-11 cursor-pointer rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition-all ${
                        active
                          ? "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-xs"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#0B1B3A]"
                      }`}
                    >
                      {FAMILY_SCENARIOS[id].tabLabel}
                    </button>
                  );
                })}
              </div>

              <div className="mb-4 space-y-2.5">
                {current.rows.map((row, idx) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0B1B3A] border border-[#E2E8F0]">
                        {idx === 0 ? (
                          <GraduationCap className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                        ) : idx === 1 ? (
                          <Utensils className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                        ) : (
                          <Building2 className="h-4 w-4 text-[#475569]" aria-hidden="true" />
                        )}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">{row.label}</p>
                        <p className="text-xs text-[#475569]">{row.sub}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums sm:text-sm ${
                        row.highlight
                          ? "border border-[#16A34A]/25 bg-[#F0FDF4] text-[#15803D]"
                          : "text-[#0B1B3A]"
                      }`}
                    >
                      {row.amount}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#0B1B3A]/10 bg-[#EEF2F8] p-4">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#475569]">
                    {current.totalLabel}
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                    {current.totalAmount}
                  </span>
                  <span className="text-sm text-[#475569]"> / mes</span>
                </div>
                <span className="rounded-full border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold text-[#15803D]">
                  {current.badge}
                </span>
              </div>

              <p className="mb-5 text-xs leading-relaxed text-[#475569]">
                {current.note}
              </p>

              <Button
                variant="primary"
                size="lg"
                onClick={onStartExploration}
                className="h-auto w-full whitespace-normal py-3 text-center"
              >
                <HeartHandshake className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Armar nuestra guía familiar en 4–5 min (WhatsApp / PDF)</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
