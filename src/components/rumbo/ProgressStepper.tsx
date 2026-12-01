"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Award, Check, Compass, Home } from "lucide-react";
import { cn } from "@/lib/utils";
import { MilestoneCelebration } from "@/components/rumbo/MilestoneCelebration";

export interface StepperItem {
  id: string;
  label: string;
}

interface ProgressStepperProps {
  steps: readonly StepperItem[];
  completedIds: string[];
  triedChallengesCount?: number;
  onToggleStep: (id: string) => void;
}

export function ProgressStepper({
  steps,
  completedIds,
  triedChallengesCount = 0,
  onToggleStep,
}: ProgressStepperProps) {
  const reduceMotion = useReducedMotion();
  const total = steps.length || 1;
  const completedCount = completedIds.length;
  const pct = Math.min(100, Math.round((completedCount / total) * 100));
  const allDone = completedCount >= total;

  const badges = [
    {
      id: "brujula",
      label: "Brújula activa",
      unlocked: completedIds.includes("rutas"),
      Icon: Compass,
    },
    {
      id: "reto",
      label: triedChallengesCount > 0 ? `Caso real (${triedChallengesCount})` : "Caso real",
      unlocked: triedChallengesCount > 0 || completedIds.includes("detalle"),
      Icon: Award,
    },
    {
      id: "casa",
      label: "Listo para casa",
      unlocked: completedIds.includes("familia") && completedIds.includes("compartir"),
      Icon: Home,
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-6">
      <MilestoneCelebration active={allDone} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-[#0F172A]">
            Tu plan esta semana
          </h3>
          <p className="text-xs text-[#475569]">
            Marca cada paso conforme exploras tus 3 caminos sin apuros.
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-xs font-extrabold tabular-nums transition-colors",
            allDone
              ? "bg-[#16A34A] text-white"
              : "bg-[#F0FDF4] text-[#15803D] ring-1 ring-[#16A34A]/25"
          )}
        >
          {completedCount} de {steps.length} completados ({pct}%)
        </span>
      </div>

      {/* Barra de progreso elástica */}
      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
        <motion.div
          initial={reduceMotion ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
          className="h-full rounded-full bg-[#16A34A]"
        />
      </div>

      {/* 3 insignias de preparación real */}
      <div className="mt-3.5 flex flex-wrap gap-2">
        {badges.map(({ id, label, unlocked, Icon }) => (
          <span
            key={id}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold transition-colors",
              unlocked
                ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#15803D]"
                : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]"
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </span>
        ))}
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const done = completedIds.includes(step.id);
          return (
            <li key={step.id}>
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                onClick={() => onToggleStep(step.id)}
                aria-pressed={done}
                className={cn(
                  "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-b-[3px] px-3.5 py-2.5 text-left text-sm font-semibold transition-colors",
                  done
                    ? "border-[#16A34A]/50 border-b-[#15803D] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#E2E8F0] border-b-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]/40 hover:bg-[#EEF2F8]"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold tabular-nums transition-colors",
                    done
                      ? "bg-[#16A34A] text-white"
                      : "bg-[#E2E8F0] text-[#0B1B3A]"
                  )}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
                </span>
                <span className="leading-snug">{step.label}</span>
              </motion.button>
            </li>
          );
        })}
      </ol>

      {allDone && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-center gap-2.5 rounded-xl border border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-3 text-sm font-bold text-[#15803D]"
        >
          <img
            src="/images/noto/clap.webp"
            alt=""
            aria-hidden="true"
            className="h-6 w-6 shrink-0 object-contain"
          />
          <span>
            ¡Plan semanal completo! Ya tienes información concreta y costos claros para decidir a tu ritmo.
          </span>
        </motion.div>
      )}
    </div>
  );
}
