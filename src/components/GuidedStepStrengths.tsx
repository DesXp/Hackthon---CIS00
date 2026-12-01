"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import type { AutoeficaciaScct } from "@/lib/schemas";
import {
  SCCT_APPLIED_STRENGTHS,
  SONDA_SCCT_OPCIONES,
} from "@/lib/sjt-content";
import { ScctSelfEfficacyMini } from "@/components/rumbo/ScctSelfEfficacyMini";

interface GuidedStepStrengthsProps {
  sondaMotivo: "no_gusto" | "falta_exposicion" | "dificultad";
  onChangeSondaMotivo: (motivo: "no_gusto" | "falta_exposicion" | "dificultad") => void;
  fortalezasSeleccionadas: string[];
  onToggleFortaleza: (fortaleza: string) => void;
  autoeficaciaScct: AutoeficaciaScct;
  onChangeAutoeficacia: (key: keyof AutoeficaciaScct, value: number) => void;
}

export function GuidedStepStrengths({
  sondaMotivo,
  onChangeSondaMotivo,
  fortalezasSeleccionadas,
  onToggleFortaleza,
  autoeficaciaScct,
  onChangeAutoeficacia,
}: GuidedStepStrengthsProps) {
  return (
    <div className="space-y-5">
      {/* 1. Protagonista: Fortalezas aplicadas (habilidades concretas que ya usas o entrenas) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <p className="text-sm font-extrabold text-[#0B1B3A]">
              ¿En qué habilidades sientes que destacas más? (Elige hasta 3)
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              Piensa en lo que te sale más natural en el colegio, proyectos o en casa. Las habilidades se entrenan; no necesitas ser experto/a hoy.
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0B1B3A] border border-[#E2E8F0]">
            {fortalezasSeleccionadas.length}/3
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SCCT_APPLIED_STRENGTHS.map((item) => {
            const active = fortalezasSeleccionadas.includes(item.etiqueta);
            const limitReached = !active && fortalezasSeleccionadas.length >= 3;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                disabled={limitReached}
                onClick={() => onToggleFortaleza(item.etiqueta)}
                className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-xl border-2 p-3 text-left transition-all ${
                  active
                    ? "border-[#16A34A] bg-[#F0FDF4]"
                    : limitReached
                      ? "cursor-not-allowed border-[#E2E8F0] bg-white/70 opacity-60"
                      : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`text-xs font-extrabold sm:text-sm ${
                      active ? "text-[#15803D]" : "text-[#0B1B3A]"
                    }`}
                  >
                    {item.etiqueta}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#475569]">
                    {item.ejemplo}
                  </p>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? "border-[#16A34A] bg-[#16A34A] text-white"
                      : "border-[#CBD5E1] bg-white"
                  }`}
                >
                  {active && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Sonda anti-descarte por falta de exposición */}
      <div className="space-y-2.5">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          Sobre el rol que delegaste en los escenarios anteriores
        </p>
        <div className="space-y-2.5" role="radiogroup" aria-label="Motivo de descarte">
          {SONDA_SCCT_OPCIONES.map((op) => {
            const selected = sondaMotivo === op.id;
            return (
              <button
                key={op.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeSondaMotivo(op.id)}
                className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${
                  selected
                    ? "border-[#0B1B3A] bg-[#EEF2F8]/75"
                    : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                }`}
              >
                <div>
                  <p className="text-sm font-extrabold text-[#0B1B3A] sm:text-base">
                    {op.etiqueta}
                  </p>
                  <p className="mt-0.5 text-xs text-[#475569] sm:text-sm">{op.efecto}</p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                    selected
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                      : "border-[#CBD5E1] bg-white"
                  }`}
                >
                  {selected && <CheckCircle2 className="h-4 w-4" />}
                </span>
              </button>
            );
          })}
        </div>

        {sondaMotivo === "falta_exposicion" && (
          <div className="flex items-center gap-3 rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-3 text-sm font-bold text-[#15803D]">
            <img
              src="/images/noto/plant.webp"
              alt="Opción abierta"
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span>
              ¡Genial! No descartaremos esta área; la dejaremos abierta como opción exploratoria.
            </span>
          </div>
        )}
      </div>

      {/* 3. Ajuste opcional de confianza para aprender */}
      <details className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
        <summary className="cursor-pointer text-sm font-extrabold text-[#0B1B3A]">
          ¿Quieres afinar tu nivel de confianza para aprender nuevas habilidades? (Opcional)
        </summary>
        <div className="mt-4">
          <ScctSelfEfficacyMini
            values={autoeficaciaScct}
            onChange={onChangeAutoeficacia}
          />
        </div>
      </details>
    </div>
  );
}
