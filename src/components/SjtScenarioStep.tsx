"use client";

import React from "react";
import { CheckCircle2, Flame, HelpCircle, MinusCircle } from "lucide-react";

interface SjtOption<T extends string> {
  polo: T;
  etiqueta: string;
  descripcion: string;
}

interface SjtScenarioStepProps<T extends string> {
  eyebrow: string;
  heading: string;
  contexto: string;
  opciones: SjtOption<T>[];
  best: T | null;
  worst: T | null;
  onSelect: (polo: T, role: "best" | "worst") => void;
  onEscapeAutoFill: () => void;
  liveConfirmationText?: React.ReactNode;
}

export function SjtScenarioStep<T extends string>({
  eyebrow,
  heading,
  contexto,
  opciones,
  best,
  worst,
  onSelect,
  onEscapeAutoFill,
  liveConfirmationText,
}: SjtScenarioStepProps<T>) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
          {eyebrow}
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold leading-tight text-[#0F172A] sm:text-[26px]">
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">{contexto}</p>
      </div>

      {/* Instrucción compacta de selección dual */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 ${
            best
              ? "bg-[#ECFDF5] text-[#047857]"
              : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          1. Elige la que te da energía {best ? "✓" : "(pendiente)"}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 ${
            worst
              ? "bg-[#FFFBEB] text-[#92400E]"
              : "bg-[#F1F5F9] text-[#475569]"
          }`}
        >
          <MinusCircle className="h-3.5 w-3.5" aria-hidden="true" />
          2. Elige la que delegarías {worst ? "✓" : "(pendiente)"}
        </span>
      </div>

      <div className="space-y-3">
        {opciones.map((op) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          return (
            <div
              key={op.polo}
              className={`card-tactile rounded-2xl border p-4 sm:p-5 ${
                isBest
                  ? "border-[#059669] bg-[#ECFDF5]/60"
                  : isWorst
                    ? "border-[#D97706] bg-[#FFFBEB]/65"
                    : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#0F172A] sm:text-base">
                    {op.etiqueta}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {op.descripcion}
                  </p>
                </div>
                {isBest && (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]"
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={isBest}
                  onClick={() => onSelect(op.polo, "best")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isBest
                      ? "btn-tactile-coral"
                      : "btn-tactile-surface text-[#0F172A]"
                  }`}
                >
                  + Me da más energía
                </button>
                <button
                  type="button"
                  aria-pressed={isWorst}
                  onClick={() => onSelect(op.polo, "worst")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                    isWorst
                      ? "btn-tactile-navy"
                      : "btn-tactile-surface text-[#475569]"
                  }`}
                >
                  − Preferiría delegarla
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {liveConfirmationText && (
        <div className="rounded-xl border border-[#059669]/35 bg-[#ECFDF5] p-4 text-sm text-[#0F172A]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            Confirmación en vivo · Vista previa de tus señales
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#0F172A] sm:text-sm">
            {liveConfirmationText}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onEscapeAutoFill}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] underline-offset-2 hover:underline"
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        No sé por dónde empezar (marcar ejemplo editable)
      </button>
    </div>
  );
}
