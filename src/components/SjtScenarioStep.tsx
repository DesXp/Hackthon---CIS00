"use client";

import React from "react";
import { HelpCircle } from "lucide-react";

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
        <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">{eyebrow}</p>
        <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">{heading}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">{contexto}</p>
      </div>

      <div className="space-y-3">
        {opciones.map((op) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          return (
            <div
              key={op.polo}
              className={`rounded-xl border p-4 transition-all ${
                isBest
                  ? "border-[#0F5C5C] bg-[#E6F2F1]/60"
                  : isWorst
                    ? "border-[#C86432]/60 bg-[#FDF1EA]/70"
                    : "border-[#E4DED4] bg-[#FAF8F4]/50"
              }`}
            >
              <p className="text-sm font-semibold text-[#16202A]">{op.etiqueta}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4A5A68]">{op.descripcion}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(op.polo, "best")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isBest
                      ? "bg-[#0F5C5C] text-white"
                      : "border border-[#D5CEC3] bg-white text-[#16202A] hover:border-[#0F5C5C]"
                  }`}
                >
                  + Me daría más energía
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(op.polo, "worst")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isWorst
                      ? "bg-[#C86432] text-white"
                      : "border border-[#D5CEC3] bg-white text-[#4A5A68] hover:border-[#C86432]"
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
        <div className="rounded-xl border border-[#0F5C5C]/25 bg-[#E6F2F1]/55 p-4 text-sm text-[#16202A]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
            Confirmación en vivo (sin caja negra)
          </p>
          <p className="mt-1 text-xs leading-relaxed sm:text-sm">{liveConfirmationText}</p>
        </div>
      )}

      <button
        type="button"
        onClick={onEscapeAutoFill}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C5C] underline-offset-2 hover:underline"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        No sé por dónde empezar (marcar una opción guía para editar)
      </button>
    </div>
  );
}
