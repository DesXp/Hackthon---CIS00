"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  GraduationCap,
  MessageSquareHeart,
  Search,
  Share2,
  ShieldCheck,
  Users,
  Waypoints,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/rumbo/AnimatedCounter";
import { LandingCareerCarousel } from "@/components/rumbo/LandingCareerCarousel";
import { HeroVisualShowcase } from "@/components/rumbo/HeroVisualShowcase";
import { LandingSectionNav } from "@/components/rumbo/LandingSectionNav";
import { LandingFutureHooksBand } from "@/components/rumbo/LandingFutureHooksBand";
import { LandingFamilySection } from "@/components/rumbo/LandingFamilySection";
import { LandingEvidenceFaq } from "@/components/rumbo/LandingEvidenceFaq";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";

export type AudienceMode = "estudiante" | "familia";

interface LandingHeroProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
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
    title: "1. Descubre tus intereses y fortalezas",
    description:
      "Responde escenarios reales, elige tus fortalezas e intereses y cuéntanos tu presupuesto o ciudad.",
    badge: "Toma 4–5 minutos",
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
  isAgentOpen = false,
  onAudienceChange,
  totalCareers,
  publicCareersCount,
  catalogItems,
  onStartExploration,
  onOpenExplorer,
}: LandingHeroProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="no-print">
      <LandingSectionNav audience={audience} isAgentOpen={isAgentOpen} />
      {/* BANDA 1: HERO DINÁMICO OSCURO (#0B1B3A) CON RETRATO DOCUMENTAL PERUANO */}
      <section
        id="inicio"
        aria-label="Presentación principal de Rumbo Vocacional"
        className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#060E20] via-[#0B1B3A] to-[#142952] text-white"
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

        <div
          className={`relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pt-14 pb-24 sm:px-8 sm:pt-20 sm:pb-28 ${
            isAgentOpen
              ? "min-[1400px]:grid-cols-12 min-[1400px]:gap-14"
              : "lg:grid-cols-12 lg:gap-14"
          }`}
        >
          <div className={isAgentOpen ? "min-[1400px]:col-span-7" : "lg:col-span-7"}>
            {/* Switch Estudiante / Padre-Madre con píldora elástica layoutId */}
            <div
              role="tablist"
              aria-label="Elige tu vista"
              className="inline-flex rounded-full border border-white/15 bg-white/10 p-1 backdrop-blur-md"
            >
              {(
                [
                  { id: "estudiante" as const, label: "Soy estudiante (15–17)", Icon: GraduationCap },
                  { id: "familia" as const, label: "Padre, madre o tutor", Icon: Users },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = audience === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onAudienceChange(id)}
                    className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                      active ? "text-[#0B1B3A]" : "text-[#E2E8F0] hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hero-audience-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white shadow-md"
                        aria-hidden="true"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-[340px] sm:min-h-[285px] lg:min-h-[300px]">
              <motion.div
                key={audience}
                initial={reduceMotion ? false : { opacity: 0.45, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.19, 1, 0.22, 1] }}
              >
                <h1 className="mt-7 max-w-2xl text-[38px] font-extrabold leading-[1.08] tracking-tight text-white sm:text-[50px] lg:text-[56px]">
                  {audience === "estudiante"
                    ? "Explora 3 caminos reales para empezar, con información clara."
                    : "Acompaña el futuro de tu hijo entendiendo el mercado actual."}
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#E2E8F0]">
                  {audience === "estudiante"
                    ? "Explora tus intereses y fortalezas en 4–5 min, sin registro. Compara opciones universitarias y técnicas de 3 años con costos referenciales en soles y actividades prácticas gratuitas."
                    : `Revisa la demanda formal en Perú, qué habilidades globales cambian al 2030 y compara costos referenciales en soles (${publicCareersCount} de ${totalCareers} opciones del catálogo tienen modalidad pública sin pensión mensual).`}
                </p>
              </motion.div>
            </div>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={onStartExploration}
                className="w-full sm:w-auto"
              >
                <span>
                  {audience === "estudiante"
                    ? "Empezar gratis (4–5 min)"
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

          {/* Escena documental y tarjeta flotante dinámica (Estudiante vs. Familia) */}
          <HeroVisualShowcase
            audience={audience}
            isAgentOpen={isAgentOpen}
            publicCareersCount={publicCareersCount}
            totalCareers={totalCareers}
          />
        </div>
      </section>

      {/* PUENTE FLOTANTE DE MÉTRICAS CON CONTADORES ANIMADOS */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="relative z-20 mx-auto -mt-10 max-w-5xl px-5 sm:px-8"
      >
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)] sm:p-8">
          <div className="grid grid-cols-1 gap-8 divide-y divide-[#E2E8F0] md:grid-cols-3 md:divide-x md:divide-y-0">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
              className="flex flex-col items-center px-4 text-center"
            >
              <AnimatedCounter
                value={totalCareers}
                durationMs={1650}
                delayMs={120}
                className="text-4xl font-extrabold tabular-nums text-[#0B1B3A] sm:text-5xl"
              />
              <p className="mt-1.5 max-w-[220px] text-sm font-bold text-[#475569]">
                Carreras y programas oficiales en Perú analizados a fondo
              </p>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, delay: 0.15, ease: [0.19, 1, 0.22, 1] }}
              className="flex flex-col items-center px-4 pt-6 text-center md:pt-0"
            >
              <p className="text-4xl font-extrabold tabular-nums text-[#16A34A] sm:text-5xl">
                <AnimatedCounter
                  value={publicCareersCount}
                  durationMs={1900}
                  delayMs={320}
                />{" "}
                de {totalCareers}
              </p>
              <p className="mt-1.5 max-w-[240px] text-sm font-bold text-[#475569]">
                Del catálogo con modalidad pública sin pensión mensual (sujeto a admisión y gastos propios)
              </p>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.4, delay: 0.3, ease: [0.19, 1, 0.22, 1] }}
              className="flex flex-col items-center px-4 pt-6 text-center md:pt-0"
            >
              <AnimatedCounter
                value={5}
                prefix="4–"
                suffix=" min"
                durationMs={1400}
                delayMs={520}
                className="text-4xl font-extrabold tabular-nums text-[#F25C1F] sm:text-5xl"
              />
              <p className="mt-1.5 max-w-[230px] text-sm font-bold text-[#475569]">
                Para descubrir intereses, fortalezas y 3 rutas sin dar tu correo
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ORDEN ESTRATÉGICO SEGÚN AUDIENCIA: primero cambios del mercado 2030; en familia seguido de planificación en soles */}
      <LandingFutureHooksBand
        audience={audience}
        onStartExploration={onStartExploration}
      />

      {audience === "familia" && (
        <LandingFamilySection
          publicCareersCount={publicCareersCount}
          totalCareers={totalCareers}
          onStartExploration={onStartExploration}
        />
      )}

      {/* CÓMO FUNCIONA EN 3 PASOS (COMPACTO, SIN RELLENO) */}
      <section
        id="como-funciona"
        aria-label="Cómo funciona Rumbo en 3 pasos"
        className="w-full scroll-mt-24 bg-gradient-to-b from-[#F1F5F9] via-white to-[#F1F5F9] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#CBD5E1] bg-white px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Recorrido en 4–5 minutos
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-3xl lg:text-4xl">
              Cómo funciona Rumbo en 3 pasos
            </h2>
            <p className="mt-2.5 text-base text-[#475569] sm:text-lg">
              Sin tests aburridos de 100 preguntas. Directo a decisiones claras
              para tu futuro.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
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
        </div>
      </section>

      {audience !== "familia" && (
        <LandingFamilySection
          publicCareersCount={publicCareersCount}
          totalCareers={totalCareers}
          onStartExploration={onStartExploration}
        />
      )}

      {/* EXPLORACIÓN RÁPIDA: CARRUSEL DE CARRERAS REALES */}
      <LandingCareerCarousel
        items={catalogItems}
        onOpenExplorer={onOpenExplorer}
      />

      {/* BANDA 5: EVIDENCIA, TRANSPARENCIA Y PREGUNTAS FRECUENTES */}
      <LandingEvidenceFaq
        catalogItems={catalogItems}
        onStartExploration={onStartExploration}
        onOpenExplorer={onOpenExplorer}
      />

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
            Empieza ahora y aclara tu panorama en 4–5 minutos.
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
