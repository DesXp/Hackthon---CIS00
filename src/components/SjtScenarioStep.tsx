"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Flame,
  MinusCircle,
  RotateCcw,
} from "lucide-react";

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
  onEscapeAutoFill?: () => void;
  liveConfirmationText?: React.ReactNode;
}

const POLE_META: Record<
  string,
  { src: string; alt: string; hint: string }
> = {
  R: {
    src: "/images/stitch/sjt-tech-lab.png",
    alt: "Estudiante peruano trabajando con tecnología y equipos en laboratorio práctico",
    hint: "Práctico · Equipos y acción",
  },
  C: {
    src: "/images/stitch/sjt-finance-data.png",
    alt: "Estudiante peruano analizando datos y presupuestos en laptop y cuaderno",
    hint: "Orden · Presupuestos y datos",
  },
  S: {
    src: "/images/stitch/sjt-community-health.png",
    alt: "Estudiante peruano colaborando con personas en un taller comunitario",
    hint: "Social · Acompañar personas",
  },
  I: {
    src: "/images/stitch/sjt-science-lab.png",
    alt: "Estudiante peruano investigando en laboratorio de ciencias escolar",
    hint: "Analítico · Investigar y medir",
  },
  A: {
    src: "/images/stitch/sjt-creative-studio.png",
    alt: "Estudiante peruano diseñando y creando prototipos visuales en estudio creativo",
    hint: "Creativo · Diseño e historia",
  },
  E: {
    src: "/images/stitch/sjt-library-collab.png",
    alt: "Estudiante peruano liderando un proyecto en biblioteca colaborativa",
    hint: "Gestión · Liderar proyectos",
  },
};

export function SjtScenarioStep<T extends string>({
  opciones,
  best,
  worst,
  onSelect,
  onResetSelection,
  liveConfirmationText,
}: SjtScenarioStepProps<T>) {
  const reduceMotion = useReducedMotion();
  const phase: "pick_best" | "pick_worst" | "done" = !best
    ? "pick_best"
    : !worst
      ? "pick_worst"
      : "done";

  return (
    <div className="space-y-4">
      {/* Barra de fase compacta A -> B con transición elástica */}
      <motion.div
        key={phase}
        initial={reduceMotion ? false : { opacity: 0.7, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
        role="status"
        aria-live="polite"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold ${
          phase === "pick_best"
            ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#15803D]"
            : phase === "pick_worst"
              ? "border-[#0B1B3A]/25 bg-[#EEF2F8] text-[#0B1B3A]"
              : "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]"
        }`}
      >
        <div className="flex items-center gap-2">
          {phase === "pick_best" && (
            <>
              <Flame className="h-4 w-4 shrink-0 text-[#F25C1F]" aria-hidden="true" />
              <span>
                <strong>1 de 2:</strong> Elige primero la carta que{" "}
                <strong className="underline decoration-[#16A34A] underline-offset-2">
                  más energía te daría
                </strong>
                .
              </span>
            </>
          )}
          {phase === "pick_worst" && (
            <>
              <MinusCircle className="h-4 w-4 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
              <span>
                <strong>2 de 2:</strong> Ahora elige cuál de las otras 2{" "}
                <strong className="underline decoration-[#0B1B3A] underline-offset-2">
                  preferirías delegar
                </strong>
                .
              </span>
            </>
          )}
          {phase === "done" && (
            <>
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
              <span>
                ¡Listo! Pulsa <strong>Continuar</strong> o cambia cualquier carta.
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
            <span>Reiniciar</span>
          </button>
        )}
      </motion.div>

      {/* Grid ancho de 3 tarjetas con hover táctil claro y pista referencial */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {opciones.map((op, index) => {
          const isBest = best === op.polo;
          const isWorst = worst === op.polo;
          const meta = POLE_META[op.polo];

          return (
            <motion.div
              key={op.polo}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: !reduceMotion && isBest ? 1.015 : 1,
              }}
              transition={{
                duration: 0.22,
                delay: reduceMotion ? 0 : index * 0.05,
                ease: [0.19, 1, 0.22, 1],
              }}
              className={`group flex flex-col overflow-hidden rounded-[20px] border-2 border-b-4 transition-colors duration-150 ${
                isBest
                  ? "border-[#16A34A] border-b-[#15803D] bg-[#F0FDF4]/60 shadow-md ring-2 ring-[#16A34A]/20"
                  : isWorst
                    ? "border-[#0B1B3A] border-b-[#071228] bg-[#EEF2F8]/65 shadow-sm ring-2 ring-[#0B1B3A]/15"
                    : "border-[#E2E8F0] border-b-[#CBD5E1] bg-white hover:-translate-y-1 hover:border-[#0B1B3A] hover:border-b-[#071228] hover:shadow-lg hover:ring-2 hover:ring-[#0B1B3A]/10"
              }`}
            >
              {meta && (
                <div className="relative h-44 w-full overflow-hidden bg-[#0B1B3A]/10 sm:h-52">
                  <img
                    src={meta.src}
                    alt={meta.alt}
                    className={`h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105 ${
                      isWorst ? "opacity-80 grayscale-[20%]" : ""
                    }`}
                  />
                  <span className="absolute top-2.5 left-2.5 flex h-6 w-6 items-center justify-center rounded-md bg-[#0B1B3A]/85 text-xs font-extrabold text-white backdrop-blur-sm">
                    {index + 1}
                  </span>
                  <span className="absolute bottom-2 left-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-extrabold text-[#0B1B3A] shadow-xs transition-colors group-hover:bg-[#0B1B3A] group-hover:text-white">
                    {meta.hint}
                  </span>
                  {isBest && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Te da energía
                    </span>
                  )}
                  {isWorst && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B1B3A] px-2.5 py-0.5 text-xs font-extrabold text-white shadow-sm">
                      Delegarías
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <p className="text-base font-extrabold leading-snug text-[#0B1B3A]">
                    {op.etiqueta}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
                    {op.descripcion}
                  </p>
                </div>

                <div className="mt-3.5">
                  {phase === "pick_best" && (
                    <button
                      type="button"
                      onClick={() => onSelect(op.polo, "best")}
                      className="min-h-10 w-full cursor-pointer rounded-xl border-b-[3px] border-[#15803D] bg-[#16A34A] px-3 py-2 text-sm font-bold text-white transition-all hover:bg-[#15803D] active:translate-y-[1px]"
                    >
                      + Esta me da más energía
                    </button>
                  )}

                  {phase !== "pick_best" && isBest && (
                    <button
                      type="button"
                      onClick={() => onResetSelection?.("best")}
                      className="min-h-10 w-full cursor-pointer rounded-xl border border-[#16A34A]/35 bg-white px-3 py-2 text-sm font-bold text-[#15803D] transition-colors hover:bg-[#F0FDF4]"
                    >
                      ✓ Elegida (cambiar)
                    </button>
                  )}

                  {phase !== "pick_best" && isWorst && (
                    <button
                      type="button"
                      onClick={() => onResetSelection?.("worst")}
                      className="min-h-10 w-full cursor-pointer rounded-xl border border-[#0B1B3A]/25 bg-white px-3 py-2 text-sm font-bold text-[#0B1B3A] transition-colors hover:bg-[#EEF2F8]"
                    >
                      ✓ Delegarías esta (cambiar)
                    </button>
                  )}

                  {phase === "pick_worst" && !isBest && !isWorst && (
                    <button
                      type="button"
                      onClick={() => onSelect(op.polo, "worst")}
                      className="min-h-10 w-full cursor-pointer rounded-xl border-b-[3px] border-[#071228] bg-[#0B1B3A] px-3 py-2 text-sm font-bold text-white transition-all hover:bg-[#162C59] active:translate-y-[1px]"
                    >
                      − Preferiría delegar esta
                    </button>
                  )}

                  {phase === "done" && !isBest && !isWorst && (
                    <p className="py-2 text-center text-xs font-semibold text-[#475569]">
                      Punto medio (neutral)
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {liveConfirmationText && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="rounded-xl border border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-3 text-sm text-[#0F172A]"
          >
            {liveConfirmationText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
