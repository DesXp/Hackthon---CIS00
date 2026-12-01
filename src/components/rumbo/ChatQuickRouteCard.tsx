"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Compass,
  MapPin,
  SlidersHorizontal,
  Wallet,
} from "lucide-react";
import type { OrientarInput } from "@/lib/schemas";
import { sanitizePii } from "@/lib/security";
import {
  detectExplicitBudget,
  detectExplicitCity,
  interestIdToLabel,
  PERU_CITIES_KNOWN,
  skillIdToLabel,
  type StudentMemory,
} from "@/lib/student-memory";

interface ChatQuickRouteCardProps {
  userMessages: string[];
  memory?: StudentMemory;
  disabled?: boolean;
  onUpdateContext?: (patch: { ciudad?: string; presupuestoMensual?: number }) => void;
  onGenerateRoutes: (payload: OrientarInput) => void;
}

const QUICK_BUDGET_PRESETS = [
  { value: 0, label: "S/ 0 Pública" },
  { value: 400, label: "S/ 400" },
  { value: 800, label: "S/ 800" },
  { value: 1500, label: "S/ 1,500+" },
] as const;

function detectPreference(text: string, memory?: StudentMemory): string {
  const norm = text.toLowerCase();
  if (
    memory?.preferenciaModalidad === "tecnica" ||
    /(t[eé]cnic|3\s*a[ñn]os|corta|r[aá]pid|instituto)/i.test(norm)
  ) {
    return "carrera corta técnica (3 años)";
  }
  if (
    memory?.preferenciaModalidad === "universitaria" ||
    /(universidad|5\s*a[ñn]os|carrera larga|licenciatura)/i.test(norm)
  ) {
    return "carrera universitaria";
  }
  if (memory?.preferenciaModalidad === "publica") {
    return "opción pública (S/ 0) o con beca";
  }
  return "comparar opciones técnicas y universitarias";
}

function inferRiasecSjt(text: string): {
  sjt1?: { best: "R" | "C" | "S"; worst: "R" | "C" | "S" };
  sjt2?: { best: "I" | "A" | "E"; worst: "I" | "A" | "E" };
} {
  const norm = text.toLowerCase();
  const scores1: Record<"R" | "C" | "S", number> = { R: 0, C: 0, S: 0 };
  const scores2: Record<"I" | "A" | "E", number> = { I: 0, A: 0, E: 0 };

  if (/(program|c[oó]dig|software|comput|mec[aá]nic|electr|m[aá]quin|redes|obra|robot|taller|hardware)/i.test(norm)) {
    scores1.R += 2;
    scores2.I += 1;
  }
  if (/(contab|finanz|n[uú]mer|excel|dato|orden|presupuesto|administr)/i.test(norm)) {
    scores1.C += 2;
  }
  if (/(salud|medic|enferm|psicolog|ense[ñn]|ayudar|personas|comunidad|ni[ñn]os)/i.test(norm)) {
    scores1.S += 2;
  }
  if (/(invest|cienc|laborat|biolog|qu[ií]m|f[ií]sic|an[aá]lis|matem[aá]t|ia\b|inteligencia)/i.test(norm)) {
    scores2.I += 2;
  }
  if (/(dise[ñn]|dibuj|arte|video|m[uú]sic|animac|creativ|arquitect|audiovis|juego|foto)/i.test(norm)) {
    scores2.A += 2;
  }
  if (/(negoc|empres|vend|market|lider|emprend|comerc|derech|gestion|abogad)/i.test(norm)) {
    scores2.E += 2;
  }

  const best1 = (Object.entries(scores1).sort((a, b) => b[1] - a[1])[0] ?? ["R", 0]) as [
    "R" | "C" | "S",
    number,
  ];
  const worst1 = (Object.entries(scores1).sort((a, b) => a[1] - b[1])[0] ?? ["C", 0]) as [
    "R" | "C" | "S",
    number,
  ];
  const best2 = (Object.entries(scores2).sort((a, b) => b[1] - a[1])[0] ?? ["I", 0]) as [
    "I" | "A" | "E",
    number,
  ];
  const worst2 = (Object.entries(scores2).sort((a, b) => a[1] - b[1])[0] ?? ["E", 0]) as [
    "I" | "A" | "E",
    number,
  ];

  return {
    sjt1: best1[1] > 0 && best1[0] !== worst1[0] ? { best: best1[0], worst: worst1[0] } : undefined,
    sjt2: best2[1] > 0 && best2[0] !== worst2[0] ? { best: best2[0], worst: worst2[0] } : undefined,
  };
}

function hasVocationalSignal(text: string): boolean {
  return /(gusta|quiero|interesa|estudiar|carrera|program|software|salud|medic|dise[ñn]|arte|negoc|admin|ingenier|t[eé]cnic|mec[aá]nic|psicolog|derech|contab|soles|s\/|presupuesto|beca|cusco|arequipa|trujillo|piura|puno|huancayo|chiclayo|lima)/i.test(
    text
  );
}

/**
 * Puente práctico Chat -> 3 Rutas: transforma únicamente lo que el estudiante
 * conversó o marcó en la web sin mostrar ciudad ni presupuesto inventados.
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

  const summary = useMemo(() => {
    const joined = sanitizePii(userMessages.slice(-4).join(". ")).sanitizedText.trim();
    const hasMemoryVocational = Boolean(
      memory &&
        (memory.interesesIds.length > 0 ||
          memory.fortalezasIds.length > 0 ||
          memory.ciudad ||
          memory.presupuestoMensual !== undefined)
    );
    if (joined.length < 8 && !hasMemoryVocational) return null;
    if (!hasVocationalSignal(joined) && !hasMemoryVocational && userMessages.length < 2) {
      return null;
    }

    const confirmedCiudad = memory?.ciudad ?? detectExplicitCity(joined);
    const confirmedBudget =
      memory?.presupuestoMensual ?? detectExplicitBudget(joined);
    const preferencia = detectPreference(joined, memory);
    const { sjt1, sjt2 } = inferRiasecSjt(joined);

    const memoryInterests = (memory?.interesesIds ?? []).map(interestIdToLabel);
    const memoryStrengths = (memory?.fortalezasIds ?? []).map(skillIdToLabel);
    const textTokens = joined
      .split(/[,.;?!]+/)
      .map((item) => item.trim())
      .filter((item) => item.length >= 4);
    const interesesLibres = Array.from(
      new Set([...memoryInterests, ...textTokens])
    ).slice(0, 8);

    const payload: OrientarInput = {
      modo: "conversacional",
      turno1Triaje: memory?.triaje ?? "comparar",
      sjt1,
      sjt2,
      horizonte2Anios: joined.slice(0, 260),
      interesesLibres,
      fortalezasLibres: memoryStrengths,
      notas: {},
      contexto: {
        ciudad: confirmedCiudad ?? "Perú (por definir)",
        presupuestoMensual: confirmedBudget ?? 0,
        preferencia,
        preocupacion:
          memory?.presionFamiliar || /(pap[aá]|mam[aá]|familia|presi[oó]n)/i.test(joined)
            ? "presión familiar al elegir carrera"
            : /(dinero|caro|pagar|gratis|beca|presupuesto|s\/)/i.test(joined)
              ? "costos y presupuesto familiar"
              : "comparar caminos reales antes de decidir",
        presionFamiliar: Boolean(
          memory?.presionFamiliar || /(pap[aá]|mam[aá]|familia|presi[oó]n)/i.test(joined)
        ),
      },
    };

    return { confirmedCiudad, confirmedBudget, preferencia, payload };
  }, [memory, userMessages]);

  if (!summary) return null;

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
            {!summary.confirmedCiudad && summary.confirmedBudget === undefined && (
              <span className="text-[#475569]">
                Puedes ajustar tu ciudad o presupuesto antes de generar.
              </span>
            )}
          </div>
        </div>
      </div>

      {editingContext && onUpdateContext && (
        <div className="mt-2.5 space-y-2 rounded-xl border border-[#16A34A]/25 bg-white p-2.5">
          <div>
            <p className="text-xs font-bold text-[#0B1B3A]">
              Presupuesto mensual aproximado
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
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="chat-quick-city-select"
              className="block text-xs font-bold text-[#0B1B3A]"
            >
              Ciudad / región
            </label>
            <select
              id="chat-quick-city-select"
              value={summary.confirmedCiudad ?? ""}
              onChange={(e) => {
                if (e.target.value) {
                  onUpdateContext({ ciudad: e.target.value });
                }
              }}
              className="mt-1 w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
            >
              <option value="">Elegir ciudad…</option>
              {PERU_CITIES_KNOWN.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => onGenerateRoutes(summary.payload)}
        className="mt-2.5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-b-[3px] border-[#B83B0B] bg-[#F25C1F] px-3 py-2 text-xs font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-[#D94A12] active:translate-y-[1px] disabled:opacity-50"
      >
        <span>Armar mis 3 rutas con lo conversado</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
