"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  CheckCircle2,
  Home,
  ShieldCheck,
  Wallet,
  Waypoints,
} from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface HeroVisualShowcaseProps {
  audience: AudienceMode;
  isAgentOpen?: boolean;
  publicCareersCount: number;
  totalCareers: number;
}

const INFO_ROW_INTERACTION =
  "transition-colors duration-150 ease-out motion-reduce:transition-none [@media(hover:hover)]:hover:bg-white/[0.035]";

export function HeroVisualShowcase({
  audience,
  isAgentOpen = false,
  publicCareersCount,
  totalCareers,
}: HeroVisualShowcaseProps) {
  const isStudent = audience === "estudiante";
  const reduceMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const isFrameInView = useInView(frameRef, { amount: 0.05 });
  const { scrollYProgress: frameScrollProgress } = useScroll({
    target: frameRef,
    offset: ["start end", "end start"],
  });
  const [canTrackHover, setCanTrackHover] = useState(false);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 150, damping: 24, mass: 0.5 });
  const springY = useSpring(pointerY, { stiffness: 150, damping: 24, mass: 0.5 });
  const photoX = useTransform(springX, [-1, 1], [-6, 6]);
  const photoY = useTransform(springY, [-1, 1], [-5, 5]);
  const photoDepthY = useTransform(
    frameScrollProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [0, -7]
  );
  const canTrackPointer =
    canTrackHover && isFrameInView && !reduceMotion;
  const photoMask = {
    maskImage: "linear-gradient(180deg, #000 0%, #000 70%, transparent 100%)",
    WebkitMaskImage:
      "linear-gradient(180deg, #000 0%, #000 70%, transparent 100%)",
  };

  useEffect(() => {
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updateHoverCapability = () => setCanTrackHover(hoverQuery.matches);
    updateHoverCapability();
    hoverQuery.addEventListener("change", updateHoverCapability);

    return () => hoverQuery.removeEventListener("change", updateHoverCapability);
  }, []);

  useEffect(() => {
    if (canTrackPointer) return;
    pointerX.set(0);
    pointerY.set(0);
  }, [canTrackPointer, pointerX, pointerY]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!canTrackPointer || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;

    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
  };

  const resetPointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      className={`relative mx-auto w-full min-w-0 ${
        isAgentOpen
          ? "max-w-[42rem] @min-[76rem]:max-w-[46rem]"
          : "max-w-[46rem]"
      }`}
    >
      <div className="relative w-full pb-7 sm:pb-8">
        {/* Escena documental persistente con crossfade suave (cero parpadeo a vacío) */}
        <div
          aria-hidden="true"
          className="absolute inset-2 translate-x-3 translate-y-3 rounded-[2rem_6rem_2rem_2rem] border border-[#F25C1F]/45"
        />
        <div
          ref={frameRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
          className="group/photo relative h-[clamp(20rem,80vw,32rem)] overflow-hidden rounded-[2rem_6rem_2rem_2rem] bg-[#0B1B3A] shadow-[0_32px_70px_-38px_rgba(2,8,23,0.9)] [clip-path:polygon(0_0,100%_0,100%_92%,94%_100%,6%_100%,0_94%)] sm:h-[clamp(24rem,42vw,36rem)]"
        >
          <div
            data-hero-entry="photo"
            className="absolute inset-0 overflow-hidden [clip-path:inset(0_0_7%_0)] motion-reduce:[clip-path:inset(0)]"
          >
            <motion.div
              className="absolute inset-0"
              style={{ y: photoDepthY }}
            >
              <motion.img
                src="/images/stitch/hero-student-portrait.png"
                alt="Estudiante peruana de secundaria explorando opciones vocacionales en un campus moderno"
                aria-hidden={!isStudent}
                style={{ ...photoMask, x: photoX, y: photoY }}
                className={`absolute inset-0 h-full w-full scale-[1.025] object-cover object-[center_18%] transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover/photo:scale-[1.04] motion-reduce:group-hover/photo:scale-[1.025] ${
                  isStudent ? "opacity-100" : "opacity-0"
                }`}
              />
              <motion.img
                src="/images/stitch/family-table.png"
                alt="Familia peruana conversando en la mesa sobre opciones de estudio y presupuesto en soles"
                aria-hidden={isStudent}
                style={{ ...photoMask, x: photoX, y: photoY }}
                className={`absolute inset-0 h-full w-full scale-[1.025] object-cover object-[center_18%] transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover/photo:scale-[1.04] motion-reduce:group-hover/photo:scale-[1.025] ${
                  isStudent ? "opacity-0" : "opacity-100"
                }`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071228]/75 via-[#071228]/12 to-transparent"
              />
              <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] items-center gap-2 border-l-2 border-[#F25C1F] bg-[#071228]/75 px-3 py-1.5 text-[clamp(0.75rem,2vw,0.875rem)] font-bold text-white shadow-md">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isStudent ? "bg-[#16A34A]" : "bg-[#F25C1F]"
                  }`}
                />
                <span>
                  {isStudent ? "15 a 17 años · Perú" : "Conversación en casa · S/"}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Panel de información integrado con el borde inferior de la fotografía */}
        <motion.div
          layout={!reduceMotion}
          transition={{
            layout: { type: "spring", stiffness: 380, damping: 38 },
          }}
          className="relative z-10 -mt-20 mr-auto w-[calc(100%-0.75rem)] border-l-2 border-[#F25C1F] bg-[#071228]/95 px-[clamp(0.875rem,2.5vw,1.25rem)] pb-[clamp(0.875rem,2.5vw,1.25rem)] pt-4 shadow-[0_18px_36px_-28px_rgba(2,8,23,0.8)] [clip-path:polygon(0_0,100%_0,96%_100%,0_100%)] sm:w-[94%]"
        >
          <motion.div
            key={audience}
            initial={{ opacity: 0.92, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: [0.19, 1, 0.22, 1],
            }}
            className="flex flex-col"
          >
            {isStudent ? (
              <>
                <div data-hero-entry="panel-header" className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Waypoints className="h-5 w-5 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                    <span className="min-w-0 text-sm font-extrabold text-white">
                      Tus 3 rutas reversibles
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-extrabold uppercase tracking-[0.14em] text-[#86EFAC]">
                    Ejemplo
                  </span>
                </div>

                <div className="grid">
                  <div data-hero-entry="panel-row-1" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-white/15 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="min-w-0 border-l-2 border-white/45 pl-3">
                      <p className="break-words text-sm font-bold leading-snug text-white">
                        Plan A · Ingeniería de Sistemas
                      </p>
                      <p className="text-xs leading-relaxed text-[#CBD5E1]">
                        Universitaria · 5 años
                      </p>
                    </div>
                    <span className="max-w-[8rem] shrink-0 bg-[#F0FDF4] px-2 py-1 text-center text-xs font-extrabold leading-tight tabular-nums text-[#15803D]">
                      Pública S/ 0
                    </span>
                  </div>
                  <div data-hero-entry="panel-row-2" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-white/15 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="min-w-0 border-l-2 border-[#16A34A] pl-3">
                      <p className="break-words text-sm font-bold leading-snug text-white">
                        Plan B · Desarrollo de Software
                      </p>
                      <p className="text-xs leading-relaxed text-[#CBD5E1]">Técnica · 3 años</p>
                    </div>
                    <span className="max-w-[8rem] shrink-0 text-right text-xs font-extrabold leading-tight text-[#86EFAC]">
                      Ingreso rápido
                    </span>
                  </div>
                  <div data-hero-entry="panel-row-3" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="min-w-0 border-l-2 border-[#F25C1F] pl-3">
                      <p className="break-words text-sm font-bold leading-snug text-white">
                        Plan C · Diseño y Desarrollo Web
                      </p>
                      <p className="text-xs leading-relaxed text-[#CBD5E1]">
                        Exploratoria · 3 años
                      </p>
                    </div>
                    <span className="max-w-[8rem] shrink-0 text-right text-xs font-extrabold leading-tight text-[#FDBA74]">
                      Explorar
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div data-hero-entry="panel-header" className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <Wallet className="h-5 w-5 shrink-0 text-[#FDBA74]" aria-hidden="true" />
                    <span className="min-w-0 text-sm font-extrabold text-white">
                      Presupuesto real en Soles
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FDBA74]">
                    Modo Familia
                  </span>
                </div>

                <div className="grid">
                  <div data-hero-entry="panel-row-1" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-white/15 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="flex min-w-0 items-start gap-2 border-l-2 border-[#16A34A] pl-3">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#4ADE80]"
                        aria-hidden="true"
                      />
                      <p className="min-w-0 break-words text-xs font-bold leading-snug text-white">
                        Oferta pública S/ 0 disponible
                      </p>
                    </div>
                    <span className="shrink-0 bg-[#F0FDF4] px-2 py-1 text-xs font-extrabold tabular-nums text-[#15803D]">
                      {publicCareersCount} de {totalCareers}
                    </span>
                  </div>
                  <div data-hero-entry="panel-row-2" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-white/15 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="flex min-w-0 items-start gap-2 border-l-2 border-[#D97706] pl-3">
                      <Home
                        className="h-4 w-4 shrink-0 text-[#FDBA74]"
                        aria-hidden="true"
                      />
                      <p className="min-w-0 break-words text-xs font-bold leading-snug text-white">
                        Alerta de mudanza regional
                      </p>
                    </div>
                    <span className="shrink-0 bg-[#FFFBEB] px-2 py-1 text-xs font-extrabold tabular-nums text-[#92400E]">
                      ~S/ 1,260/mes
                    </span>
                  </div>
                  <div data-hero-entry="panel-row-3" className={`grid min-h-[58px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3 ${INFO_ROW_INTERACTION}`}>
                    <div className="flex min-w-0 items-start gap-2 border-l-2 border-white/45 pl-3">
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-[#60A5FA]"
                        aria-hidden="true"
                      />
                      <p className="min-w-0 break-words text-xs font-bold leading-snug text-white">
                        Licenciamiento SUNEDU / MINEDU
                      </p>
                    </div>
                    <span className="shrink-0 text-right text-xs font-extrabold text-[#CBD5E1]">
                      WhatsApp / PDF
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
