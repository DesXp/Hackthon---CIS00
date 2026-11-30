"use client";

import React from "react";
import { Clock, GraduationCap, Plus, Scale, Wallet, Wrench, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";

const AI_SHORT_LABEL: Record<CatalogExplorerItem["nivelTransformacion"], string> = {
  alta: "Alta transf. IA",
  "media-alta": "Media-alta IA",
  media: "Moderada IA",
  "baja-media": "Alta ventaja presencial",
};

interface CatalogCompareGridProps {
  items: CatalogExplorerItem[];
  onRemove: (id: string) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onBackToExplore: () => void;
}

export function CatalogCompareGrid({
  items,
  onRemove,
  onOpenDetail,
  onBackToExplore,
}: CatalogCompareGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-10 text-center">
        <Scale className="mx-auto h-10 w-10 text-[#0B1B3A]" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-extrabold text-[#0B1B3A]">
          Aún no elegiste carreras para comparar
        </h3>
        <p className="mt-1 text-sm text-[#475569]">
          Toca <strong>+ Comparar</strong> en hasta 3 carreras del catálogo para verlas lado a lado al mismo nivel.
        </p>
        <div className="mt-5">
          <Button variant="primary" onClick={onBackToExplore}>
            Volver a explorar carreras
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {items.map((item) => {
        const c = item.career;
        const isTech = c.tipo === "Programa técnico";
        const cost = getCareerCostInfo(
          c.pension_mensual_min_soles_ref,
          c.pension_mensual_max_soles_ref
        );
        const salary = getCareerSalaryRange(c.id);

        return (
          <article
            key={c.id}
            className="flex flex-col justify-between overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-[0_6px_24px_-8px_rgba(11,27,58,0.1)]"
          >
            <div>
              <div className="flex items-start justify-between gap-2 bg-[#0B1B3A] p-5 text-white">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                    {c.area}
                  </span>
                  <h3 className="mt-1 text-xl font-extrabold text-white">
                    {c.nombre}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label={`Quitar ${c.nombre}`}
                  onClick={() => onRemove(c.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-[#CBD5E1] hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 p-5 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                    {isTech ? (
                      <Wrench className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                    ) : (
                      <GraduationCap className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                    )}
                    Duración
                  </span>
                  <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                    {c.duracion_anios} años ({isTech ? "Técnica" : "Univ."})
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                    <Wallet className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                    Costo mensual
                  </span>
                  <span
                    className={`text-right font-extrabold tabular-nums ${
                      cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                    }`}
                  >
                    {cost.chipText}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] p-3">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                    <Clock className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                    Ingreso inicial ref.
                  </span>
                  <span className="font-extrabold tabular-nums text-[#0B1B3A]">
                    {salary.label}
                  </span>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] p-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                    Impacto IA 2026–2030
                  </p>
                  <p className="mt-1 font-bold text-[#0B1B3A]">
                    {AI_SHORT_LABEL[item.nivelTransformacion]}
                  </p>
                  {item.habilidadesHumanas[0] && (
                    <p className="mt-1 text-xs text-[#475569]">
                      Clave: {item.habilidadesHumanas[0]}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                    Salidas laborales
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {c.salidas_laborales.join(" · ")}
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#E2E8F0] p-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => onOpenDetail(item)}
              >
                Ver ficha completa
              </Button>
            </div>
          </article>
        );
      })}

      {items.length < 3 && (
        <button
          type="button"
          onClick={onBackToExplore}
          className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]/50"
        >
          <Plus className="h-8 w-8 text-[#0B1B3A]" aria-hidden="true" />
          <span className="text-base font-extrabold text-[#0B1B3A]">
            Agregar otra carrera ({items.length}/3)
          </span>
          <span className="text-xs text-[#475569]">
            Compara una técnica de 3 años vs. universitaria
          </span>
        </button>
      )}
    </div>
  );
}
