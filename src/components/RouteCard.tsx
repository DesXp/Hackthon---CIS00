"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Briefcase, Clock, Wallet } from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatChip } from "@/components/rumbo/StatChip";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

export function formatPension(min: number, max: number): string {
  return getCareerCostInfo(min, max).tableText;
}

interface RouteCardProps {
  ruta: RutaRecomendada;
  index?: number;
  onViewRoute: (ruta: RutaRecomendada) => void;
}

export function RouteCard({ ruta, index = 0, onViewRoute }: RouteCardProps) {
  const c = ruta.datosOficialesCsv;
  const theme = getPlanTheme(ruta.rol);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(ruta.carreraId);
  const isTech = c.tipo === "Programa técnico";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
      className="flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-shadow hover:shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)]"
    >
      <div className="min-w-0">
        {/* Fila superior: Plan A/B/C con color fijo + Área */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <Badge
            variant={
              theme.key === "A"
                ? "solidBrand"
                : theme.key === "B"
                  ? "solidSuccess"
                  : "solidAccent"
            }
          >
            {theme.shortTitle} · {theme.subtitle}
          </Badge>
          <span className="truncate text-xs font-semibold text-[#475569]">{c.area}</span>
        </div>

        {/* Ícono temático + Nombre de la carrera */}
        <div className="mt-4 flex items-start gap-3">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}
          >
            <CareerAreaIcon area={c.area} className="h-6 w-6" />
          </span>
          <h3 className="min-w-0 break-words text-lg font-extrabold leading-snug text-[#0F172A] sm:text-xl">
            {c.nombre}
          </h3>
        </div>

        {/* 3 chips claros y consistentes: duración, costo real y sueldo ref. */}
        <div className="mt-4 flex flex-col gap-2">
          <StatChip
            icon={<Clock className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={`${c.duracion_anios} años · ${isTech ? "Programa técnico" : "Universitaria"}`}
            variant="brand"
            className="max-w-full"
          />

          <StatChip
            icon={<Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={cost.chipText}
            variant={cost.hasPublic ? "success" : "neutral"}
            className="max-w-full"
          />

          <StatChip
            icon={<Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={`Sueldo ref. ${salary.label}`}
            variant="neutral"
            className="max-w-full"
          />
        </div>

        {/* Resumen humano breve */}
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#475569]">
          {cleanUiCopy(ruta.porQueEncaja)}
        </p>
      </div>

      {/* CTA táctil naranja consistente */}
      <div className="mt-6 pt-2">
        <Button
          variant="primary"
          className="w-full"
          onClick={() => onViewRoute(ruta)}
        >
          <span>Ver ruta</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
      </div>
    </motion.article>
  );
}
