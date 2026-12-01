"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import type { MineduCourse, MineduGrade, ValorOcupacional } from "@/lib/schemas";
import {
  CIUDADES_PERU,
  EFT_INSPIRACION_CHIPS,
  MINEDU_COURSES,
  PREFERENCIAS_CHIPS,
  PREOCUPACIONES_CHIPS,
  SETPOINT_INTERESTS,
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
  interesesSeleccionados: string[];
  onToggleInteres: (interes: string) => void;
  horizonte2Anios: string;
  onChangeHorizonte: (v: string) => void;
  valorOcupacional: ValorOcupacional | undefined;
  onChangeValorOcupacional: (v: ValorOcupacional) => void;
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  onChangeNota: (course: MineduCourse, grade: MineduGrade) => void;
}

export function GuidedStep5({
  interesesSeleccionados,
  onToggleInteres,
  horizonte2Anios,
  onChangeHorizonte,
  valorOcupacional,
  onChangeValorOcupacional,
  notas,
  onChangeNota,
}: Step5Props) {
  const possiblePii = CLIENT_PII_HINT_REGEX.test(horizonte2Anios);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Columna izquierda: Intereses temáticos + Horizonte cercano (EFT 2 años) + Valor ocupacional */}
      <div className="space-y-4 lg:col-span-7">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                ¿Qué mundos o temas te despiertan más interés? (Elige hasta 3)
              </p>
              <p className="mt-0.5 text-xs text-[#475569]">
                Cruza estas áreas con tus fortalezas para encontrar rutas reales en Perú.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#0B1B3A]">
              {interesesSeleccionados.length}/3
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SETPOINT_INTERESTS.map((item) => {
              const active = interesesSeleccionados.includes(item.etiqueta);
              const limitReached = !active && interesesSeleccionados.length >= 3;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  disabled={limitReached}
                  onClick={() => onToggleInteres(item.etiqueta)}
                  className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl border-2 p-2.5 text-left transition-all ${
                    active
                      ? "border-[#16A34A] bg-[#F0FDF4]"
                      : limitReached
                        ? "cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] opacity-60"
                        : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-extrabold sm:text-sm ${
                        active ? "text-[#15803D]" : "text-[#0B1B3A]"
                      }`}
                    >
                      {item.etiqueta}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-[#475569]">
                      {item.ejemplo}
                    </p>
                  </div>
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      active
                        ? "border-[#16A34A] bg-[#16A34A] text-white"
                        : "border-[#CBD5E1] bg-white"
                    }`}
                  >
                    {active && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            Imagina un martes dentro de 2 años: ¿qué te gustaría estar haciendo?
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {EFT_INSPIRACION_CHIPS.map((chip) => {
              const active = horizonte2Anios === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChangeHorizonte(chip)}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-left text-xs font-bold leading-snug transition-all sm:text-sm ${
                    active
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-xs"
                      : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B1B3A] hover:bg-[#EEF2F8]/50"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="horizonte-input"
            className="sr-only"
          >
            O escribe tu propia idea (opcional)
          </label>
          <textarea
            id="horizonte-input"
            rows={2}
            maxLength={300}
            value={horizonte2Anios}
            onChange={(e) => onChangeHorizonte(e.target.value)}
            placeholder="O escribe con tus palabras (ej. diseñar apps, trabajar en laboratorio, crear un negocio...)"
            className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#475569] focus:border-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#0B1B3A]/15"
          />
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Sin registro · No escribas tu nombre, DNI ni colegio
            </span>
            <span className="tabular-nums text-[#475569]">
              {horizonte2Anios.length}/300
            </span>
          </div>

          {possiblePii && (
            <div
              role="status"
              className="mt-1.5 flex items-start gap-2 rounded-xl border border-[#F25C1F]/35 bg-[#FFF4EE] px-3 py-2 text-xs text-[#B83B0B]"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Detectamos un posible dato personal. Puedes borrarlo; igual lo ocultaremos automáticamente.
              </span>
            </div>
          )}
        </div>

        <div>
          <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            ¿Qué valoras más al trabajar? (Opcional)
          </p>
          <div
            role="radiogroup"
            aria-label="Valor ocupacional prioritario"
            className="grid grid-cols-2 gap-2"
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
                  className={`cursor-pointer rounded-xl border-2 px-3 py-2 text-left transition-all ${
                    active
                      ? "border-[#0B1B3A] bg-[#EEF2F8]/80"
                      : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]/50"
                  }`}
                >
                  <p className="text-xs font-extrabold text-[#0B1B3A] sm:text-sm">
                    {op.titulo}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Columna derecha: Notas MINEDU (opcionales, sin pre-marcar falso) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 lg:col-span-5">
        <div className="mb-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            Tus notas del colegio (MINEDU · Opcional)
          </p>
          <p className="mt-0.5 text-xs text-[#475569]">
            Marca solo los cursos que quieras considerar para afinar tus 3 rutas.
          </p>
        </div>

        <div className="space-y-2">
          {MINEDU_COURSES.map((course) => {
            const current = notas[course];
            return (
              <div
                key={course}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5"
              >
                <span className="text-xs font-bold text-[#0F172A] sm:text-sm">
                  {course}
                </span>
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
                        className={`h-8 min-w-8 cursor-pointer rounded-lg px-1.5 text-xs font-extrabold transition-all ${
                          active
                            ? g.valor === "AD" || g.valor === "A"
                              ? "bg-[#16A34A] text-white shadow-xs"
                              : "bg-[#0B1B3A] text-white shadow-xs"
                            : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#0B1B3A] hover:bg-white"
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Columna izquierda: Presupuesto + Ciudad */}
      <div className="space-y-4 lg:col-span-6">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Presupuesto mensual aproximado
            </span>
            <span className="rounded-full bg-[#F0FDF4] px-3 py-0.5 text-sm font-extrabold tabular-nums text-[#15803D]">
              S/ {presupuestoMensual.toLocaleString("es-PE")}/mes
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {BUDGET_PRESETS.map((preset) => {
              const active = presupuestoMensual === preset.value;
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangePresupuesto(preset.value)}
                  className={`cursor-pointer rounded-xl border-2 p-2.5 text-left transition-all ${
                    active
                      ? "border-[#16A34A] bg-[#F0FDF4] shadow-xs"
                      : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
                  }`}
                >
                  <p className="text-sm font-extrabold tabular-nums text-[#0B1B3A]">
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

        <div>
          <label
            htmlFor="ciudad-select"
            className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]"
          >
            Tu ciudad o región
          </label>
          <select
            id="ciudad-select"
            value={ciudad}
            onChange={(e) => onChangeCiudad(e.target.value)}
            className="mt-1.5 min-h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
          >
            {CIUDADES_PERU.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {isOutsideLima && (
          <div className="rounded-xl border border-[#F25C1F]/30 bg-[#FFF4EE] px-3.5 py-2 text-xs text-[#B83B0B]">
            <strong>{ciudad}:</strong> incluiremos referencia de mudanza (~S/ 1,260/mes) y opciones locales en tu Modo Familia.
          </div>
        )}
      </div>

      {/* Columna derecha: Duda principal + Prioridad + Modo Familia */}
      <div className="space-y-4 lg:col-span-6">
        <div>
          <label
            htmlFor="preocupacion-select"
            className="block text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]"
          >
            Tu mayor duda al elegir
          </label>
          <select
            id="preocupacion-select"
            value={preocupacion}
            onChange={(e) => onChangePreocupacion(e.target.value)}
            className="mt-1.5 min-h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
          >
            {PREOCUPACIONES_CHIPS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            ¿Qué prioridad pesa más hoy?
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PREFERENCIAS_CHIPS.map((chip) => {
              const active = preferencia === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChangePreferencia(chip)}
                  className={`cursor-pointer rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition-all ${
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
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 hover:border-[#0B1B3A]/40"
        >
          <input
            id="presion-familiar-check"
            type="checkbox"
            checked={presionFamiliar}
            onChange={(e) => onChangePresionFamiliar(e.target.checked)}
            className="mt-0.5 h-5 w-5 rounded accent-[#0B1B3A]"
          />
          <span className="text-xs font-medium leading-snug text-[#0F172A] sm:text-sm">
            En casa esperan una carrera específica y quiero preparar una guía clara para conversarlo juntos (<strong>Modo Familia</strong>).
          </span>
        </label>
      </div>
    </div>
  );
}
