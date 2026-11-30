"use client";

import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import type { MineduCourse, MineduGrade, ValorOcupacional } from "@/lib/schemas";
import {
  CIUDADES_PERU,
  EFT_INSPIRACION_CHIPS,
  MINEDU_COURSES,
  PREFERENCIAS_CHIPS,
  PREOCUPACIONES_CHIPS,
  VALORES_OCUPACIONALES_OPCIONES,
} from "@/lib/sjt-content";

const CLIENT_PII_HINT_REGEX =
  /(@[a-z0-9._-]{2,}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\b\d{8,9}\b|\b(me llamo|mi nombre es)\s+[a-zA-ZáéíóúñÁÉÍÓÚÑ]+)/i;

const GRADE_PILLS: { valor: MineduGrade; label: string }[] = [
  { valor: "AD", label: "AD" },
  { valor: "A", label: "A" },
  { valor: "B", label: "B" },
  { valor: "C", label: "C" },
];

const BUDGET_PRESETS = [
  { value: 0, label: "S/ 0", sub: "Pública / Beca" },
  { value: 600, label: "S/ 600", sub: "Instituto accesible" },
  { value: 1200, label: "S/ 1,200", sub: "Escala intermedia" },
  { value: 2000, label: "S/ 2,000+", sub: "Privada amplia" },
] as const;

interface Step5Props {
  horizonte2Anios: string;
  onChangeHorizonte: (v: string) => void;
  valorOcupacional: ValorOcupacional | undefined;
  onChangeValorOcupacional: (v: ValorOcupacional) => void;
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  onChangeNota: (course: MineduCourse, grade: MineduGrade) => void;
}

export function GuidedStep5({
  horizonte2Anios,
  onChangeHorizonte,
  valorOcupacional,
  onChangeValorOcupacional,
  notas,
  onChangeNota,
}: Step5Props) {
  const possiblePii = CLIENT_PII_HINT_REGEX.test(horizonte2Anios);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          Paso 5 · Tu horizonte a 2 años
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
          Imagina una mañana concreta dentro de 2 años
        </h2>
        <p className="mt-1.5 text-base text-[#475569]">
          Elige qué problema te gustaría resolver y toca tu nivel en cada curso.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {EFT_INSPIRACION_CHIPS.map((chip) => {
          const active = horizonte2Anios === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => onChangeHorizonte(chip)}
              className={`min-h-10 cursor-pointer rounded-xl border-2 px-3.5 py-2 text-left text-sm font-bold transition-all ${
                active
                  ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                  : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B1B3A]"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      <div>
        <label
          htmlFor="horizonte-input"
          className="block text-sm font-bold text-[#0F172A]"
        >
          O escribe tu propia idea (opcional)
        </label>
        <textarea
          id="horizonte-input"
          rows={2}
          maxLength={300}
          value={horizonte2Anios}
          onChange={(e) => onChangeHorizonte(e.target.value)}
          placeholder="Ej. Diseñar apps, trabajar en laboratorio, crear un negocio..."
          className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#0B1B3A]/15"
        />
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Sin registro · No escribas tu nombre, DNI ni colegio
          </span>
          <span className="tabular-nums text-[#475569]">
            {horizonte2Anios.length}/300
          </span>
        </div>

        {possiblePii && (
          <div
            role="status"
            className="mt-2 flex items-start gap-2 rounded-xl border border-[#F25C1F]/35 bg-[#FFF4EE] px-3.5 py-2.5 text-sm text-[#B83B0B]"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Detectamos un posible dato personal. Puedes borrarlo; igual lo ocultaremos automáticamente.
            </span>
          </div>
        )}
      </div>

      {/* Valor ocupacional prioritario (Dawis & Lofquist, opcional) */}
      <div>
        <p className="mb-2 text-sm font-extrabold text-[#0B1B3A]">
          ¿Qué valoras más en tu futuro trabajo? (Opcional)
        </p>
        <div
          role="radiogroup"
          aria-label="Valor ocupacional prioritario"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
        >
          {VALORES_OCUPACIONALES_OPCIONES.map((op) => {
            const active = valorOcupacional === op.id;
            return (
              <button
                key={op.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeValorOcupacional(op.id)}
                className={`cursor-pointer rounded-xl border-2 px-3.5 py-2.5 text-left transition-all ${
                  active
                    ? "border-[#0B1B3A] bg-[#EEF2F8]/80"
                    : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                }`}
              >
                <p className="text-sm font-extrabold text-[#0B1B3A]">{op.titulo}</p>
                <p className="mt-0.5 text-xs text-[#475569]">{op.subtitulo}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notas MINEDU en botones táctiles AD / A / B / C (cero selects aburridos) */}
      <div>
        <p className="mb-2.5 text-sm font-extrabold text-[#0B1B3A]">
          Toca tu nivel en cada curso del colegio (MINEDU)
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {MINEDU_COURSES.map((course) => {
            const current = notas[course] ?? "B";
            return (
              <div
                key={course}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5"
              >
                <span className="text-sm font-bold text-[#0F172A]">{course}</span>
                <div
                  role="group"
                  aria-label={`Nota en ${course}`}
                  className="flex shrink-0 items-center gap-1"
                >
                  {GRADE_PILLS.map((g) => {
                    const active = current === g.valor;
                    return (
                      <button
                        key={g.valor}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeNota(course, g.valor)}
                        className={`h-9 min-w-9 cursor-pointer rounded-lg px-2 text-xs font-extrabold transition-all ${
                          active
                            ? g.valor === "AD" || g.valor === "A"
                              ? "bg-[#16A34A] text-white shadow-xs"
                              : "bg-[#0B1B3A] text-white shadow-xs"
                            : "border border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0B1B3A]"
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface Step6Props {
  ciudad: string;
  onChangeCiudad: (v: string) => void;
  presupuestoMensual: number;
  onChangePresupuesto: (v: number) => void;
  preferencia: string;
  onChangePreferencia: (v: string) => void;
  preocupacion: string;
  onChangePreocupacion: (v: string) => void;
  presionFamiliar: boolean;
  onChangePresionFamiliar: (v: boolean) => void;
}

export function GuidedStep6({
  ciudad,
  onChangeCiudad,
  presupuestoMensual,
  onChangePresupuesto,
  preferencia,
  onChangePreferencia,
  preocupacion,
  onChangePreocupacion,
  presionFamiliar,
  onChangePresionFamiliar,
}: Step6Props) {
  const isOutsideLima = ciudad !== "Lima";

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-block rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
          Último paso · Tu realidad en Perú
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
          Ajustemos las 3 rutas a tu ciudad y presupuesto
        </h2>
      </div>

      {/* Presets táctiles de presupuesto en soles */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-extrabold text-[#0B1B3A]">
            Presupuesto mensual aproximado
          </span>
          <span className="rounded-full bg-[#F0FDF4] px-3 py-0.5 text-sm font-extrabold tabular-nums text-[#15803D]">
            S/ {presupuestoMensual.toLocaleString("es-PE")}/mes
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {BUDGET_PRESETS.map((preset) => {
            const active = presupuestoMensual === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChangePresupuesto(preset.value)}
                className={`cursor-pointer rounded-2xl border-2 p-3 text-left transition-all ${
                  active
                    ? "border-[#16A34A] bg-[#F0FDF4] shadow-xs"
                    : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                }`}
              >
                <p className="text-base font-extrabold tabular-nums text-[#0B1B3A]">
                  {preset.label}
                </p>
                <p className="text-xs font-semibold text-[#475569]">{preset.sub}</p>
              </button>
            );
          })}
        </div>

        <input
          id="presupuesto-range"
          aria-label="Ajustar presupuesto mensual en soles"
          type="range"
          min={0}
          max={2500}
          step={100}
          value={presupuestoMensual}
          onChange={(e) => onChangePresupuesto(Number(e.target.value))}
          className="mt-3 w-full accent-[#16A34A]"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="ciudad-select"
            className="block text-sm font-bold text-[#0F172A]"
          >
            Tu ciudad o región
          </label>
          <select
            id="ciudad-select"
            value={ciudad}
            onChange={(e) => onChangeCiudad(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
          >
            {CIUDADES_PERU.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="preocupacion-select"
            className="block text-sm font-bold text-[#0F172A]"
          >
            Tu mayor duda al elegir
          </label>
          <select
            id="preocupacion-select"
            value={preocupacion}
            onChange={(e) => onChangePreocupacion(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
          >
            {PREOCUPACIONES_CHIPS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isOutsideLima && (
        <div className="rounded-xl border border-[#F25C1F]/30 bg-[#FFF4EE] px-4 py-2.5 text-sm text-[#B83B0B]">
          <strong>{ciudad}:</strong> incluiremos referencia de mudanza (~S/ 1,260/mes) y opciones locales en tu Modo Familia.
        </div>
      )}

      <div>
        <p className="mb-2 text-sm font-bold text-[#0F172A]">
          ¿Qué prioridad pesa más hoy?
        </p>
        <div className="flex flex-wrap gap-2">
          {PREFERENCIAS_CHIPS.map((chip) => {
            const active = preferencia === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => onChangePreferencia(chip)}
                className={`min-h-10 cursor-pointer rounded-xl border-2 px-3.5 py-2 text-sm font-bold transition-all ${
                  active
                    ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                    : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B1B3A]"
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      <label
        htmlFor="presion-familiar-check"
        className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
      >
        <input
          id="presion-familiar-check"
          type="checkbox"
          checked={presionFamiliar}
          onChange={(e) => onChangePresionFamiliar(e.target.checked)}
          className="mt-0.5 h-5 w-5 rounded accent-[#0B1B3A]"
        />
        <span className="text-sm font-medium leading-snug text-[#0F172A]">
          En casa esperan una carrera específica y quiero preparar una guía clara para conversarlo juntos (<strong>Modo Familia</strong>).
        </span>
      </label>
    </div>
  );
}
