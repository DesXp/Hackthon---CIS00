"use client";

import React from "react";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { ScienceInsightNote } from "@/components/rumbo/ScienceInsightNote";
import type { MineduCourse, MineduGrade } from "@/lib/schemas";
import {
  CIUDADES_PERU,
  EFT_INSPIRACION_CHIPS,
  MINEDU_COURSES,
  MINEDU_GRADES,
  PREFERENCIAS_CHIPS,
  PREOCUPACIONES_CHIPS,
} from "@/lib/sjt-content";

const CLIENT_PII_HINT_REGEX =
  /(@[a-z0-9._-]{2,}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}|\b\d{8,9}\b|\b(me llamo|mi nombre es)\s+[a-zA-ZáéíóúñÁÉÍÓÚÑ]+)/i;

interface Step5Props {
  horizonte2Anios: string;
  onChangeHorizonte: (v: string) => void;
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  onChangeNota: (course: MineduCourse, grade: MineduGrade) => void;
}

export function GuidedStep5({
  horizonte2Anios,
  onChangeHorizonte,
  notas,
  onChangeNota,
}: Step5Props) {
  const possiblePii = CLIENT_PII_HINT_REGEX.test(horizonte2Anios);

  return (
    <div className="space-y-5">
      <div>
        <span className="inline-block rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
          Horizonte cercano (2 años) + Fortalezas escolares
        </span>
        <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
          Imagina una mañana concreta dentro de 2 años
        </h2>
        <p className="mt-2 text-base leading-relaxed text-[#475569]">
          En vez de pensar en 20 años: ¿qué problema real te gustaría estar resolviendo? Elige un chip o escribe una idea corta.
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
              className={`min-h-10 cursor-pointer rounded-xl border px-3.5 py-2 text-left text-sm font-semibold transition-all ${
                active
                  ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                  : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0B1B3A]"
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
          Tu idea o tema que te motiva (opcional · anónimo)
        </label>
        <textarea
          id="horizonte-input"
          rows={2}
          maxLength={300}
          value={horizonte2Anios}
          onChange={(e) => onChangeHorizonte(e.target.value)}
          placeholder="Ej. Me atraen los videojuegos, diseñar soluciones digitales o trabajar en laboratorio..."
          className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0B1B3A] focus:outline-none focus:ring-2 focus:ring-[#0B1B3A]/15"
        />
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Privado y sin registro · No escribas tu nombre, DNI ni colegio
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
              Detectamos un posible dato personal (nombre, usuario, correo o número). Puedes borrarlo; igual lo ocultaremos automáticamente.
            </span>
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-bold text-[#0F172A]">
          Tus notas referenciales (escala MINEDU AD / A / B / C)
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MINEDU_COURSES.map((course) => {
            const current = notas[course] ?? "B";
            const selectId = `nota-${course.replace(/\s+/g, "-").toLowerCase()}`;
            return (
              <div
                key={course}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
              >
                <label
                  htmlFor={selectId}
                  className="text-xs font-semibold text-[#0F172A]"
                >
                  {course}
                </label>
                <select
                  id={selectId}
                  value={current}
                  onChange={(e) =>
                    onChangeNota(course, e.target.value as MineduGrade)
                  }
                  className="rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-sm font-bold text-[#0B1B3A] focus:border-[#0B1B3A] focus:outline-none"
                >
                  {MINEDU_GRADES.map((g) => (
                    <option key={g.valor} value={g.valor}>
                      {g.texto}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>

      <ScienceInsightNote
        badge="Neurociencia EFT"
        question="¿Por qué te pedimos imaginar a 2 años y no a 20 años?"
        explanation="En la adolescencia, el cerebro procesa con mayor claridad escenarios concretos cercanos (Pensamiento Episódico Futuro a 1–3 años). Proyectarte a 20 años suele generar ansiedad y respuestas abstractas; pensar en una mañana cercana captura mejor tu propósito."
        source="Neurociencia Adolescente y Pensamiento Episódico Futuro (EFT)"
      />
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
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
          Último paso · Tu ciudad y bolsillo real en Perú
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold leading-tight text-[#0F172A] sm:text-[26px]">
          Ajustemos las 3 rutas a tu realidad familiar
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          33 de las 40 rutas oficiales tienen alternativa pública en{" "}
          <strong className="tabular-nums text-[#047857]">S/ 0</strong>. Con esto calculamos opciones viables y preparamos tu Ficha Modo Familia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="ciudad-select"
            className="block text-xs font-bold text-[#0F172A]"
          >
            Ciudad o región
          </label>
          <select
            id="ciudad-select"
            value={ciudad}
            onChange={(e) => onChangeCiudad(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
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
            htmlFor="presupuesto-range"
            className="flex items-center justify-between text-xs font-bold text-[#0F172A]"
          >
            <span>Presupuesto mensual referencial</span>
            <span className="tabular-nums text-[#047857]">
              S/ {presupuestoMensual.toLocaleString("es-PE")}/mes
            </span>
          </label>
          <input
            id="presupuesto-range"
            type="range"
            min={0}
            max={2500}
            step={100}
            value={presupuestoMensual}
            onChange={(e) => onChangePresupuesto(Number(e.target.value))}
            className="mt-3 w-full accent-[#059669]"
          />
          <div className="mt-1 flex justify-between text-[11px] font-medium tabular-nums text-[#64748B]">
            <span>S/ 0 (Pública)</span>
            <span>S/ 900</span>
            <span>S/ 2,500</span>
          </div>
        </div>
      </div>

      {isOutsideLima && (
        <div className="rounded-xl border border-[#D97706]/35 bg-[#FFFBEB] px-3.5 py-2.5 text-xs leading-relaxed text-[#92400E]">
          <strong>Realismo regional ({ciudad}):</strong> si evalúas mudarte a otra ciudad para estudiar, incluiremos en tu Ficha Familia la alerta de manutención estimada de{" "}
          <strong className="tabular-nums">~S/ 1,260/mes</strong> (ref. Beca 18) y alternativas locales.
        </div>
      )}

      <div>
        <p className="mb-2 text-xs font-bold text-[#0F172A]">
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
                className={`min-h-10 cursor-pointer rounded-xl border px-3.5 py-2 text-sm font-semibold transition-all ${
                  active
                    ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                    : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0B1B3A]"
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
          htmlFor="preocupacion-select"
          className="block text-xs font-bold text-[#0F172A]"
        >
          ¿Cuál es tu mayor preocupación al elegir?
        </label>
        <select
          id="preocupacion-select"
          value={preocupacion}
          onChange={(e) => onChangePreocupacion(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
        >
          {PREOCUPACIONES_CHIPS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
        <input
          id="presion-familiar-check"
          type="checkbox"
          checked={presionFamiliar}
          onChange={(e) => onChangePresionFamiliar(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-[#122B5B]"
        />
        <label
          htmlFor="presion-familiar-check"
          className="text-xs leading-relaxed text-[#0F172A]"
        >
          En casa esperan una carrera específica y quiero preparar una conversación respetuosa con datos (refuerza el puente{" "}
          <strong>Modo Familia</strong>).
        </label>
      </div>

      <ScienceInsightNote
        badge="Sociología Perú"
        question="¿Por qué incluimos presupuesto, ciudad y conversación familiar?"
        explanation="En Perú, el 55.1% del abandono superior se debe a barreras económicas (BID/ENAHO) y el 45.6% de becarios Beca 18 migra de región. Además, 47% de familias decide en conjunto: preparar datos claros en soles y verificar licenciamiento MINEDU/SUNEDU protege tu inversión."
        source="Evidencia Perú (BID / ENAHO · MINEDU · GRADE · PRONABEC)"
      />
    </div>
  );
}
