"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Compass,
  GraduationCap,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  METHOD_PILLARS,
  type EvidenceModalityFilter,
  type ModalityComparisonData,
} from "@/lib/evidence-explorer";
import { Button } from "@/components/ui/button";

interface EvidenceCompareMethodTabProps {
  comparison: ModalityComparisonData;
  onFilterModality: (modality: Exclude<EvidenceModalityFilter, "todas">) => void;
  onOpenMethodology: () => void;
  onStartExploration?: () => void;
}

export function EvidenceCompareMethodTab({
  comparison,
  onFilterModality,
  onOpenMethodology,
  onStartExploration,
}: EvidenceCompareMethodTabProps) {
  const { tecnica, universitaria, modularExamples } = comparison;

  return (
    <div className="space-y-8">
      {/* Comparativa lado a lado: Técnica (3 años) vs Universitaria (5-7 años) */}
      <div>
        <h3 className="text-xl font-extrabold text-[#0B1B3A]">
          Técnica (3 años) vs. Universitaria (5–7 años) con datos del catálogo
        </h3>
        <p className="mt-1 text-sm text-[#475569]">
          Ambas rutas son válidas según tu presupuesto, urgencia por trabajar y estilo de aprendizaje. Además, muchas permiten empezar con 3 años y convalidar después.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Columna Técnica */}
          <article className="flex flex-col justify-between rounded-[20px] border border-[#16A34A]/35 bg-[#F0FDF4]/60 p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#15803D] px-3 py-1 text-xs font-extrabold text-white">
                  <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Programa técnico</span>
                </span>
                <span className="text-sm font-extrabold tabular-nums text-[#15803D]">
                  {tecnica.count} opciones en catálogo
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Duración típica</dt>
                  <dd className="font-extrabold tabular-nums text-[#0B1B3A]">
                    {tecnica.durationLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Opción pública (S/ 0)</dt>
                  <dd className="font-extrabold tabular-nums text-[#15803D]">
                    {tecnica.publicCount} de {tecnica.count} ({tecnica.publicPct}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Privada ref. (tope)</dt>
                  <dd className="font-extrabold tabular-nums text-[#0F172A]">
                    Hasta S/ {tecnica.maxPrivateTuition.toLocaleString("es-PE")}/mes
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Ingreso inicial ref.*</dt>
                  <dd className="font-extrabold tabular-nums text-[#0B1B3A]">
                    S/ {tecnica.salaryMin.toLocaleString("es-PE")} – S/{" "}
                    {tecnica.salaryMax.toLocaleString("es-PE")}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-xs leading-relaxed text-[#334155]">
                <strong>Ideal para:</strong> aprender haciendo desde el 1.er año, entrar antes al mercado laboral y reducir la carga financiera familiar.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onFilterModality("tecnica")}
              className="group mt-5 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#15803D] bg-white px-4 py-2 text-sm font-extrabold text-[#15803D] transition-[background-color,border-color,transform] duration-150 hover:bg-[#15803D] hover:text-white active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
            >
              <span>Explorar las {tecnica.count} carreras técnicas</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </button>
          </article>

          {/* Columna Universitaria */}
          <article className="flex flex-col justify-between rounded-[20px] border border-[#0B1B3A]/20 bg-[#EEF2F8]/60 p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#0B1B3A] px-3 py-1 text-xs font-extrabold text-white">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Carrera universitaria</span>
                </span>
                <span className="text-sm font-extrabold tabular-nums text-[#0B1B3A]">
                  {universitaria.count} opciones en catálogo
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Duración típica</dt>
                  <dd className="font-extrabold tabular-nums text-[#0B1B3A]">
                    {universitaria.durationLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Opción pública (S/ 0)</dt>
                  <dd className="font-extrabold tabular-nums text-[#15803D]">
                    {universitaria.publicCount} de {universitaria.count} (
                    {universitaria.publicPct}%)
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Privada ref. (tope)</dt>
                  <dd className="font-extrabold tabular-nums text-[#0F172A]">
                    Hasta S/ {universitaria.maxPrivateTuition.toLocaleString("es-PE")}/mes
                  </dd>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5">
                  <dt className="font-semibold text-[#475569]">Ingreso inicial ref.*</dt>
                  <dd className="font-extrabold tabular-nums text-[#0B1B3A]">
                    S/ {universitaria.salaryMin.toLocaleString("es-PE")} – S/{" "}
                    {universitaria.salaryMax.toLocaleString("es-PE")}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-xs leading-relaxed text-[#334155]">
                <strong>Ideal para:</strong> profundización científica, profesiones colegiadas (como Medicina, Derecho o Ingeniería Civil) o investigación.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onFilterModality("universitaria")}
              className="group mt-5 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#0B1B3A] bg-white px-4 py-2 text-sm font-extrabold text-[#0B1B3A] transition-[background-color,border-color,transform] duration-150 hover:bg-[#0B1B3A] hover:text-white active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
            >
              <span>Explorar las {universitaria.count} universitarias</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </button>
          </article>
        </div>
      </div>

      {/* Puentes modulares 3 -> 5 años + Checklist honesto MINEDU/SUNEDU */}
      <div className="rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
        <h3 className="text-lg font-extrabold text-[#0B1B3A]">
          Rutas puente escalonadas (3 años → empleo → convalidación)
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {modularExamples.map((bridge) => (
            <div
              key={bridge.from}
              className="rounded-xl border border-[#E2E8F0] bg-white p-4"
            >
              <p className="text-xs font-extrabold text-[#15803D]">{bridge.from}</p>
              <p className="mt-1 text-xs font-extrabold text-[#0B1B3A]">
                → {bridge.to}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                {bridge.note}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#D97706]/35 bg-[#FFFBEB] p-4">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[#92400E]"
            aria-hidden="true"
          />
          <div className="text-xs leading-relaxed text-[#78350F]">
            <p className="font-extrabold text-[#92400E]">
              Checklist honesto antes de matricularte (MINEDU / SUNEDU):
            </p>
            <p className="mt-1">
              1) Verifica que la universidad o instituto esté <strong>licenciado</strong> (al 1 de julio de 2026 el MINEDU registraba 51 institutos públicos licenciados de 246 totales, frente a 343 IEST públicos reportados en 2025). 2) Si planeas convalidar de técnica a universidad, pide el <strong>convenio escrito vigente</strong> antes de inscribirte.
            </p>
          </div>
        </div>
      </div>

      {/* Los 3 pilares de transparencia del método */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold text-[#0B1B3A]">
            Cómo cuidamos la calidad y la ética de tus resultados
          </h3>
          <button
            type="button"
            onClick={onOpenMethodology}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-bold text-[#0B1B3A] hover:bg-[#EEF2F8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
          >
            <BookOpenCheck className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
            <span>Ver metodología y fuentes completas</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {METHOD_PILLARS.map((pillar) => (
            <article
              key={pillar.title}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5"
            >
              <div className="flex items-center gap-2 text-[#0B1B3A]">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-[#16A34A]"
                  aria-hidden="true"
                />
                <h4 className="font-extrabold">{pillar.title}</h4>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {pillar.summary}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                {pillar.detail}
              </p>
            </article>
          ))}
        </div>

        {onStartExploration && (
          <div className="mt-5 flex justify-end">
            <Button variant="primary" size="sm" onClick={onStartExploration}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Cruzar estos datos con mi perfil</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
