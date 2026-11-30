"use client";

import React from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface CatalogCareerDetailProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  onStartGuided: () => void;
}

function getAiMeterConfig(nivel: CatalogExplorerItem["nivelTransformacion"]) {
  switch (nivel) {
    case "alta":
      return {
        label: "Alta transformación con IA",
        positionPct: 82,
        toneText: "text-[#B83B0B]",
        markerBg: "bg-[#F25C1F]",
        summary:
          "La IA acelera tareas repetitivas; destaca quien combina criterio humano y dominio de herramientas digitales.",
      };
    case "media-alta":
      return {
        label: "Transformación media-alta",
        positionPct: 65,
        toneText: "text-[#0B1B3A]",
        markerBg: "bg-[#0B1B3A]",
        summary:
          "Buen equilibrio entre herramientas tecnológicas y decisiones técnicas o creativas supervisadas.",
      };
    case "media":
      return {
        label: "Transformación moderada",
        positionPct: 45,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
        summary:
          "La IA apoya en documentación y análisis, mientras el trabajo presencial y humano sigue siendo central.",
      };
    default:
      return {
        label: "Alta ventaja humana presencial",
        positionPct: 24,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
        summary:
          "Alta resistencia a la automatización por interacción directa, campo o destreza práctica especializada.",
      };
  }
}

export function CatalogCareerDetail({
  item,
  isComparing,
  onToggleCompare,
  onStartGuided,
}: CatalogCareerDetailProps) {
  const aiMeter = getAiMeterConfig(item.nivelTransformacion);
  const cost = getCareerCostInfo(
    item.career.pension_mensual_min_soles_ref,
    item.career.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(item.career.id);

  return (
    <aside
      aria-label={`Detalle de ${item.career.nombre}`}
      className="overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] lg:sticky lg:top-20 lg:col-span-7"
    >
      <div className="bg-[#0B1B3A] p-6 text-white">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <CareerAreaIcon
              area={item.career.area}
              className="h-12 w-12 shrink-0 bg-white/15 text-white"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                {item.career.area}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-white">
                {item.career.nombre}
              </h3>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isComparing}
            onClick={() => onToggleCompare(item.career.id)}
            className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-extrabold transition-colors ${
              isComparing
                ? "border-[#16A34A] bg-[#16A34A] text-white"
                : "border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {isComparing ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>En comparador</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Comparar</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 font-bold tabular-nums text-white">
            <Clock className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
            {item.career.duracion_anios} años · {item.career.tipo}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold tabular-nums ${
              cost.hasPublic ? "bg-[#16A34A] text-white" : "bg-white/15 text-white"
            }`}
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            {cost.chipText}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-extrabold tabular-nums text-[#0B1B3A]">
            Ingreso ref.: {salary.label}
          </span>
        </div>
      </div>

      <div className="p-6">
        <Accordion type="multiple" defaultValue={["dia", "salidas"]} className="w-full">
          <AccordionItem value="dia">
            <AccordionTrigger>Un martes típico en esta carrera</AccordionTrigger>
            <AccordionContent>
              <p className="text-base leading-relaxed text-[#475569]">
                {cleanUiCopy(item.diaReal || item.career.salidas_laborales.join(" · "))}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="salidas">
            <AccordionTrigger>Salidas laborales en Perú</AccordionTrigger>
            <AccordionContent>
              <ul className="space-y-2 text-base text-[#475569]">
                {item.career.salidas_laborales.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-1 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="requisitos">
            <AccordionTrigger>Cursos relacionados y requisitos</AccordionTrigger>
            <AccordionContent className="space-y-3 text-base text-[#475569]">
              <p>
                <strong className="text-[#0F172A]">Cursos clave:</strong>{" "}
                {item.career.cursos_relacionados.join(", ")}
              </p>
              <p>
                <strong className="text-[#0F172A]">Requisitos referenciales:</strong>{" "}
                {item.career.requisitos}
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Verifica siempre el licenciamiento MINEDU / SUNEDU antes de matricularte.
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="ia">
            <AccordionTrigger>Habilidades que ganan valor frente a la IA</AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between text-sm font-bold text-[#0F172A]">
                  <span>Transformación estimada (2026–2030)</span>
                  <span className={aiMeter.toneText}>{aiMeter.label}</span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-full ${aiMeter.markerBg}`}
                    style={{ width: `${aiMeter.positionPct}%` }}
                  />
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {aiMeter.summary}
                </p>
              </div>

              {item.habilidadesHumanas.length > 0 && (
                <ul className="space-y-2 text-sm text-[#0F172A]">
                  {item.habilidadesHumanas.slice(0, 3).map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <p className="text-sm font-medium text-[#475569]">
            ¿Quieres ver si encaja con tus intereses y presupuesto?
          </p>
          <Button variant="primary" onClick={onStartGuided}>
            <span>Contrastar con mis 3 rutas</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
