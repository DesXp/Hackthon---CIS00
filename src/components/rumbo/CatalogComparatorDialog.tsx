"use client";

import React from "react";
import { Scale, X } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface CatalogComparatorDialogProps {
  items: CatalogExplorerItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: (id: string) => void;
}

const AI_LABELS: Record<CatalogExplorerItem["nivelTransformacion"], string> = {
  alta: "Alta transformación IA",
  "media-alta": "Transformación media-alta",
  media: "Transformación moderada",
  "baja-media": "Alta ventaja presencial",
};

export function CatalogComparatorDialog({
  items,
  open,
  onOpenChange,
  onRemove,
}: CatalogComparatorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[calc(100%-1.5rem)] max-w-5xl overflow-y-auto p-6 sm:max-w-5xl sm:p-8">
        <div className="pr-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B3A] text-[#F25C1F]">
              <Scale className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <DialogTitle className="text-2xl font-extrabold text-[#0B1B3A]">
                Comparador de Carreras ({items.length})
              </DialogTitle>
              <DialogDescription className="text-sm text-[#475569]">
                Compara lado a lado duración, costos en soles, sueldos referenciales e impacto de la IA en Perú.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E2E8F0]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="w-40 px-4 py-4 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                  Criterio
                </th>
                {items.map((item) => (
                  <th key={item.career.id} className="px-4 py-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CareerAreaIcon
                          area={item.career.area}
                          className="h-9 w-9 shrink-0"
                        />
                        <div>
                          <p className="text-base font-extrabold text-[#0B1B3A]">
                            {item.career.nombre}
                          </p>
                          <p className="text-xs font-semibold text-[#475569]">
                            {item.career.area}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Quitar ${item.career.nombre} del comparador`}
                        onClick={() => onRemove(item.career.id)}
                        className="cursor-pointer rounded-lg p-1 text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E8F0] bg-white">
              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Modalidad y duración
                </td>
                {items.map((item) => {
                  const isTech = item.career.tipo === "Programa técnico";
                  return (
                    <td key={item.career.id} className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          isTech
                            ? "bg-[#F0FDF4] text-[#15803D]"
                            : "bg-[#EEF2F8] text-[#0B1B3A]"
                        }`}
                      >
                        {item.career.duracion_anios} años · {item.career.tipo}
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Costo mensual (S/)
                </td>
                {items.map((item) => {
                  const cost = getCareerCostInfo(
                    item.career.pension_mensual_min_soles_ref,
                    item.career.pension_mensual_max_soles_ref
                  );
                  return (
                    <td key={item.career.id} className="px-4 py-3.5">
                      <p
                        className={`font-extrabold ${
                          cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                        }`}
                      >
                        {cost.publicBadge}
                      </p>
                      <p className="text-xs tabular-nums text-[#475569]">
                        {cost.privateDetail}
                      </p>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Sueldo inicial ref.*
                </td>
                {items.map((item) => {
                  const salary = getCareerSalaryRange(item.career.id);
                  return (
                    <td
                      key={item.career.id}
                      className="px-4 py-3.5 font-extrabold tabular-nums text-[#0B1B3A]"
                    >
                      {salary.label}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Impacto IA (2026–2030)
                </td>
                {items.map((item) => (
                  <td key={item.career.id} className="px-4 py-3.5">
                    <p className="font-bold text-[#0F172A]">
                      {AI_LABELS[item.nivelTransformacion]}
                    </p>
                    {item.habilidadesHumanas[0] && (
                      <p className="mt-1 text-xs text-[#475569]">
                        Clave humana: {item.habilidadesHumanas[0]}
                      </p>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Salidas laborales
                </td>
                {items.map((item) => (
                  <td
                    key={item.career.id}
                    className="px-4 py-3.5 text-xs leading-relaxed text-[#475569]"
                  >
                    {item.career.salidas_laborales.join(" · ")}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-4 py-3.5 font-bold text-[#475569]">
                  Cursos clave
                </td>
                {items.map((item) => (
                  <td
                    key={item.career.id}
                    className="px-4 py-3.5 text-xs leading-relaxed text-[#475569]"
                  >
                    {item.career.cursos_relacionados.join(", ")}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-xs text-[#475569]">
          *Sueldos iniciales referenciales en Perú (MTPE / Mi Carrera). Pensiones referenciales del catálogo oficial MINEDU / SUNEDU.
        </p>
      </DialogContent>
    </Dialog>
  );
}
