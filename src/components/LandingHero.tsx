"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimate,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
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
  const [scope, animate] = useAnimate<HTMLElement>();
  const scrollTarget = useRef<HTMLDivElement>(null);
  const entranceFinished = useRef(false);
  const { scrollYProgress } = useScroll({
    target: scrollTarget,
    offset: ["start start", "end start"],
  });
  const upperGlowY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -12]);
  const lowerGlowY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, 8]);
  const routeY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [0, -18]);
  const routeOpacity = useTransform(scrollYProgress, [0, 0.72, 1], reduceMotion ? [1, 1, 1] : [1, 0.92, 0.76]);
  const statsBridgeOpacity = useTransform(routeOpacity, [0.76, 1], [1, 0]);

  useEffect(() => {
    if (entranceFinished.current || reduceMotion) return;

    const timeline = animate(
      [
        [
          "[data-hero-entry='selector']",
          { opacity: [0.92, 1], y: [5, 0] },
          { at: 0, duration: 0.2 },
        ],
        [
          "[data-hero-entry='title']",
          { opacity: [0.94, 1], y: [12, 0] },
          { at: 0.15, duration: 0.4 },
        ],
        [
          "[data-hero-entry='description']",
          { opacity: [0.94, 1], y: [8, 0] },
          { at: 0.24, duration: 0.34 },
        ],
        [
          "[data-hero-entry='photo']",
          {
            opacity: [0.94, 1],
            y: [8, 0],
            clipPath: ["inset(0 0 7% 0)", "inset(0 0 0 0)"],
          },
          { at: 0.25, duration: 0.6 },
        ],
        [
          "[data-hero-entry='route-path']",
          { opacity: [0, 1], pathLength: [0.04, 1] },
          { at: 0.45, duration: 0.55 },
        ],
        [
          "[data-hero-entry='panel-header']",
          { opacity: [0.9, 1], y: [5, 0] },
          { at: 0.46, duration: 0.25 },
        ],
        [
          "[data-hero-entry='panel-row-1']",
          { opacity: [0.9, 1], y: [5, 0] },
          { at: 0.52, duration: 0.24 },
        ],
        [
          "[data-hero-entry='panel-row-2']",
          { opacity: [0.9, 1], y: [5, 0] },
          { at: 0.62, duration: 0.24 },
        ],
        [
          "[data-hero-entry='panel-row-3']",
          { opacity: [0.9, 1], y: [5, 0] },
          { at: 0.72, duration: 0.24 },
        ],
        [
          "[data-hero-entry='trust']",
          { opacity: [0.9, 1], y: [6, 0] },
          { at: 0.8, duration: 0.35 },
        ],
      ],
      {
        defaultTransition: { ease: [0.19, 1, 0.22, 1] },
        onComplete: () => {
          entranceFinished.current = true;
        },
      }
    );

    return () => timeline.stop();
  }, [animate, reduceMotion]);

  return (
    <div className="no-print">
      <LandingSectionNav />
      {/* BANDA 1: HERO DINÁMICO OSCURO (#0B1B3A) CON RETRATO DOCUMENTAL PERUANO */}
      <section
        ref={scope}
        id="inicio"
        aria-label="Presentación principal de Rumbo Vocacional"
        className="relative scroll-mt-24 overflow-hidden bg-[#071228] text-white"
      >
        <motion.div
          aria-hidden="true"
          style={{ y: upperGlowY }}
          className="pointer-events-none absolute -top-36 right-[8%] h-[34rem] w-[34rem] rounded-full bg-[#16A34A]/[0.08] blur-[120px]"
        />
        <motion.div
          aria-hidden="true"
          style={{ y: lowerGlowY }}
          className="pointer-events-none absolute -bottom-52 -left-48 h-[34rem] w-[34rem] rounded-full bg-[#F25C1F]/[0.08] blur-[140px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] opacity-70 sm:block"
        >
          <svg
            viewBox="0 0 900 760"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            <motion.g style={{ y: routeY, opacity: routeOpacity }}>
              <path
                d="M120 710 C 365 590, 110 470, 390 360 S 565 200, 820 48"
                fill="none"
                stroke="#CBD5E1"
                strokeOpacity="0.13"
                strokeWidth="1.5"
                strokeDasharray="3 10"
              />
              <path
                data-hero-entry="route-path"
                d="M170 730 C 410 605, 170 490, 435 380 S 620 215, 850 82"
                fill="none"
                stroke="#F25C1F"
                strokeOpacity="0.34"
                strokeWidth="2"
                className="opacity-0 motion-reduce:opacity-100"
              />
              <circle cx="170" cy="730" r="5" fill="#F25C1F" />
              <circle cx="435" cy="380" r="4" fill="#16A34A" />
              <circle cx="850" cy="82" r="5" fill="#F25C1F" />
            </motion.g>
          </svg>
        </div>

        <div ref={scrollTarget} className="@container w-full">
          <div
            className={`relative z-10 mx-auto grid w-full max-w-[96rem] grid-cols-1 items-center gap-x-[clamp(2rem,4vw,4rem)] gap-y-4 px-[clamp(1rem,3vw,2.5rem)] pt-[clamp(1.5rem,4vw,3.25rem)] pb-[clamp(2.5rem,4vw,3.75rem)] ${
              isAgentOpen
                ? "@min-[76rem]:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]"
                : "@min-[66rem]:grid-cols-[minmax(0,1.05fr)_minmax(22rem,0.95fr)]"
            }`}
          >
            <div className="min-w-0">
              {/* Selector de audiencia con píldora elástica */}
              <div
                role="group"
                aria-label="Elige tu vista"
                data-hero-entry="selector"
                className="grid w-full max-w-[30rem] grid-cols-2 gap-1.5 border-b border-white/20 bg-white/[0.035] p-1.5 sm:rounded-xl sm:border sm:p-1"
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
                      aria-pressed={active}
                      onClick={() => onAudienceChange(id)}
                      className={`relative inline-flex min-h-12 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-center text-[clamp(0.75rem,2vw,0.875rem)] font-bold leading-tight transition-[color,transform] duration-150 ease-[cubic-bezier(0.19,1,0.22,1)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] sm:gap-2 sm:px-4 ${
                        active ? "text-[#071228]" : "text-[#CBD5E1] hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="hero-audience-pill"
                          transition={
                            reduceMotion
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 420, damping: 32 }
                          }
                          className="absolute inset-0 rounded-md bg-[#F25C1F] shadow-[0_5px_16px_-8px_rgba(242,92,31,0.85)]"
                          aria-hidden="true"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="relative z-10 min-w-0">{label}</span>
                    </button>
                  );
                })}
              </div>

              <motion.div
                layout={!reduceMotion}
                transition={{
                  layout: { type: "spring", stiffness: 380, damping: 38 },
                }}
              >
                <motion.div
                  key={audience}
                  initial={{ opacity: 0.92, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.3,
                    ease: [0.19, 1, 0.22, 1],
                  }}
                >
                  <h1
                    data-hero-entry="title"
                    className="mt-6 max-w-[20ch] text-[clamp(2.625rem,5.2vw,4.75rem)] font-black leading-[1.02] tracking-[-0.055em] text-white"
                  >
                    {audience === "estudiante" ? (
                      <>
                        Explora{" "}
                        <span className="text-[#FDBA74]">3 caminos</span> reales
                        para empezar, con información clara.
                      </>
                    ) : (
                      <>
                        <span className="text-[#FDBA74]">Acompaña el futuro</span>{" "}
                        de tu hijo entendiendo el mercado actual.
                      </>
                    )}
                  </h1>

                  <p
                    data-hero-entry="description"
                    className="mt-4 max-w-[54ch] border-l-2 border-[#F25C1F]/70 pl-4 text-[clamp(1rem,1.55vw,1.1875rem)] leading-relaxed text-[#CBD5E1]"
                  >
                    {audience === "estudiante"
                      ? "Explora tus intereses y fortalezas en 4–5 min, sin registro. Compara opciones universitarias y técnicas de 3 años con costos referenciales en soles y actividades prácticas gratuitas."
                      : `Revisa la demanda formal en Perú, qué habilidades globales cambian al 2030 y compara costos referenciales en soles (${publicCareersCount} de ${totalCareers} opciones del catálogo tienen modalidad pública sin pensión mensual).`}
                  </p>
                </motion.div>
              </motion.div>

              <div className="mt-6 flex flex-col gap-3 @min-[32rem]:flex-row @min-[32rem]:items-center">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={onStartExploration}
                  className="group w-full whitespace-normal border-b-[3px] border-[#B83B0B] text-center shadow-[0_14px_26px_-22px_rgba(242,92,31,0.75)] transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 @min-[32rem]:w-auto"
                >
                  <span>
                    {audience === "estudiante"
                      ? "Empezar gratis (4–5 min)"
                      : "Hacer el recorrido en familia"}
                  </span>
                  <Zap
                    className="h-5 w-5 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    aria-hidden="true"
                  />
                </Button>

                <Button
                  variant="outlineDark"
                  size="lg"
                  onClick={onOpenExplorer}
                  className="group w-full whitespace-normal border-b-2 border-b-white/35 text-center transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[2px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 @min-[32rem]:w-auto"
                >
                  <Search
                    className="h-5 w-5 transition-transform duration-150 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    aria-hidden="true"
                  />
                  <span>Explorar {totalCareers} carreras</span>
                </Button>
              </div>
            </div>

          {/* Escena documental y tarjeta flotante dinámica (Estudiante vs. Familia) */}
          <HeroVisualShowcase
            audience={audience}
            isAgentOpen={isAgentOpen}
            publicCareersCount={publicCareersCount}
            totalCareers={totalCareers}
          />
            <div
              className={`grid grid-cols-1 gap-x-4 gap-y-2 border-t border-white/15 pt-4 text-[clamp(0.875rem,1.5vw,1rem)] font-medium text-[#CBD5E1] @min-[32rem]:grid-cols-2 @min-[60rem]:grid-cols-3 ${
                isAgentOpen
                  ? "@min-[76rem]:col-span-2"
                  : "@min-[66rem]:col-span-2"
              }`}
              data-hero-entry="trust"
            >
              <span className="inline-flex min-w-0 items-start gap-2">
                <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Sin registro ni contraseñas
              </span>
              <span className="inline-flex min-w-0 items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Datos oficiales MINEDU &amp; SUNEDU
              </span>
              <span className="inline-flex min-w-0 items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                Costos en Soles (S/)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PUENTE FLOTANTE DE MÉTRICAS CON CONTADORES ANIMADOS */}
      <section
        aria-label="Cifras principales de Rumbo"
        className="relative z-20 -mt-6 border-y border-[#E2E8F0] bg-white px-[clamp(1rem,3vw,2.5rem)] pt-16 pb-4 sm:pt-16 sm:pb-5"
      >
        <motion.div aria-hidden="true" style={{ opacity: statsBridgeOpacity }} className="pointer-events-none absolute inset-x-0 -top-8 h-8 bg-gradient-to-b from-[#071228] via-[#071228]/40 to-white motion-reduce:hidden" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-8 hidden h-8 bg-gradient-to-b from-[#071228] via-[#071228]/40 to-white motion-reduce:block" />
        <div className="mx-auto grid w-full max-w-[96rem] grid-cols-1 gap-4 divide-y divide-[#E2E8F0] md:grid-cols-3 md:gap-0 md:divide-x md:divide-y-0">
            <motion.div
              initial={{ opacity: 0.9, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                ease: [0.19, 1, 0.22, 1],
              }}
              className="flex flex-col items-center px-4 py-3 text-center"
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
              initial={{ opacity: 0.9, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : 0.15,
                ease: [0.19, 1, 0.22, 1],
              }}
              className="flex flex-col items-center px-4 py-3 text-center"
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
              initial={{ opacity: 0.9, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : 0.3,
                ease: [0.19, 1, 0.22, 1],
              }}
              className="flex flex-col items-center px-4 py-3 text-center"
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
              className="group w-full whitespace-normal text-center transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[2px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0 sm:w-auto sm:whitespace-nowrap"
            >
              <span>Comenzar exploración vocacional</span>
              <ArrowRight
                className="h-5 w-5 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
