"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Compass,
  HeartHandshake,
  Lock,
  RefreshCw,
  Send,
  Waypoints,
} from "lucide-react";

interface LoadingChecklistProps {
  totalCareers: number;
}

const STEPS = [
  {
    id: "interests",
    title: "Analizando tus intereses y actividades favoritas",
    detail: "Identificando qué tipo de retos te dan más energía en el día a día.",
  },
  {
    id: "catalog",
    title: "Comparando carreras oficiales en Perú",
    detail: "Revisando duración, salida laboral y sueldos iniciales referenciales.",
  },
  {
    id: "budget",
    title: "Verificando opciones públicas S/ 0 y técnicas de 3 años",
    detail: "Cuidando el presupuesto familiar y posibles costos de mudanza.",
  },
  {
    id: "routes",
    title: "Armando tus 3 caminos reversibles (Plan A, B y C)",
    detail: "Preparando la ficha clara para conversar con calma en casa.",
  },
];

export function LoadingChecklist({ totalCareers }: LoadingChecklistProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setActiveIdx(1), 350);
    const t2 = setTimeout(() => setActiveIdx(2), 850);
    const t3 = setTimeout(() => setActiveIdx(3), 1350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const percent = activeIdx === 0 ? 28 : activeIdx === 1 ? 62 : activeIdx === 2 ? 86 : 96;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Tarjeta principal de progreso fluido */}
      <section
        role="status"
        aria-live="polite"
        aria-label="Preparando tus 3 caminos vocacionales"
        className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1B3A] text-white">
              <Compass className="h-6 w-6 text-[#F25C1F]" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                Preparando tu resultado
              </p>
              <h2 className="text-xl font-extrabold text-[#0B1B3A] sm:text-2xl">
                Contrastando tus respuestas con {totalCareers} carreras en Perú
              </h2>
            </div>
          </div>
          <span className="rounded-full bg-[#F0FDF4] px-3.5 py-1.5 text-sm font-extrabold tabular-nums text-[#15803D]">
            {percent}%
          </span>
        </div>

        {/* Barra de progreso verde estilo Duolingo */}
        <div className="mt-5 h-3.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
          <motion.div
            className="h-full rounded-full bg-[#16A34A]"
            initial={{ width: "18%" }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
          />
        </div>

        <ol className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STEPS.map((st, idx) => {
            const isDone = idx < activeIdx;
            const isCurrent = idx === activeIdx;
            return (
              <motion.li
                key={st.id}
                initial={{ opacity: 0.7, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  isDone
                    ? "border-[#16A34A]/30 bg-[#F0FDF4]/70"
                    : isCurrent
                      ? "border-[#0B1B3A]/25 bg-[#EEF2F8]/80"
                      : "border-[#E2E8F0] bg-[#F8FAFC]"
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {isDone ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16A34A] text-white">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                  ) : isCurrent ? (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0B1B3A] text-white">
                      <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    </span>
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#CBD5E1] bg-white text-xs font-bold text-[#64748B]">
                      {idx + 1}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#0F172A]">{st.title}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                        isDone
                          ? "bg-[#16A34A]/15 text-[#15803D]"
                          : isCurrent
                            ? "bg-[#FFF4EE] text-[#B83B0B]"
                            : "text-[#475569]"
                      }`}
                    >
                      {isDone ? "Listo" : isCurrent ? "En curso" : "Siguiente"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#475569]">{st.detail}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>

        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-1.5 text-sm font-medium text-[#475569]">
          <Lock className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
          100% privado · Sin registro ni solicitud de datos personales.
        </p>
      </section>

      {/* Espacio para la familia estilo Stitch (#28) */}
      <section className="overflow-hidden rounded-[20px] bg-[#0B1B3A] text-white shadow-lg">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="relative min-h-[220px] overflow-hidden lg:col-span-5">
            <img
              src="/images/stitch/family-table.png"
              alt="Familia peruana conversando con calma sobre opciones de carrera"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0B1B3A]/85 via-[#0B1B3A]/20 to-transparent lg:bg-gradient-to-r"
            />
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#0B1B3A]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
              <HeartHandshake className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
              Decisión en equipo y sin presión
            </div>
          </div>

          <div className="flex flex-col justify-center gap-4 p-6 lg:col-span-7 lg:p-8">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#F25C1F]">
              Espacio para la familia
            </span>
            <h3 className="text-xl font-extrabold text-white sm:text-2xl">
              Un mensaje para papá, mamá o tutor en casa
            </h3>
            <p className="text-base leading-relaxed text-[#CBD5E1]">
              Elegir qué estudiar no es una decisión irreversible ni tiene que ser
              una carga económica. En los resultados verán juntos opciones públicas
              de S/ 0 y rutas técnicas de 3 años para empezar pronto.
            </p>
            <ul className="space-y-2.5 text-sm text-[#E2E8F0]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span>Costos reales en soles y opciones públicas gratuitas.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Waypoints className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span>Rutas reversibles: carrera técnica corta con opción a convalidar después.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Send className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                <span>Ficha resumen lista para compartir por WhatsApp o PDF.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
