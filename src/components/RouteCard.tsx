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
      className="flex flex-col justify-between rounded-[20px] border border-[#E2E8F0] bg-white p-6 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-shadow hover:shadow-[0_14px_32px_-10px_rgba(11,27,58,0.14)]"
    >
      <div>
        {/* Fila superior: Plan A/B/C con color fijo + Área */}
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant={
              theme.key === "A"
                ? "solidBrand"
                : theme.key === "B"
                  ? "solidSuccess"
                  : "solidAccent"
            }
            className="whitespace-nowrap"
          >
            {theme.shortTitle} · {theme.subtitle}
          </Badge>
          <span className="text-sm font-semibold text-[#475569]">{c.area}</span>
        </div>

        {/* Ícono grande temático + Nombre de la carrera en 24px */}
        <div className="mt-5 flex items-start gap-4">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}
          >
            <CareerAreaIcon area={c.area} className="h-7 w-7" />
          </span>
          <h3 className="text-[24px] font-extrabold leading-tight text-[#0F172A]">
            {c.nombre}
          </h3>
        </div>

        {/* 3 chips claros y consistentes: duración, costo real y sueldo ref. */}
        <div className="mt-5 flex flex-col gap-2.5">
          <StatChip
            icon={<Clock className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={`${c.duracion_anios} años · ${isTech ? "Programa técnico" : "Universitaria"}`}
            variant="brand"
            className="w-fit"
          />

          <StatChip
            icon={<Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={cost.chipText}
            variant={cost.hasPublic ? "success" : "neutral"}
            className="w-fit"
          />

          <StatChip
            icon={<Briefcase className="h-4 w-4 shrink-0" aria-hidden="true" />}
            label={`Sueldo ref. ${salary.label}`}
            variant="neutral"
            className="w-fit"
          />
        </div>

        {/* Resumen humano breve en 16px */}
        <p className="mt-5 line-clamp-3 text-base leading-relaxed text-[#475569]">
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
