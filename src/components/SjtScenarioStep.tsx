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

const POLE_PHOTO_MAP: Record<string, { src: string; alt: string }> = {
  R: {
    src: "/images/stitch/sjt-tech-lab.png",
    alt: "Estudiante peruano trabajando con tecnología y equipos en laboratorio práctico",
  },
  C: {
    src: "/images/stitch/sjt-finance-data.png",
    alt: "Estudiante peruano analizando datos y presupuestos en laptop y cuaderno",
  },
  S: {
    src: "/images/stitch/sjt-community-health.png",
    alt: "Estudiante peruano colaborando con personas en un taller comunitario",
  },
  I: {
    src: "/images/stitch/sjt-science-lab.png",
    alt: "Estudiante peruano investigando en laboratorio de ciencias escolar",
  },
  A: {
    src: "/images/stitch/sjt-creative-studio.png",
    alt: "Estudiante peruano diseñando y creando prototipos visuales en estudio creativo",
  },
  E: {
    src: "/images/stitch/sjt-library-collab.png",
    alt: "Estudiante peruano liderando un proyecto en biblioteca colaborativa",
  },
};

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
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
          {eyebrow}
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
          {heading}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[#475569]">{contexto}</p>
      </div>

      {/* Instrucción clara de selección dual */}
      <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
            best
              ? "border border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D]"
              : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
          }`}
        >
          <Flame className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
          1. Elige la que te da energía {best ? "✓" : "(pendiente)"}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 ${
            worst
              ? "border border-[#0B1B3A]/20 bg-[#EEF2F8] text-[#0B1B3A]"
              : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
          }`}
        >
          <MinusCircle className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
          2. Elige la que delegarías {worst ? "✓" : "(pendiente)"}
        </span>
      </div>

      {/* Grid fotográfico de 3 tarjetas estilo Stitch (#15 / #19) */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {opciones.map((op, index) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          const photo = POLE_PHOTO_MAP[op.polo];

          return (
            <div
              key={op.polo}
              className={`group flex flex-col overflow-hidden rounded-[20px] border-2 border-b-4 transition-all duration-150 ${
                isBest
                  ? "border-[#16A34A] border-b-[#15803D] bg-[#F0FDF4]/50 shadow-md"
                  : isWorst
                    ? "border-[#0B1B3A] border-b-[#071228] bg-[#EEF2F8]/55 shadow-sm"
                    : "border-[#E2E8F0] border-b-[#CBD5E1] bg-white hover:border-[#94A3B8]"
              }`}
            >
              {photo && (
                <div className="relative h-40 w-full overflow-hidden bg-[#0B1B3A]/10">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1B3A]/85 text-xs font-extrabold text-white backdrop-blur-sm">
                    {index + 1}
                  </span>
                  {isBest && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Te da energía
                    </span>
                  )}
                  {isWorst && (
                    <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#0B1B3A] px-2.5 py-1 text-xs font-extrabold text-white shadow-sm">
                      Delegarías
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <p className="text-base font-extrabold leading-snug text-[#0B1B3A]">
                    {op.etiqueta}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {op.descripcion}
                  </p>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    aria-pressed={isBest}
                    onClick={() => onSelect(op.polo, "best")}
                    className={`min-h-11 w-full cursor-pointer rounded-xl border-b-[3px] px-3 py-2 text-sm font-bold transition-all active:translate-y-[1px] ${
                      isBest
                        ? "border-[#15803D] bg-[#16A34A] text-white"
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F0FDF4] hover:text-[#15803D]"
                    }`}
                  >
                    + Me da más energía
                  </button>
                  <button
                    type="button"
                    aria-pressed={isWorst}
                    onClick={() => onSelect(op.polo, "worst")}
                    className={`min-h-11 w-full cursor-pointer rounded-xl border-b-[3px] px-3 py-2 text-sm font-bold transition-all active:translate-y-[1px] ${
                      isWorst
                        ? "border-[#071228] bg-[#0B1B3A] text-white"
                        : "border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#EEF2F8] hover:text-[#0B1B3A]"
                    }`}
                  >
                    − Preferiría delegarla
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {liveConfirmationText && (
        <div className="rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#0F172A]">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            Vista previa de tus señales
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
            {liveConfirmationText}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onEscapeAutoFill}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-bold text-[#0B1B3A] underline-offset-4 hover:text-[#F25C1F] hover:underline"
      >
        <HelpCircle className="h-4 w-4" aria-hidden="true" />
        No sé por dónde empezar (marcar ejemplo editable)
      </button>
    </div>
  );
}
