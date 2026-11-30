"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Pause, Wind } from "lucide-react";
import { ScienceInsightNote } from "@/components/rumbo/ScienceInsightNote";

export type CompanionMood = "curious" | "calm" | "encouraging" | "celebrating";

interface RumboMascotSvgProps {
  mood: CompanionMood;
  breathing?: boolean;
  size?: "sm" | "md";
}

function RumboMascotSvg({
  mood,
  breathing = false,
  size = "md",
}: RumboMascotSvgProps) {
  const dim = size === "sm" ? "h-12 w-12" : "h-16 w-16";
  const ringColor =
    mood === "calm"
      ? "#16A34A"
      : mood === "celebrating"
        ? "#F25C1F"
        : "#0B1B3A";

  return (
    <motion.div
      animate={
        breathing
          ? { scale: [1, 1.12, 1.12, 1] }
          : { y: [0, -3, 0] }
      }
      transition={
        breathing
          ? { duration: 12, repeat: Infinity, times: [0, 0.33, 0.5, 1], ease: "easeInOut" }
          : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
      }
      className={`relative flex shrink-0 items-center justify-center ${dim}`}
      aria-hidden="true"
    >
      {mood === "calm" && (
        <motion.span
          animate={{
            scale: breathing ? [1, 1.38, 1.38, 1] : [1, 1.16, 1],
            opacity: breathing ? [0.22, 0.45, 0.45, 0.22] : [0.18, 0.32, 0.18],
          }}
          transition={
            breathing
              ? { duration: 12, repeat: Infinity, times: [0, 0.33, 0.5, 1], ease: "easeInOut" }
              : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute inset-0 rounded-full bg-[#16A34A]"
        />
      )}

      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 h-full w-full drop-shadow-xs"
      >
        <circle cx="32" cy="32" r="29" fill="#0B1B3A" stroke={ringColor} strokeWidth="3" />
        <circle cx="32" cy="33" r="21" fill="#FFFFFF" />
        <path d="M32 4L37 13H27L32 4Z" fill="#F25C1F" />
        {mood === "calm" ? (
          <>
            <path
              d="M22 31C23.5 29 26.5 29 28 31"
              stroke="#0B1B3A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M36 31C37.5 29 40.5 29 42 31"
              stroke="#0B1B3A"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <motion.ellipse
              cx="25"
              cy="30"
              rx="2.6"
              ry="3.2"
              fill="#0B1B3A"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
            />
            <motion.ellipse
              cx="39"
              cy="30"
              rx="2.6"
              ry="3.2"
              fill="#0B1B3A"
              animate={{ scaleY: [1, 1, 0.15, 1] }}
              transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.92, 0.96, 1] }}
            />
          </>
        )}
        <circle cx="19.5" cy="35" r="2.6" fill="#F25C1F" fillOpacity="0.28" />
        <circle cx="44.5" cy="35" r="2.6" fill="#F25C1F" fillOpacity="0.28" />
        {mood === "celebrating" ? (
          <path
            d="M25 37C27 41.5 37 41.5 39 37"
            stroke="#16A34A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M27 38C29.5 40.5 34.5 40.5 37 38"
            stroke="#0B1B3A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  );
}

// Protocolo de exhalación prolongada 4-2-6 (12 s): activa respuesta parasimpática
const BREATH_PHASES = [
  { label: "Inhala suave por la nariz (4 s)", durationMs: 4000, emoji: "/images/noto/relieved.webp", alt: "Respiración tranquila" },
  { label: "Sostén un instante (2 s)", durationMs: 2000, emoji: "/images/noto/relieved.webp", alt: "Pausa breve" },
  { label: "Exhala largo y despacio (6 s)", durationMs: 6000, emoji: "/images/noto/exhale.webp", alt: "Exhalación prolongada" },
] as const;

interface CalmModeInteractiveCardProps {
  compact?: boolean;
  message?: string;
  mood?: CompanionMood;
}

export function RumboGuideCompanion({
  compact = false,
  message,
  mood = "calm",
}: CalmModeInteractiveCardProps) {
  const [breathing, setBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [cyclesDone, setCyclesDone] = useState(0);

  useEffect(() => {
    if (!breathing) {
      setPhaseIdx(0);
      return;
    }
    const timer = setTimeout(() => {
      setPhaseIdx((prev) => {
        const next = (prev + 1) % BREATH_PHASES.length;
        if (next === 0) setCyclesDone((c) => c + 1);
        return next;
      });
    }, BREATH_PHASES[phaseIdx].durationMs);
    return () => clearTimeout(timer);
  }, [breathing, phaseIdx]);

  if (compact) {
    return (
      <div className="mb-5 flex items-center gap-3.5">
        <RumboMascotSvg mood={mood} size="sm" />
        <div className="relative flex-1 rounded-2xl rounded-tl-sm border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-[#0F172A] shadow-xs">
          <span
            aria-hidden="true"
            className="absolute top-3 -left-2 h-3.5 w-3.5 rotate-45 border-b border-l border-[#E2E8F0] bg-[#F8FAFC]"
          />
          <p className="relative z-10 leading-snug">{message}</p>
        </div>
      </div>
    );
  }

  const activePhase = BREATH_PHASES[phaseIdx];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4 rounded-[20px] border-2 border-[#16A34A]/35 bg-gradient-to-br from-[#F0FDF4] via-white to-[#EEF2F8]/60 p-5 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex items-center gap-3 sm:flex-col sm:items-center">
          <RumboMascotSvg mood="calm" breathing={breathing} size="md" />
          <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-extrabold text-white">
            Modo Calma
          </span>
        </div>

        <div className="relative flex-1 rounded-2xl border border-[#16A34A]/25 bg-white p-4 shadow-xs">
          <span
            aria-hidden="true"
            className="absolute top-5 -left-2 hidden h-3.5 w-3.5 rotate-45 border-b border-l border-[#16A34A]/25 bg-white sm:block"
          />
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-base font-extrabold text-[#0B1B3A]">
                Respira tranquilo/a: no tienes que decidir tu vida hoy.
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#475569]">
                Casi 4 de cada 10 escolares en Perú (39%, OCDE) sienten la misma duda.
                Activamos <strong>Modo Calma</strong>: ocultamos el reloj, iremos sin apuro
                y al final tendrás 3 caminos reversibles con micro-retos gratuitos de 7 días.
              </p>
            </div>
            <img
              src={breathing ? activePhase.emoji : "/images/noto/relieved.webp"}
              alt={breathing ? activePhase.alt : "Expresión de calma y alivio"}
              className="h-12 w-12 shrink-0 object-contain"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#E2E8F0] pt-3.5">
            <button
              type="button"
              onClick={() => setBreathing((prev) => !prev)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border-b-[3px] px-4 py-2 text-sm font-bold transition-all active:translate-y-[1px] ${
                breathing
                  ? "border-[#071228] bg-[#0B1B3A] text-white"
                  : "border-[#15803D] bg-[#16A34A] text-white hover:bg-[#15803D]"
              }`}
            >
              {breathing ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>Detener pausa</span>
                </>
              ) : (
                <>
                  <Wind className="h-4 w-4" aria-hidden="true" />
                  <span>Hacer pausa de respiración 4–2–6 (12 s)</span>
                </>
              )}
            </button>

            {breathing && (
              <motion.span
                key={phaseIdx}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 rounded-full bg-[#F0FDF4] px-3.5 py-1.5 text-sm font-extrabold text-[#15803D]"
              >
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#16A34A]" />
                {activePhase.label}
              </motion.span>
            )}

            {!breathing && cyclesDone > 0 && (
              <span className="text-xs font-bold text-[#15803D]">
                ✓ ¡Bien hecho! Completaste {cyclesDone}{" "}
                {cyclesDone === 1 ? "ciclo" : "ciclos"} de calma.
              </span>
            )}
          </div>
        </div>
      </div>

      <ScienceInsightNote
        badge="Regulación Autonómica"
        question="¿Por qué una exhalación más larga (4–2–6) ayuda antes de elegir?"
        explanation="Cuando sientes presión por tu futuro, el cerebro entra en alerta y bloquea la reflexión creativa. Alargar la exhalación (6 s vs. 4 s de inhalación) activa el sistema nervioso parasimpático en menos de 15 segundos, despejando la mente para explorar opciones con claridad."
        source="Neuropsicología de regulación emocional pre-decisional · Emoji animado: Google Noto (CC BY 4.0)"
      />
    </motion.div>
  );
}
