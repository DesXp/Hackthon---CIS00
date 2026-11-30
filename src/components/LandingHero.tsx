"use client";

import React from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  GraduationCap,
  MessageSquareHeart,
  Search,
  ShieldCheck,
  Users,
  Waypoints,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/rumbo/SectionHeader";

export type AudienceMode = "estudiante" | "familia";

interface LandingHeroProps {
  audience: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  totalCareers: number;
  publicCareersCount: number;
  onStartExploration: () => void;
  onOpenExplorer: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Responde 6 escenas cotidianas",
    description:
      "Sin exámenes ni respuestas correctas. Solo elige qué actividades te dan energía y qué prefieres delegar.",
    icon: Compass,
    bg: "bg-[#0B1B3A] text-white",
  },
  {
    step: "2",
    title: "Compara 3 rutas posibles",
    description:
      "Siempre verás opciones universitarias y técnicas de 3 años, con costos reales en soles y sueldos referenciales.",
    icon: Waypoints,
    bg: "bg-[#16A34A] text-white",
  },
  {
    step: "3",
    title: "Conversa en casa con calma",
    description:
      "Descarga una hoja clara para papá, mamá o tutores con simulador de presupuesto y preguntas frecuentes.",
    icon: MessageSquareHeart,
    bg: "bg-[#F25C1F] text-white",
  },
];

export function LandingHero({
  audience,
  onAudienceChange,
  totalCareers,
  publicCareersCount,
  onStartExploration,
  onOpenExplorer,
}: LandingHeroProps) {
  return (
    <div className="no-print">
      {/* BANDA 1: HERO OSCURO (#0B1B3A) — Estructura Cloudflare con mucho espacio */}
      <section
        aria-label="Presentación principal de Rumbo Vocacional"
        className="bg-[#0B1B3A] text-white"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            {/* Switch simple Estudiante / Padre-Madre */}
            <div
              role="tablist"
              aria-label="Elige tu vista"
              className="inline-flex rounded-2xl bg-[#162C59] p-1.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={audience === "estudiante"}
                onClick={() => onAudienceChange("estudiante")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                  audience === "estudiante"
                    ? "bg-white text-[#0B1B3A]"
                    : "text-[#CBD5E1] hover:text-white"
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Soy estudiante</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={audience === "familia"}
                onClick={() => onAudienceChange("familia")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                  audience === "familia"
                    ? "bg-white text-[#0B1B3A]"
                    : "text-[#CBD5E1] hover:text-white"
                }`}
              >
                <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Padre, madre o tutor</span>
              </button>
            </div>

            <h1 className="mt-8 text-[40px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[52px] lg:text-[60px]">
              {audience === "estudiante"
                ? "Descubre 3 caminos reales después del colegio, sin presión."
                : "Acompaña su elección vocacional con datos claros en soles."}
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#CBD5E1] sm:text-xl">
              {audience === "estudiante"
                ? "Compara carreras universitarias y técnicas de 3 años en Perú con costos reales y una guía para conversar en casa."
                : "Contrasta carreras técnicas de 3 años y universitarias, revisa opciones públicas gratuitas y simula costos reales en familia."}
            </p>

            <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartExploration}
                className="w-full sm:w-auto"
              >
                <span>
                  {audience === "estudiante"
                    ? "Empezar gratis (3 min)"
                    : "Hacer el recorrido en familia"}
                </span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>

              <Button
                variant="outlineDark"
                size="lg"
                onClick={onOpenExplorer}
                className="w-full sm:w-auto"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Explorar carreras</span>
              </Button>
            </div>

            <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Sin registro, tus datos no se guardan
              </span>
              <span aria-hidden="true">·</span>
              <span>Basado en datos oficiales del MINEDU y SUNEDU</span>
            </p>
          </div>

          {/* Ancla visual limpia a la derecha en escritorio (equilibra el hero Cloudflare) */}
          <div className="hidden lg:col-span-5 lg:block">
            <div className="rounded-[20px] border border-white/15 bg-[#162C59]/65 p-7">
              <p className="text-sm font-bold text-[#CBD5E1]">
                En 3 minutos recibes 3 caminos claros
              </p>
              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 text-[#0F172A]">
                  <div>
                    <p className="text-sm font-extrabold text-[#0B1B3A]">Plan A · Principal</p>
                    <p className="text-sm text-[#475569]">Universitaria · 5 años</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#0B1B3A] px-3 py-1 text-sm font-bold text-white">
                    Plan A
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 text-[#0F172A]">
                  <div>
                    <p className="text-sm font-extrabold text-[#15803D]">Plan B · Técnica ágil</p>
                    <p className="text-sm text-[#475569]">3 años · Opción pública S/ 0</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#16A34A] px-3 py-1 text-sm font-bold text-white">
                    Plan B
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 text-[#0F172A]">
                  <div>
                    <p className="text-sm font-extrabold text-[#B83B0B]">Plan C · Exploratoria</p>
                    <p className="text-sm text-[#475569]">Amplía tu horizonte real</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F25C1F] px-3 py-1 text-sm font-bold text-white">
                    Plan C
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 2: MÉTRICAS DESTACADAS — Fondo blanco con gran espacio en blanco */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="border-b border-[#E2E8F0] bg-white"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-12">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35 }}
            >
              <p className="text-4xl font-extrabold tabular-nums text-[#0B1B3A] sm:text-5xl">
                {totalCareers}
              </p>
              <p className="mt-2 text-base font-bold text-[#0F172A]">
                Carreras y programas en Perú
              </p>
              <p className="mt-1 text-base text-[#475569]">
                Catálogo oficial con duración, pensiones referenciales y salidas laborales reales.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: 0.08 }}
            >
              <p className="text-4xl font-extrabold tabular-nums text-[#16A34A] sm:text-5xl">
                {publicCareersCount} de {totalCareers}
              </p>
              <p className="mt-2 text-base font-bold text-[#0F172A]">
                Con opción pública gratuita
              </p>
              <p className="mt-1 text-base text-[#475569]">
                Identificamos claramente qué carreras existen en universidades o institutos públicos (S/ 0).
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: 0.16 }}
            >
              <p className="text-4xl font-extrabold tabular-nums text-[#F25C1F] sm:text-5xl">
                3 min
              </p>
              <p className="mt-2 text-base font-bold text-[#0F172A]">
                Sin crear cuenta ni dar tu nombre
              </p>
              <p className="mt-1 text-base text-[#475569]">
                Recibe 3 caminos reversibles al instante y guárdalos en tu celular cuando quieras.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* BANDA 3: DIAGRAMA SIMPLE "CÓMO FUNCIONA" — Fondo gris muy suave (#F8FAFC) */}
      <section
        id="como-funciona"
        aria-label="Cómo funciona Rumbo en 3 pasos"
        className="bg-[#F8FAFC]"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
          <SectionHeader
            title="Cómo funciona en 3 pasos simples"
            subtitle="Pensado para despejar dudas rápido, sin formularios eternos ni tecnicismos."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="relative flex flex-col rounded-[20px] border border-[#E2E8F0] bg-white p-7 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.bg}`}
                    >
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold tabular-nums text-[#475569]">
                      Paso {item.step}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BANDA 4: BLOQUE DE CONFIANZA Y FAMILIAS — Fondo oscuro (#0B1B3A) */}
      <section
        id="para-familias"
        aria-label="Confianza y enfoque para familias"
        className="bg-[#0B1B3A] text-white"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader
              tone="dark"
              title="Nunca una sola respuesta cerrada: siempre 3 caminos reversibles"
              subtitle="Elegir qué estudiar a los 16 años no debería dar miedo. Te mostramos alternativas claras para comparar juntos."
            />

            <ul className="mt-8 space-y-4 text-base text-[#E2E8F0]">
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-1 h-5 w-5 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>
                  Comparamos carreras técnicas de 3 años y universitarias de 5 a 7 años en igualdad de condiciones.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-1 h-5 w-5 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>
                  Mostramos el costo mensual real en soles, opciones públicas gratuitas y costos estimados si toca mudarse de ciudad.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-1 h-5 w-5 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <span>
                  Incluye una guía de 1 página para conversar en casa con respeto y sin presiones.
                </span>
              </li>
            </ul>

            <div className="mt-9">
              <Button variant="primary" size="lg" onClick={onStartExploration}>
                <span>Empezar mi exploración</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Tarjeta visual limpia mostrando los 3 colores fijos Plan A / B / C */}
          <div className="lg:col-span-5">
            <div className="rounded-[20px] bg-white p-6 text-[#0F172A] shadow-2xl sm:p-7">
              <h3 className="text-xl font-extrabold text-[#0B1B3A]">
                Así verás tus resultados
              </h3>
              <p className="mt-1.5 text-base text-[#475569]">
                Tres opciones equilibradas con un código de color claro:
              </p>

              <div className="mt-6 space-y-3.5">
                <div className="flex items-center justify-between rounded-2xl bg-[#EEF2F8] px-4 py-4">
                  <div>
                    <p className="text-sm font-extrabold text-[#0B1B3A]">Plan A · Mayor afinidad</p>
                    <p className="mt-0.5 text-base font-bold text-[#0F172A]">Ruta principal sugerida</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#0B1B3A] px-3 py-1 text-sm font-bold text-white">
                    Plan A
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F0FDF4] px-4 py-4">
                  <div>
                    <p className="text-sm font-extrabold text-[#15803D]">Plan B · Alternativa ágil</p>
                    <p className="mt-0.5 text-base font-bold text-[#0F172A]">Técnica de 3 años o puente</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#16A34A] px-3 py-1 text-sm font-bold text-white">
                    Plan B
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFF4EE] px-4 py-4">
                  <div>
                    <p className="text-sm font-extrabold text-[#B83B0B]">Plan C · Exploratoria</p>
                    <p className="mt-0.5 text-base font-bold text-[#0F172A]">Amplía tu mirada sin prejuicios</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#F25C1F] px-3 py-1 text-sm font-bold text-white">
                    Plan C
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
