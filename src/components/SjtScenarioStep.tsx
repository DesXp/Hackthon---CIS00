"use client";

import React from "react";
import {
  CheckCircle2,
  Flame,
  HelpCircle,
  MinusCircle,
  RotateCcw,
} from "lucide-react";
import { ScienceInsightNote } from "@/components/rumbo/ScienceInsightNote";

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
  onResetSelection?: (role: "best" | "worst") => void;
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
  onResetSelection,
  onEscapeAutoFill,
  liveConfirmationText,
}: SjtScenarioStepProps<T>) {
  const phase: "pick_best" | "pick_worst" | "done" = !best
    ? "pick_best"
    : !worst
      ? "pick_worst"
      : "done";

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
          {eyebrow}
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
          {heading}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[#475569]">{contexto}</p>
      </div>

      {/* Guía secuencial clara A -> B (elimina confusión de doble selección simultánea) */}
      <div
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-sm font-bold ${
          phase === "pick_best"
            ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#15803D]"
            : phase === "pick_worst"
              ? "border-[#0B1B3A]/25 bg-[#EEF2F8] text-[#0B1B3A]"
              : "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]"
        }`}
      >
        <div className="flex items-center gap-2.5">
          {phase === "pick_best" && (
            <>
              <Flame className="h-5 w-5 shrink-0 text-[#F25C1F]" aria-hidden="true" />
              <span>
                <strong>Paso A de 2:</strong> Toca primero la opción que{" "}
                <strong className="underline decoration-[#16A34A] underline-offset-2">
                  más energía te daría
                </strong>
                .
              </span>
            </>
          )}
          {phase === "pick_worst" && (
            <>
              <MinusCircle className="h-5 w-5 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
              <span>
                <strong>Paso B de 2:</strong> ¡Bien! Ahora elige cuál de las otras 2{" "}
                <strong className="underline decoration-[#0B1B3A] underline-offset-2">
                  preferirías delegar
                </strong>
                .
              </span>
            </>
          )}
          {phase === "done" && (
            <>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <span>
                ¡Escenario listo! Ya puedes pulsar <strong>Continuar</strong> o cambiar cualquier elección.
              </span>
            </>
          )}
        </div>

        {(best || worst) && onResetSelection && (
          <button
            type="button"
            onClick={() => {
              onResetSelection("best");
              onResetSelection("worst");
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#475569] shadow-xs hover:text-[#0B1B3A]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar escena</span>
          </button>
        )}
      </div>

      {/* Grid fotográfico de 3 tarjetas con acción única según fase A -> B */}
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
                  ? "border-[#16A34A] border-b-[#15803D] bg-[#F0FDF4]/55 shadow-md"
                  : isWorst
                    ? "border-[#0B1B3A] border-b-[#071228] bg-[#EEF2F8]/60 shadow-sm"
                    : "border-[#E2E8F0] border-b-[#CBD5E1] bg-white hover:border-[#94A3B8]"
              }`}
            >
              {photo && (
                <div className="relative h-40 w-full overflow-hidden bg-[#0B1B3A]/10">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                      isWorst ? "opacity-80 grayscale-[20%]" : ""
                    }`}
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

                {/* Un único botón claro por tarjeta según la fase actual */}
                <div className="mt-4">
                  {phase === "pick_best" && (
                    <button
                      type="button"
                      onClick={() => onSelect(op.polo, "best")}
                      className="min-h-11 w-full cursor-pointer rounded-xl border-b-[3px] border-[#15803D] bg-[#16A34A] px-3 py-2 text-sm font-bold text-white transition-all hover:bg-[#15803D] active:translate-y-[1px]"
                    >
                      + Esta me da más energía
                    </button>
                  )}

                  {phase !== "pick_best" && isBest && (
                    <button
                      type="button"
                      onClick={() => onResetSelection?.("best")}
                      className="min-h-11 w-full cursor-pointer rounded-xl border border-[#16A34A]/35 bg-white px-3 py-2 text-sm font-bold text-[#15803D] transition-colors hover:bg-[#F0FDF4]"
                    >
                      ✓ Elegida (cambiar)
                    </button>
                  )}

                  {phase !== "pick_best" && isWorst && (
                    <button
                      type="button"
                      onClick={() => onResetSelection?.("worst")}
                      className="min-h-11 w-full cursor-pointer rounded-xl border border-[#0B1B3A]/25 bg-white px-3 py-2 text-sm font-bold text-[#0B1B3A] transition-colors hover:bg-[#EEF2F8]"
                    >
                      ✓ Delegarías esta (cambiar)
                    </button>
                  )}

                  {phase === "pick_worst" && !isBest && !isWorst && (
                    <button
                      type="button"
                      onClick={() => onSelect(op.polo, "worst")}
                      className="min-h-11 w-full cursor-pointer rounded-xl border-b-[3px] border-[#071228] bg-[#0B1B3A] px-3 py-2 text-sm font-bold text-white transition-all hover:bg-[#162C59] active:translate-y-[1px]"
                    >
                      − Preferiría delegar esta
                    </button>
                  )}

                  {phase === "done" && !isBest && !isWorst && (
                    <p className="py-2 text-center text-xs font-semibold text-[#475569]">
                      Opción neutral (punto medio)
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {liveConfirmationText && (
        <div className="rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#0F172A]">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            Síntesis en vivo de tus señales
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
            {liveConfirmationText}
          </p>
        </div>
      )}

      <ScienceInsightNote
        badge="Psicometría SJT"
        question="¿Por qué elegimos 1 actividad que da energía y 1 que delegarías?"
        explanation="Los tests clásicos de 'del 1 al 5' suelen fallar porque es fácil marcar que todo te gusta. Pedirte elegir el contraste real en una escena concreta (Juicio Situacional Pick Best / Pick Worst) reduce el sesgo y refleja mejor tus preferencias reales sin estereotipos."
        source="Psicología Vocacional Moderna (SJT · Lee et al., 2025)"
      />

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
