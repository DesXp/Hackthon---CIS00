"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Compass,
  MapPin,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import type { EvidenceInterestId } from "@/lib/evidence-explorer";
import { OrientarInputSchema, type OrientarInput } from "@/lib/schemas";
import {
  buildChatQuickRouteSummary,
  formatMissingFieldsGuide,
  QUICK_INTEREST_OPTIONS,
} from "@/lib/chat-quick-route";
import { PERU_CITIES_KNOWN, type StudentMemory } from "@/lib/student-memory";

interface ChatQuickRouteCardProps {
  userMessages: string[];
  memory?: StudentMemory;
  disabled?: boolean;
  onUpdateContext?: (patch: {
    ciudad?: string;
    presupuestoMensual?: number;
    interesesIds?: EvidenceInterestId[];
  }) => void;
  onGenerateRoutes: (payload: OrientarInput) => void;
}

const QUICK_BUDGET_PRESETS = [
  { value: 0, label: "S/ 0 Pública" },
  { value: 400, label: "S/ 400" },
  { value: 800, label: "S/ 800" },
  { value: 1500, label: "S/ 1,500+" },
] as const;

/**
 * Puente práctico Chat -> 3 Rutas: valida datos mínimos antes de generar y guía
 * en 1-2 clics sin sobrecargar cuando falta tema de interés, presupuesto o ciudad.
 */
export function ChatQuickRouteCard({
  userMessages,
  memory,
  disabled = false,
  onUpdateContext,
  onGenerateRoutes,
}: ChatQuickRouteCardProps) {
  const reduceMotion = useReducedMotion();
  const [editingContext, setEditingContext] = useState(false);
  const [guideTriggered, setGuideTriggered] = useState(false);

  const summary = useMemo(
    () => buildChatQuickRouteSummary(userMessages, memory),
    [memory, userMessages]
  );

  if (!summary) return null;

  const missing = summary.missingFields;
  const hasMissing = missing.length > 0;
  const needsInterest = missing.includes("interes");
  const needsBudget = missing.includes("presupuesto");
  const needsCity = missing.includes("ciudad");

  function handleGenerateClick() {
    if (!summary) return;
    if (summary.missingFields.length > 0 && onUpdateContext) {
      setGuideTriggered(true);
      setEditingContext(true);
      return;
    }

    const validated = OrientarInputSchema.safeParse(summary.payload);
    if (!validated.success) {
      setGuideTriggered(true);
      setEditingContext(true);
      return;
    }

    setGuideTriggered(false);
    setEditingContext(false);
    onGenerateRoutes(validated.data);
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
      className="rounded-2xl border border-[#16A34A]/35 bg-[#F0FDF4] p-3"
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#16A34A] text-white">
          <Compass className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-extrabold text-[#0B1B3A]">
              Puedo cruzar lo que me contaste con las 40 carreras
            </p>
            {onUpdateContext && (
              <button
                type="button"
                aria-expanded={editingContext}
                onClick={() => setEditingContext((prev) => !prev)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-[#16A34A]/35 bg-white px-2 py-0.5 text-xs font-bold text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>{editingContext ? "Listo" : "Ajustar"}</span>
              </button>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#15803D]">
            {summary.confirmedCiudad && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                {summary.confirmedCiudad}
              </span>
            )}
            {summary.confirmedBudget !== undefined && (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Wallet className="h-3 w-3" aria-hidden="true" />
                {summary.confirmedBudget === 0
                  ? "Pública S/ 0"
                  : `Hasta S/ ${summary.confirmedBudget}/mes`}
              </span>
            )}
            {hasMissing && !guideTriggered && (
              <span className="text-[#475569]">
                {!summary.confirmedCiudad && summary.confirmedBudget === undefined
                  ? "Te pediré confirmar ciudad y presupuesto al generar."
                  : !summary.confirmedCiudad
                    ? "Falta elegir tu ciudad."
                    : summary.confirmedBudget === undefined
                      ? "Falta elegir presupuesto."
                      : "Falta 1 tema de interés."}
              </span>
            )}
          </div>
        </div>
      </div>

      {guideTriggered && hasMissing && (
        <div
          role="status"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#D97706]/35 bg-[#FFFBEB] px-2.5 py-2 text-xs font-semibold text-[#92400E]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
          <span>{formatMissingFieldsGuide(missing)}</span>
        </div>
      )}

      {guideTriggered && !hasMissing && (
        <div
          role="status"
          className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-[#16A34A]/35 bg-[#DCFCE7] px-2.5 py-1.5 text-xs font-bold text-[#15803D]"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>¡Listo! Ya tengo lo necesario para armar tus 3 rutas.</span>
        </div>
      )}

      {editingContext && onUpdateContext && (
        <div className="mt-2.5 space-y-2.5 rounded-xl border border-[#16A34A]/25 bg-white p-2.5">
          {(needsInterest || (!guideTriggered && (memory?.interesesIds.length ?? 0) === 0)) && (
            <div>
              <p className="text-xs font-bold text-[#0B1B3A]">
                1 tema que te llame la atención{" "}
                {needsInterest && guideTriggered && (
                  <span className="text-[#B83B0B]">· necesario</span>
                )}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {QUICK_INTEREST_OPTIONS.map((opt) => {
                  const active = memory?.interesesIds.includes(opt.id) ?? false;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateContext({ interesesIds: [opt.id] })}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                        active
                          ? "border-[#16A34A] bg-[#16A34A] text-white"
                          : needsInterest && guideTriggered
                            ? "border-[#D97706]/60 bg-[#FFFBEB] text-[#0F172A] hover:border-[#0B1B3A]"
                            : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(!guideTriggered || !hasMissing || needsBudget) && (
            <div>
              <p className="text-xs font-bold text-[#0B1B3A]">
                Presupuesto mensual aproximado{" "}
                {needsBudget && guideTriggered && (
                  <span className="text-[#B83B0B]">· necesario</span>
                )}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {QUICK_BUDGET_PRESETS.map((preset) => {
                  const active = summary.confirmedBudget === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateContext({ presupuestoMensual: preset.value })
                      }
                      className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                        active
                          ? "border-[#16A34A] bg-[#16A34A] text-white"
                          : needsBudget && guideTriggered
                            ? "border-[#D97706]/60 bg-[#FFFBEB] text-[#0F172A] hover:border-[#0B1B3A]"
                            : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {(!guideTriggered || !hasMissing || needsCity) && (
            <div>
              <label
                htmlFor="chat-quick-city-select"
                className="block text-xs font-bold text-[#0B1B3A]"
              >
                Ciudad / región{" "}
                {needsCity && guideTriggered && (
                  <span className="text-[#B83B0B]">· necesario</span>
                )}
              </label>
              <select
                id="chat-quick-city-select"
                value={summary.confirmedCiudad ?? ""}
                onChange={(e) => {
                  if (e.target.value) {
                    onUpdateContext({ ciudad: e.target.value });
                  }
                }}
                className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none ${
                  needsCity && guideTriggered
                    ? "border-[#D97706] bg-[#FFFBEB]"
                    : "border-[#CBD5E1] bg-[#F8FAFC]"
                }`}
              >
                <option value="">Elegir ciudad…</option>
                {PERU_CITIES_KNOWN.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={handleGenerateClick}
        className="mt-2.5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-b-[3px] border-[#B83B0B] bg-[#F25C1F] px-3 py-2 text-xs font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-[#D94A12] active:translate-y-[1px] disabled:opacity-50"
      >
        <span>
          {guideTriggered && !hasMissing
            ? "Armar mis 3 rutas ahora"
            : "Armar mis 3 rutas con lo conversado"}
        </span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
