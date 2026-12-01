"use client";

import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock,
  HelpCircle,
  Play,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

export function formatPension(min: number, max: number): string {
  return getCareerCostInfo(min, max).tableText;
}

interface RouteCardProps {
  ruta: RutaRecomendada;
  index?: number;
  whatIfBadge?: {
    label: string;
    tone?: "success" | "brand" | "warning";
  };
  isHighlighted?: boolean;
  challengeCompleted?: boolean;
  onViewRoute: (ruta: RutaRecomendada) => void;
  onTryChallenge?: (ruta: RutaRecomendada) => void;
}

export function RouteCard({
  ruta,
  index = 0,
  whatIfBadge,
  isHighlighted = false,
  challengeCompleted = false,
  onViewRoute,
  onTryChallenge,
}: RouteCardProps) {
  const [showWhy, setShowWhy] = useState(index === 0);
  const reduceMotion = useReducedMotion();
  const c = ruta.datosOficialesCsv;
  const theme = getPlanTheme(ruta.rol);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(ruta.carreraId);
  const isTech = c.tipo === "Programa técnico";
  const p = ruta.puntajeAuditable;
  const fitRatio = Math.max(0.28, Math.min(1, p.total / 100));
  const barColor =
    theme.key === "A"
      ? "bg-[#0B1B3A]"
      : theme.key === "B"
        ? "bg-[#16A34A]"
        : "bg-[#F25C1F]";

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.22, delay: reduceMotion ? 0 : index * 0.1 }}
      className={`flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md ${
        isHighlighted
          ? "border-[#16A34A] ring-2 ring-[#16A34A]/25"
          : "border-[#E2E8F0]"
      }`}
    >
      <div className="min-w-0 space-y-4">
        {/* Cabecera limpia: Plan + Área */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge
            variant={
              theme.key === "A"
                ? "solidBrand"
                : theme.key === "B"
                  ? "solidSuccess"
                  : "solidAccent"
            }
            className="text-xs font-semibold"
          >
            {theme.shortTitle}
          </Badge>
          <span className="truncate text-xs font-medium text-[#475569]">
            {c.area}
          </span>
        </div>

        {/* Etiqueta dinámica del simulador "¿Y si cambia tu realidad?" */}
        {whatIfBadge && (
          <motion.div
            key={whatIfBadge.label}
            initial={reduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              whatIfBadge.tone === "success"
                ? "bg-[#F0FDF4] text-[#15803D]"
                : whatIfBadge.tone === "warning"
                  ? "bg-[#FFFBEB] text-[#92400E]"
                  : "bg-[#EEF2F8] text-[#0B1B3A]"
            }`}
          >
            {whatIfBadge.label}
          </motion.div>
        )}

        {/* Ícono + Nombre de la carrera */}
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}
          >
            <CareerAreaIcon area={c.area} className="h-5 w-5" />
          </span>
          <h3 className="min-w-0 break-words text-lg font-bold leading-snug text-[#0F172A]">
            {c.nombre}
          </h3>
        </div>

        {/* Datos oficiales exigidos visibles de inmediato: Duración, Costo, Sueldo, Requisitos y Salidas */}
        <dl className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#475569]">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Duración</span>
            </dt>
            <dd className="font-semibold text-[#0F172A]">
              {c.duracion_anios} años ({isTech ? "Técnica" : "Univ."})
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#475569]">
              <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Costo ref.</span>
            </dt>
            <dd
              className={`text-right font-semibold tabular-nums ${
                cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
              }`}
            >
              {cost.chipText}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#475569]">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sueldo inicial*</span>
            </dt>
            <dd className="font-semibold tabular-nums text-[#0F172A]">
              {salary.label}
            </dd>
          </div>

          <div className="border-t border-[#E2E8F0] pt-2">
            <dt className="flex items-center gap-1.5 font-semibold text-[#0B1B3A]">
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-[#0B1B3A]" aria-hidden="true" />
              <span>Requisitos</span>
            </dt>
            <dd className="mt-0.5 leading-snug text-[#475569]">
              {c.requisitos}
            </dd>
          </div>

          <div className="border-t border-[#E2E8F0] pt-2">
            <dt className="flex items-center gap-1.5 font-semibold text-[#0B1B3A]">
              <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>Salidas laborales</span>
            </dt>
            <dd className="mt-0.5 leading-snug text-[#475569]">
              {c.salidas_laborales.slice(0, 3).join(" · ")}
            </dd>
          </div>
        </dl>

        {/* Explicación protagonista completa (sin recortar con line-clamp) */}
        <div className="rounded-xl border border-[#0B1B3A]/10 bg-[#EEF2F8]/65 p-3.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            ¿Por qué encaja contigo?
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
            {cleanUiCopy(ruta.porQueEncaja)}
          </p>
        </div>

        {/* Barra visual animada de ajuste (sin prometer certeza ni porcentajes absolutos) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#475569]">
            <span>Ajuste con tus respuestas</span>
            <span className="tabular-nums text-[#0B1B3A]">{p.total}/100 pts</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <motion.div
              initial={reduceMotion ? false : { scaleX: 0 }}
              animate={{ scaleX: fitRatio }}
              transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : 0.12 + index * 0.08,
                ease: [0.19, 1, 0.22, 1],
              }}
              style={{ transformOrigin: "left center" }}
              className={`h-full w-full rounded-full ${barColor}`}
            />
          </div>
        </div>

        {/* Botón "¿Por qué esta carrera?" con trazabilidad literal + desglose auditable */}
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
          <button
            type="button"
            onClick={() => setShowWhy((v) => !v)}
            aria-expanded={showWhy}
            className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold text-[#0B1B3A] hover:bg-[#EEF2F8]/60"
          >
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
              <span>Cómo llegué a esto</span>
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-150 ${
                showWhy ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {showWhy && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 border-t border-[#E2E8F0] px-3 py-2.5 text-xs">
                  <ul className="space-y-1 text-[#334155]">
                    {ruta.trazabilidad.slice(0, 3).map((reason) => (
                      <li key={reason} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                          aria-hidden="true"
                        />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="grid grid-cols-2 gap-1.5 border-t border-[#E2E8F0] pt-2 text-xs tabular-nums text-[#475569]">
                    <span>Afinidad: <strong>{p.riasec}/40</strong></span>
                    <span>Cursos: <strong>{p.notas}/25</strong></span>
                    <span>Intereses y fortalezas: <strong>{p.intereses}/20</strong></span>
                    <span>Presupuesto S/: <strong>{p.viabilidad}/15</strong></span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Acciones táctiles: Ver ruta + Prueba práctica de 60 segundos */}
      <div className="mt-5 flex flex-col gap-2 pt-2">
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          onClick={() => onViewRoute(ruta)}
        >
          <span>Ver ruta completa</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>

        {onTryChallenge && (
          <button
            type="button"
            onClick={() => onTryChallenge(ruta)}
            className={`inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all active:translate-y-[1px] ${
              challengeCompleted
                ? "border-[#16A34A]/40 bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
                : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0B1B3A] hover:border-[#0B1B3A] hover:bg-[#EEF2F8]"
            }`}
          >
            {challengeCompleted ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                <span>Caso real probado · Repetir</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#F25C1F]" aria-hidden="true" />
                <span>Probar caso real (60 s)</span>
              </>
            )}
          </button>
        )}
      </div>
    </motion.article>
  );
}
