"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
import type { RiasecKey } from "@/lib/schemas";

export interface AgentDiscovery {
  notoSrc: string;
  notoAlt: string;
  text: string;
}

interface AgentTurnBubbleProps {
  turnKey: string | number;
  message: React.ReactNode;
  discovery?: AgentDiscovery | null;
}

/**
 * Burbuja del guía conversacional: 1–2 líneas cortas por turno.
 * El guía conversa; el motor determinista es quien puntúa.
 */
export function AgentTurnBubble({ turnKey, message, discovery }: AgentTurnBubbleProps) {
  return (
    <div className="mb-6 space-y-2.5">
      <AnimatePresence mode="wait">
        <motion.div
          key={turnKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="flex items-start gap-3"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#EEF2F8] p-1.5 shadow-xs">
            <img
              src="/images/noto/target.webp"
              alt="Guía Rumbo"
              className="h-8 w-8 object-contain"
            />
          </span>
          <div className="rounded-2xl rounded-tl-sm bg-[#EEF2F8] px-4 py-3 text-base font-bold leading-snug text-[#0B1B3A] sm:text-lg">
            {message}
          </div>
        </motion.div>
      </AnimatePresence>

      {discovery && (
        <motion.div
          key={`d-${discovery.text}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="ml-14 inline-flex items-center gap-2 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-sm font-bold text-[#15803D]"
        >
          <img
            src={discovery.notoSrc}
            alt={discovery.notoAlt}
            className="h-5 w-5 shrink-0 object-contain"
          />
          <span>{discovery.text}</span>
        </motion.div>
      )}
    </div>
  );
}

export function TurnDots({
  step,
  total = 6,
  onStepClick,
}: {
  step: number;
  total?: number;
  onStepClick?: (targetStep: number) => void;
}) {
  return (
    <div
      className="flex flex-1 items-center gap-2"
      role="progressbar"
      aria-valuenow={step}
      aria-valuemin={1}
      aria-valuemax={total}
      aria-label={`Paso ${step} de ${total}`}
    >
      {Array.from({ length: total }, (_, i) => {
        const target = i + 1;
        const canJumpBack = Boolean(onStepClick && target < step);
        if (canJumpBack) {
          return (
            <button
              key={target}
              type="button"
              onClick={() => onStepClick?.(target)}
              title={`Volver al paso ${target}`}
              aria-label={`Volver al paso ${target}`}
              className="h-3 flex-1 cursor-pointer rounded-full bg-[#16A34A] transition-all duration-150 hover:scale-y-125 hover:bg-[#15803D]"
            />
          );
        }
        return (
          <span
            key={target}
            className={`h-3 flex-1 rounded-full transition-colors duration-200 ${
              target <= step ? "bg-[#16A34A]" : "bg-[#E2E8F0]"
            }`}
          />
        );
      })}
    </div>
  );
}

const HEX_ORDER: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

/**
 * Brújula RIASEC viva: se va llenando conforme el estudiante elige cartas.
 */
export function LiveCompassMini({
  activePoles,
}: {
  activePoles: RiasecKey[];
}) {
  const cx = 20;
  const cy = 20;
  const maxR = 15;

  const basePoints = HEX_ORDER.map((_, idx) => {
    const angle = (Math.PI / 3) * idx - Math.PI / 2;
    return `${cx + maxR * Math.cos(angle)},${cy + maxR * Math.sin(angle)}`;
  }).join(" ");

  const activePoints = HEX_ORDER.map((pole, idx) => {
    const angle = (Math.PI / 3) * idx - Math.PI / 2;
    const r = activePoles.includes(pole) ? maxR : 5.5;
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(" ");

  return (
    <span
      title="Tu brújula vocacional se actualiza con tus respuestas"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-extrabold text-[#0B1B3A]"
    >
      <svg width="24" height="24" viewBox="0 0 40 40" aria-hidden="true">
        <polygon
          points={basePoints}
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <polygon
          points={activePoints}
          fill="rgba(22, 163, 74, 0.25)"
          stroke="#16A34A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="hidden sm:inline">Brújula</span>
    </span>
  );
}
