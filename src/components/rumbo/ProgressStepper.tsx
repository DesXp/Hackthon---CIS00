"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepperItem {
  id: string;
  label: string;
}

interface ProgressStepperProps {
  steps: readonly StepperItem[];
  completedIds: string[];
  onToggleStep: (id: string) => void;
}

export function ProgressStepper({
  steps,
  completedIds,
  onToggleStep,
}: ProgressStepperProps) {
  return (
    <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-extrabold text-[#0F172A]">
          Tu plan esta semana
        </h3>
        <span className="text-sm font-bold tabular-nums text-[#15803D]">
          {completedIds.length} de {steps.length} completados
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => {
          const done = completedIds.includes(step.id);
          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onToggleStep(step.id)}
                aria-pressed={done}
                className={cn(
                  "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-all",
                  done
                    ? "bg-[#F0FDF4] text-[#15803D]"
                    : "bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EEF2F8]"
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
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
