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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, delay: index * 0.05 }}
      className="flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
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
          <span className="truncate text-xs font-medium text-[#64748B]">
            {c.area}
          </span>
        </div>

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

        {/* 3 datos clave en lista limpia (sin sobrecarga de pills) */}
        <dl className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Duración</span>
            </dt>
            <dd className="font-semibold text-[#0F172A]">
              {c.duracion_anios} años ({isTech ? "Técnica" : "Univ."})
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
              <Wallet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Costo ref.</span>
            </dt>
            <dd
              className={`font-semibold tabular-nums ${
                cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
              }`}
            >
              {cost.chipText}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
              <Briefcase className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sueldo inicial*</span>
            </dt>
            <dd className="font-semibold tabular-nums text-[#0F172A]">
              {salary.label}
            </dd>
          </div>
        </dl>

        {/* Explicación breve */}
        <p className="line-clamp-3 text-sm leading-relaxed text-[#475569]">
          {cleanUiCopy(ruta.porQueEncaja)}
        </p>
      </div>

      {/* CTA limpio */}
      <div className="mt-5 pt-2">
        <Button
          variant="primary"
          size="sm"
          className="w-full"
          onClick={() => onViewRoute(ruta)}
        >
          <span>Ver ruta</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </motion.article>
  );
}
