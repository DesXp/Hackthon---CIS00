"use client";

import React from "react";
import { AnimatePresence, motion } from "motion/react";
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
  publicCareersCount: number;
  totalCareers: number;
}

export function HeroVisualShowcase({
  audience,
  publicCareersCount,
  totalCareers,
}: HeroVisualShowcaseProps) {
  const isStudent = audience === "estudiante";

  return (
    <div className="relative flex flex-col items-center lg:col-span-5">
      <AnimatePresence mode="wait">
        <motion.div
          key={audience}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="group relative w-full max-w-md pb-12 lg:pb-8"
        >
          {/* Escena documental dinámica según audiencia */}
          <div className="relative overflow-hidden rounded-[22px] border border-white/20 bg-[#071228] shadow-2xl">
            <img
              src={
                isStudent
                  ? "/images/stitch/hero-student-portrait.png"
                  : "/images/stitch/family-table.png"
              }
              alt={
                isStudent
                  ? "Estudiante peruana de secundaria explorando opciones vocacionales en un campus moderno"
                  : "Familia peruana conversando en la mesa sobre opciones de estudio y presupuesto en soles"
              }
              className="h-[360px] w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105 sm:h-[430px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#071228]/95 via-[#071228]/30 to-transparent"
            />
            <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0B1B3A]/80 px-3.5 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-md">
              <span
                className={`h-2 w-2 rounded-full ${
                  isStudent ? "bg-[#16A34A]" : "bg-[#F25C1F]"
                }`}
              />
              <span>
                {isStudent ? "15 a 17 años · Perú" : "Conversación en casa · S/"}
              </span>
            </div>
          </div>

          {/* Tarjeta flotante glassmorphism sincronizada con el switch */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.08 }}
            className="relative -mt-20 mx-3 rounded-[20px] border border-white/20 bg-[#0A1835]/92 p-4 shadow-2xl backdrop-blur-xl sm:mx-4 sm:p-5"
          >
            {isStudent ? (
              <>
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
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan A · Ingeniería de Sistemas
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Universitaria · 5 años</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#F0FDF4] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#15803D]">
                      Pública S/ 0
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan B · Desarrollo de Software
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Técnica · 3 años</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#16A34A] px-2.5 py-1 text-xs font-extrabold text-white">
                      Ingreso rápido
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 transition-colors hover:bg-white/10">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        Plan C · Diseño y Desarrollo Web
                      </p>
                      <p className="text-xs text-[#CBD5E1]">Exploratoria · 3 años</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#F25C1F] px-2.5 py-1 text-xs font-extrabold text-white">
                      Explorar
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F25C1F]/25 text-[#FDBA74]">
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-extrabold text-white">
                      Presupuesto real en Soles
                    </span>
                  </div>
                  <span className="rounded-full bg-[#F25C1F] px-2.5 py-0.5 text-xs font-bold text-white">
                    Modo Familia
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ADE80]" aria-hidden="true" />
                      <p className="truncate text-xs font-bold text-white">
                        Oferta pública S/ 0 disponible
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#F0FDF4] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#15803D]">
                      {publicCareersCount} de {totalCareers}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Home className="h-4 w-4 shrink-0 text-[#FDBA74]" aria-hidden="true" />
                      <p className="truncate text-xs font-bold text-white">
                        Alerta de mudanza regional
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#FFFBEB] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#92400E]">
                      ~S/ 1,260/mes
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                      <p className="truncate text-xs font-bold text-white">
                        Checklist licenciamiento SUNEDU/MINEDU
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-white">
                      WhatsApp / PDF
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
