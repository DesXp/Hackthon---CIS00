"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { RiasecKey } from "@/lib/schemas";
import { RIASEC_LABELS } from "@/lib/sjt-content";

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
  const reduceMotion = useReducedMotion();

  return (
    <div className="mb-6 space-y-2.5">
      <AnimatePresence mode="wait">
        <motion.div
          key={turnKey}
          initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.99 }}
          transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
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

      <AnimatePresence mode="wait">
        {discovery && (
          <motion.div
            key={`d-${discovery.text}`}
            initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className="ml-14 inline-flex items-center gap-2 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3.5 py-1 text-sm font-bold text-[#15803D] shadow-xs"
          >
            <img
              src={discovery.notoSrc}
              alt={discovery.notoAlt}
              className="h-5 w-5 shrink-0 object-contain"
            />
            <span>{discovery.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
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
  const reduceMotion = useReducedMotion();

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
        const isDone = target < step;
        const isCurrent = target === step;
        const canJumpBack = Boolean(onStepClick && target < step);

        if (canJumpBack) {
          return (
            <button
              key={target}
              type="button"
              onClick={() => onStepClick?.(target)}
              title={`Volver al paso ${target}`}
              aria-label={`Volver al paso ${target}`}
              className="relative h-3 flex-1 cursor-pointer overflow-hidden rounded-full bg-[#E2E8F0] transition-transform duration-150 hover:scale-y-125"
            >
              <span className="block h-full w-full rounded-full bg-[#16A34A] hover:bg-[#15803D]" />
            </button>
          );
        }

        return (
          <span
            key={target}
            className="relative h-3 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]"
          >
            {(isDone || isCurrent) && (
              <motion.span
                initial={reduceMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.28, ease: [0.19, 1, 0.22, 1] }}
                style={{ transformOrigin: "left center" }}
                className={`block h-full w-full rounded-full ${
                  isCurrent ? "bg-[#F25C1F]" : "bg-[#16A34A]"
                }`}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

const HEX_ORDER: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

/**
 * Brújula RIASEC viva: se anima conforme el estudiante elige cartas y muestra los ejes encendidos.
 */
export function LiveCompassMini({
  activePoles,
}: {
  activePoles: RiasecKey[];
}) {
  const reduceMotion = useReducedMotion();
  const cx = 20;
  const cy = 20;
  const maxR = 14.5;

  const basePoints = HEX_ORDER.map((_, idx) => {
    const angle = (Math.PI / 3) * idx - Math.PI / 2;
    return `${cx + maxR * Math.cos(angle)},${cy + maxR * Math.sin(angle)}`;
  }).join(" ");

  const vertexCoords = HEX_ORDER.map((pole, idx) => {
    const angle = (Math.PI / 3) * idx - Math.PI / 2;
    const active = activePoles.includes(pole);
    const r = active ? maxR : 5.5;
    return {
      pole,
      active,
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  });

  const activePoints = vertexCoords.map((v) => `${v.x},${v.y}`).join(" ");
  const activeLabels = activePoles
    .slice(0, 2)
    .map((p) => RIASEC_LABELS[p].nombre.split("/")[0].trim());

  return (
    <motion.span
      key={activePoles.join("-")}
      initial={reduceMotion ? false : { scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 24 }}
      title={
        activeLabels.length > 0
          ? `Brújula activa: ${activeLabels.join(" + ")}`
          : "Tu brújula vocacional se enciende con tus respuestas"
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-extrabold transition-colors ${
        activePoles.length > 0
          ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#15803D]"
          : "border-[#E2E8F0] bg-white text-[#0B1B3A]"
      }`}
    >
      <svg width="24" height="24" viewBox="0 0 40 40" aria-hidden="true">
        <polygon
          points={basePoints}
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <motion.polygon
          animate={{ points: activePoints }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 22 }
          }
          points={activePoints}
          fill="rgba(22, 163, 74, 0.25)"
          stroke="#16A34A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {vertexCoords.map((v) =>
          v.active ? (
            <circle
              key={v.pole}
              cx={v.x}
              cy={v.y}
              r="2.6"
              fill="#F25C1F"
            />
          ) : null
        )}
      </svg>
      <span className="hidden max-w-[140px] truncate sm:inline">
        {activeLabels.length > 0 ? activeLabels.join(" · ") : "Brújula"}
      </span>
    </motion.span>
  );
}
