"use client";

import React from "react";
import {
  Briefcase,
  Check,
  Eye,
  Globe2,
  Plus,
  TrendingUp,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface CatalogCareerCardProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  isSelected: boolean;
  onOpenDetail: () => void;
  onToggleCompare: () => void;
}

export function CatalogCareerCard({
  item,
  isComparing,
  isSelected,
  onOpenDetail,
  onToggleCompare,
}: CatalogCareerCardProps) {
  const c = item.career;
  const isTech = c.tipo === "Programa técnico";
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-[18px] border-2 bg-white shadow-[0_6px_22px_-10px_rgba(11,27,58,0.12)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg ${
        isSelected
          ? theme.selectedBorder
          : isComparing
            ? "border-[#16A34A] ring-2 ring-[#16A34A]/20"
            : `border-[#CBD5E1] ${theme.cardHoverBorder}`
      }`}
    >
      {/* Cabecera tintada limpia por área (respeta el radio del borde sin cortes) */}
      <div
        className={`flex items-center justify-between gap-2.5 px-4 py-3 ${theme.headerTint}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${theme.iconBox}`}
          >
            <CareerAreaIcon area={c.area} className="h-4 w-4" />
          </span>
          <span className="flex min-w-0 items-center gap-1.5 text-xs font-extrabold text-[#0B1B3A]">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${theme.dotColor}`}
              aria-hidden="true"
            />
            <span className="truncate">{c.area}</span>
          </span>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-extrabold ${
            isTech
              ? "border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]"
              : "border-[#CBD5E1] bg-white text-[#0B1B3A]"
          }`}
        >
          {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="text-lg font-extrabold leading-snug text-[#0B1B3A]">
            {c.nombre}
          </h3>

          {/* Bloque financiero + señal de demanda */}
          <div className="mt-3 space-y-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#475569]">Costo ref.:</span>
              <span
                className={`text-right font-extrabold tabular-nums ${
                  cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                }`}
              >
                {cost.chipText}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-[#475569]">Ingreso inicial*:</span>
              <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                {salary.label}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-1.5">
              <span className="inline-flex items-center gap-1 font-semibold text-[#475569]">
                <TrendingUp className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                <span>Demanda 2030:</span>
              </span>
              <span className="text-right font-extrabold text-[#15803D]">
                {market.senialCorta2030}
              </span>
            </div>
          </div>

          {/* 2 indicadores clave de carrera: Independencia + Exterior */}
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-2">
              <span className="flex items-center gap-1 font-semibold text-[#475569]">
                <Briefcase className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                <span>Independencia</span>
              </span>
              <p className="mt-0.5 font-extrabold text-[#0B1B3A]">
                {market.nivelIndependencia.nivel}
              </p>
            </div>
            <div className="rounded-xl border border-[#E2E8F0] bg-white px-2.5 py-2">
              <span className="flex items-center gap-1 font-semibold text-[#475569]">
                <Globe2 className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                <span>Exterior / remoto</span>
              </span>
              <p className="mt-0.5 truncate font-extrabold text-[#0B1B3A]">
                {market.proyeccionExterior.nivel.split(" ")[0]}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
          <button
            type="button"
            onClick={onOpenDetail}
            className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-[#0B1B3A]/25 border-b-[3px] bg-white px-3 py-1.5 text-sm font-extrabold text-[#0B1B3A] transition-all hover:border-[#0B1B3A] hover:bg-[#EEF2F8] active:translate-y-[1px]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Ver ficha</span>
          </button>
          <button
            type="button"
            aria-pressed={isComparing}
            onClick={onToggleCompare}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl border-b-[3px] px-3.5 py-1.5 text-sm font-extrabold transition-all active:translate-y-[1px] ${
              isComparing
                ? "border-[#15803D] bg-[#16A34A] text-white"
                : "border-[#061024] bg-[#0B1B3A] text-white hover:bg-[#162C59]"
            }`}
          >
            {isComparing ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Listo</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Comparar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
