"use client";

import React from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  MessageSquareHeart,
  Search,
  Share2,
  ShieldCheck,
  Users,
  Utensils,
  Waypoints,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/rumbo/AnimatedCounter";
import { LandingCareerCarousel } from "@/components/rumbo/LandingCareerCarousel";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";

export type AudienceMode = "estudiante" | "familia";

interface LandingHeroProps {
  audience: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  totalCareers: number;
  publicCareersCount: number;
  catalogItems: CatalogExplorerItem[];
  onStartExploration: () => void;
  onOpenExplorer: () => void;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "1. Responde 6 situaciones reales",
    description:
      "Elige qué problemas te dan energía y qué prefieres delegar: con personas, tecnología o creando proyectos prácticos.",
    badge: "Toma menos de 3 minutos",
    badgeIcon: Clock,
    icon: Compass,
    iconBox: "bg-[#EEF2F8] text-[#0B1B3A]",
    badgeBox: "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]",
  },
  {
    step: "2",
    title: "2. Recibe tus 3 rutas comparadas",
    description:
      "Plan A (mayor afinidad), Plan B (técnica de 3 años para trabajar pronto) y Plan C (exploratoria con proyección).",
    badge: "Reversibles y sin presiones",
    badgeIcon: Waypoints,
    icon: Waypoints,
    iconBox: "bg-[#F0FDF4] text-[#15803D]",
    badgeBox: "bg-[#F0FDF4] text-[#15803D] border-[#16A34A]/20",
  },
  {
    step: "3",
    title: "3. Conversen en casa con números claros",
    description:
      "Simulador de presupuesto familiar con costos de pensión, traslados y opciones públicas de matrícula cero.",
    badge: "Exportable a WhatsApp y PDF",
    badgeIcon: Share2,
    icon: MessageSquareHeart,
    iconBox: "bg-[#FFF4EE] text-[#B83B0B]",
    badgeBox: "bg-[#FFF4EE] text-[#B83B0B] border-[#F25C1F]/20",
  },
];

export function LandingHero({
  audience,
  onAudienceChange,
  totalCareers,
  publicCareersCount,
  catalogItems,
  onStartExploration,
  onOpenExplorer,
}: LandingHeroProps) {
  return (
    <div className="no-print">
      {/* BANDA 1: HERO DINÁMICO OSCURO (#0B1B3A) CON RETRATO DOCUMENTAL PERUANO */}
      <section
        aria-label="Presentación principal de Rumbo Vocacional"
        className="relative overflow-hidden bg-gradient-to-br from-[#060E20] via-[#0B1B3A] to-[#142952] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -left-40 h-[480px] w-[480px] rounded-full bg-[#F25C1F]/15 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 bottom-0 h-[520px] w-[520px] rounded-full bg-[#16A34A]/10 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pt-14 pb-24 sm:px-8 sm:pt-20 sm:pb-28 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            {/* Switch Estudiante / Padre-Madre */}
            <div
              role="tablist"
              aria-label="Elige tu vista"
              className="inline-flex rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-md"
            >
              <button
                type="button"
                role="tab"
                aria-selected={audience === "estudiante"}
                onClick={() => onAudienceChange("estudiante")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${
                  audience === "estudiante"
                    ? "bg-white text-[#0B1B3A] shadow-md"
                    : "text-[#E2E8F0] hover:text-white"
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Soy estudiante (15–17)</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={audience === "familia"}
                onClick={() => onAudienceChange("familia")}
                className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-all ${
                  audience === "familia"
                    ? "bg-white text-[#0B1B3A] shadow-md"
                    : "text-[#E2E8F0] hover:text-white"
                }`}
              >
                <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Padre, madre o tutor</span>
              </button>
            </div>

            <h1 className="mt-7 max-w-2xl text-[38px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[50px] lg:text-[56px]">
              {audience === "estudiante"
                ? "Descubre 3 caminos reales después del colegio, sin presión."
                : "Apoya la vocación de tus hijos con números claros en soles."}
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#E2E8F0]">
              {audience === "estudiante"
                ? "Explora opciones universitarias, técnicas de 3 años y caminos alternativos con costos reales en soles y datos oficiales de MINEDU y SUNEDU."
                : `Compara carreras técnicas de 3 años y universitarias: ${publicCareersCount} de ${totalCareers} opciones tienen pensión S/ 0 en universidades o institutos públicos.`}
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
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
                <Zap className="h-5 w-5" aria-hidden="true" />
              </Button>

              <Button
                variant="outlineDark"
                size="lg"
                onClick={onOpenExplorer}
                className="w-full sm:w-auto"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Explorar {totalCareers} carreras</span>
              </Button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/15 pt-6 text-sm font-medium text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Sin registro ni contraseñas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Datos oficiales MINEDU &amp; SUNEDU
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Costos en Soles (S/)
              </span>
            </div>
          </div>

          {/* Retrato documental + tarjeta flotante 3 rutas */}
          <div className="relative flex flex-col items-center lg:col-span-5">
            <div className="group relative w-full max-w-md pb-12 lg:pb-8">
              <div className="relative overflow-hidden rounded-[20px] border border-white/20 bg-[#071228] shadow-2xl">
                <img
                  src="/images/stitch/hero-student-portrait.png"
                  alt="Estudiante peruana de secundaria explorando opciones vocacionales en un campus moderno"
                  className="h-[360px] w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 sm:h-[430px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#071228]/90 via-[#071228]/25 to-transparent"
                />
                <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0B1B3A]/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                  <span>15 a 17 años · Perú</span>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="relative -mt-20 mx-3 rounded-[20px] border border-white/20 bg-[#0A1835]/95 p-4 shadow-2xl backdrop-blur-xl sm:mx-4 sm:p-5"
              >
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#16A34A]/20 text-[#4ADE80]">
                      <Waypoints className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold text-white">
                      Tus 3 rutas reversibles
                    </span>
                  </div>
                  <span className="rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-bold text-white">
                    Ejemplo
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan A · Ingeniería de Sistemas
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Universitaria · 5 años</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#F0FDF4] px-2.5 py-1 text-xs font-extrabold text-[#15803D]">
                      Pública S/ 0
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan B · Desarrollo de Software
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Técnica · 3 años</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#16A34A] px-2.5 py-1 text-xs font-extrabold text-white">
                      Salida rápida
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan C · Ruta Exploratoria
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Amplía tu horizonte</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#F25C1F] px-2.5 py-1 text-xs font-extrabold text-white">
                      Flexible
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* PUENTE FLOTANTE DE MÉTRICAS CON CONTADORES ANIMADOS */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="relative z-20 mx-auto -mt-10 max-w-5xl px-5 sm:px-8"
      >
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)] sm:p-8">
          <div className="grid grid-cols-1 gap-8 divide-y divide-[#E2E8F0] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="flex flex-col items-center px-4 text-center">
              <AnimatedCounter
                value={totalCareers}
                className="text-4xl font-extrabold tabular-nums text-[#0B1B3A] sm:text-5xl"
              />
              <p className="mt-1.5 max-w-[220px] text-sm font-bold text-[#475569]">
                Carreras y programas oficiales en Perú analizados a fondo
              </p>
            </div>

            <div className="flex flex-col items-center px-4 pt-6 text-center md:pt-0">
              <p className="text-4xl font-extrabold tabular-nums text-[#16A34A] sm:text-5xl">
                <AnimatedCounter value={publicCareersCount} /> de {totalCareers}
              </p>
              <p className="mt-1.5 max-w-[240px] text-sm font-bold text-[#475569]">
                Con opción en universidad o instituto público (S/ 0 pensión)
              </p>
            </div>

            <div className="flex flex-col items-center px-4 pt-6 text-center md:pt-0">
              <AnimatedCounter
                value={3}
                suffix=" min"
                className="text-4xl font-extrabold tabular-nums text-[#F25C1F] sm:text-5xl"
              />
              <p className="mt-1.5 max-w-[230px] text-sm font-bold text-[#475569]">
                Para armar tus 3 rutas sin crear cuenta ni dar tu correo
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 2: CARRUSEL INTERACTIVO DE CARRERAS REALES */}
      <LandingCareerCarousel
        items={catalogItems}
        onOpenExplorer={onOpenExplorer}
      />

      {/* BANDA 3: CÓMO FUNCIONA EN 3 PASOS + BANNER DOCUMENTAL PERÚ */}
      <section
        id="como-funciona"
        aria-label="Cómo funciona Rumbo en 3 pasos"
        className="w-full bg-gradient-to-b from-[#F1F5F9] via-white to-[#F1F5F9] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#CBD5E1] bg-white px-3.5 py-1 text-sm font-bold uppercase tracking-wider text-[#0B1B3A]">
              Experiencia ágil
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl lg:text-4xl">
              Cómo funciona Rumbo en 3 pasos
            </h2>
            <p className="mt-3 text-base text-[#475569] sm:text-lg">
              Sin tests aburridos de 100 preguntas. Directo a decisiones claras
              para tu futuro.
            </p>
          </div>

          <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const BadgeIcon = item.badgeIcon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.3, delay: idx * 0.08 }}
                  className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-7 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)]"
                >
                  <div>
                    <div
                      className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${item.iconBox}`}
                    >
                      <Icon className="h-7 w-7" aria-hidden="true" />
                    </div>
                    <h3 className="mb-2.5 text-xl font-extrabold text-[#0B1B3A]">
                      {item.title}
                    </h3>
                    <p className="mb-6 text-base leading-relaxed text-[#475569]">
                      {item.description}
                    </p>
                  </div>
                  <div
                    className={`inline-flex w-fit items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-bold ${item.badgeBox}`}
                  >
                    <BadgeIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.badge}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Banner colaborativo con foto documental real */}
          <div className="flex flex-col items-center gap-8 rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] lg:flex-row lg:p-8">
            <div className="w-full overflow-hidden rounded-2xl lg:w-1/2">
              <img
                src="/images/stitch/hero-students-lab.png"
                alt="Estudiantes de secundaria en Perú colaborando con cuadernos y tablet en aula moderna"
                className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105 lg:h-72"
              />
            </div>
            <div className="flex flex-col items-start lg:w-1/2">
              <span className="mb-3 rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0B1B3A]">
                Diseñado para colegios del Perú
              </span>
              <h3 className="mb-3 text-2xl font-extrabold text-[#0B1B3A]">
                Pensado para responder las dudas reales de 4.º y 5.º de secundaria
              </h3>
              <p className="mb-5 text-base leading-relaxed text-[#475569]">
                En Perú, el 91% de escolares aspira a educación superior, pero el
                39% aún no tiene claridad vocacional y más de la mitad abandona por
                barreras económicas (OCDE / BID). Rumbo acerca datos claros sobre
                carreras técnicas y universitarias antes de decidir.
              </p>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0FDF4] text-sm font-extrabold text-[#15803D]">
                  S/ 0
                </span>
                <p className="text-sm font-semibold text-[#0F172A]">
                  100% gratuito, sin publicidad de universidades y adaptado a
                  familias peruanas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANDA 4: MODO FAMILIA CON FOTO DOCUMENTAL Y SIMULADOR REFERENCIAL EN SOLES */}
      <section
        id="para-familias"
        aria-label="Modo Familia con costos en soles"
        className="relative overflow-hidden bg-gradient-to-br from-[#060F22] via-[#0B1B3A] to-[#152E5D] py-20 text-white sm:py-24"
      >
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-12 max-w-3xl">
            <span className="mb-4 inline-block rounded-full border border-[#16A34A]/40 bg-[#16A34A]/20 px-3.5 py-1 text-sm font-bold uppercase tracking-wider text-[#86EFAC]">
              Modo Familia
            </span>
            <h2 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              Conversen en familia con datos reales en soles, no con suposiciones.
            </h2>
            <p className="text-lg leading-relaxed text-[#CBD5E1]">
              Elegir qué estudiar suele generar tensión en casa. Rumbo incluye una
              guía clara de 1 página con opciones públicas, carreras técnicas de 3
              años y costos referenciales de mudanza regional.
            </p>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Foto documental familia peruana */}
            <div className="flex flex-col lg:col-span-6">
              <div className="group relative overflow-hidden rounded-[20px] border border-white/20 shadow-2xl">
                <img
                  src="/images/stitch/family-table.png"
                  alt="Familia peruana conversando en la mesa de su casa sobre opciones de carrera con una laptop y cuaderno"
                  className="h-80 w-full object-cover transition-transform duration-500 group-hover:scale-105 sm:h-96"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#071228]/90 via-[#071228]/20 to-transparent p-5">
                  <div className="rounded-xl border border-white/15 bg-black/60 p-4 backdrop-blur-md">
                    <p className="text-sm font-medium leading-relaxed text-[#F1F5F9]">
                      En Perú, el 65% de la demanda laboral busca perfiles técnicos
                      y 33 de las 40 carreras del catálogo cuentan con opción
                      pública gratuita (S/ 0).
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-[#86EFAC]">
                      Datos oficiales: MINEDU · MTPE · SUNEDU
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#E2E8F0]">
                    Comparación pública vs. privada
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 p-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#E2E8F0]">
                    Estimación de mudanza regional
                  </span>
                </div>
              </div>
            </div>

            {/* Simulador referencial de presupuesto familiar */}
            <div className="lg:col-span-6">
              <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 text-[#0F172A] shadow-2xl sm:p-8">
                <div className="mb-5 flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                  <div>
                    <span className="mb-1 inline-block rounded-full bg-[#EEF2F8] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-[#0B1B3A]">
                      Ejemplo del Simulador Familiar
                    </span>
                    <h3 className="text-lg font-extrabold text-[#0B1B3A]">
                      Mudanza regional a Lima (Univ. Pública)
                    </h3>
                  </div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4EE] text-[#F25C1F]">
                    <Calculator className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>

                <div className="mb-5 space-y-3">
                  <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D]">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          Pensión en institución pública
                        </p>
                        <p className="text-xs text-[#475569]">
                          UNMSM / UNI / IESTP Público
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-sm font-extrabold tabular-nums text-[#15803D]">
                      S/ 0 / mes
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#475569]">
                        <Utensils className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          Alimentación y materiales
                        </p>
                        <p className="text-xs text-[#475569]">
                          Referencia mensual estudiante
                        </p>
                      </div>
                    </div>
                    <span className="text-base font-extrabold tabular-nums text-[#0B1B3A]">
                      S/ 550 / mes
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#475569]">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#0F172A]">
                          Alojamiento y transporte
                        </p>
                        <p className="text-xs text-[#475569]">
                          Referencia Beca 18 / migración regional
                        </p>
                      </div>
                    </div>
                    <span className="text-base font-extrabold tabular-nums text-[#0B1B3A]">
                      S/ 710 / mes
                    </span>
                  </div>
                </div>

                <div className="mb-6 flex items-center justify-between rounded-xl border border-[#0B1B3A]/10 bg-[#EEF2F8] p-4">
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#475569]">
                      Manutención referencial total
                    </span>
                    <span className="text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                      S/ 1,260
                    </span>
                    <span className="text-sm text-[#475569]"> / mes</span>
                  </div>
                  <span className="rounded-full border border-[#16A34A]/30 bg-[#F0FDF4] px-3 py-1 text-sm font-extrabold text-[#15803D]">
                    Beca 18 ref.
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  onClick={onStartExploration}
                  className="w-full"
                >
                  <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                  <span>Probar mi simulación familiar</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BANNER CTA DE CIERRE */}
      <section
        aria-label="Comenzar exploración vocacional"
        className="w-full bg-gradient-to-b from-white via-[#F8FAFC] to-[#EEF2F8]/30 py-20 text-center"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 sm:px-8">
          <span className="mb-4 rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3.5 py-1 text-sm font-bold uppercase tracking-wider text-[#15803D]">
            100% libre y gratuito
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-4xl lg:text-5xl">
            Empieza ahora y aclara tu panorama en 3 minutos.
          </h2>
          <p className="mt-4 max-w-xl text-base text-[#475569] sm:text-lg">
            Sin formularios eternos ni llamadas comerciales. Solo información
            honesta para construir tus propias opciones.
          </p>
          <div className="mt-8 w-full sm:w-auto">
            <Button
              variant="primary"
              size="lg"
              onClick={onStartExploration}
              className="w-full whitespace-normal text-center sm:w-auto sm:whitespace-nowrap"
            >
              <span>Comenzar exploración vocacional</span>
              <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
