"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Compass,
  Eye,
  Filter,
  Plus,
  RotateCcw,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import {
  AI_LEVEL_LABELS,
  filterEvidenceCareers,
  hasActiveEvidenceFilters,
  INTEREST_SHORT_LABELS,
  SKILL_SHORT_LABELS,
  type EvidenceAiFilter,
  type EvidenceCostFilter,
  type EvidenceFilterState,
  type EvidenceInterestId,
  type EvidenceModalityFilter,
  type EvidenceSkillId,
  type EvidenceSortBy,
} from "@/lib/evidence-explorer";
import { SCCT_APPLIED_STRENGTHS, SETPOINT_INTERESTS } from "@/lib/sjt-content";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface EvidenceCareerExplorerTabProps {
  items: CatalogExplorerItem[];
  filters: EvidenceFilterState;
  compareIds: string[];
  onChangeFilters: (updater: (prev: EvidenceFilterState) => EvidenceFilterState) => void;
  onResetFilters: () => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onToggleCompare: (id: string) => void;
  onOpenComparator: () => void;
  onClearCompare: () => void;
  onOpenFullCatalog?: () => void;
  onStartExploration?: () => void;
}

const INITIAL_VISIBLE = 6;

const CHIP_BASE =
  "inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] active:duration-100 motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]";

export function EvidenceCareerExplorerTab({
  items,
  filters,
  compareIds,
  onChangeFilters,
  onResetFilters,
  onOpenDetail,
  onToggleCompare,
  onOpenComparator,
  onClearCompare,
  onOpenFullCatalog,
  onStartExploration,
}: EvidenceCareerExplorerTabProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const matches = useMemo(
    () => filterEvidenceCareers(items, filters),
    [items, filters]
  );

  const activeFilters = hasActiveEvidenceFilters(filters);
  const shownMatches = matches.slice(0, visibleCount);
  const remaining = Math.max(0, matches.length - shownMatches.length);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => items.find((i) => i.career.id === id))
        .filter((x): x is CatalogExplorerItem => Boolean(x)),
    [compareIds, items]
  );

  function updateFilters(updater: (prev: EvidenceFilterState) => EvidenceFilterState) {
    setVisibleCount(INITIAL_VISIBLE);
    onChangeFilters(updater);
  }

  function toggleInterest(id: EvidenceInterestId) {
    updateFilters((prev) => ({
      ...prev,
      interestId: prev.interestId === id ? null : id,
      areaFilter: null,
    }));
  }

  function toggleSkill(id: EvidenceSkillId) {
    updateFilters((prev) => ({
      ...prev,
      skillId: prev.skillId === id ? null : id,
    }));
  }

  return (
    <div className="space-y-5">
      {/* Panel de búsqueda y filtros combinables */}
      <div className="rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor="evidencia-buscador" className="sr-only">
              Buscar carreras por nombre, curso, habilidad o salida laboral
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#475569]"
              aria-hidden="true"
            />
            <input
              id="evidencia-buscador"
              type="search"
              value={filters.query}
              onChange={(e) =>
                updateFilters((prev) => ({ ...prev, query: e.target.value }))
              }
              placeholder="Busca por carrera, habilidad o tema (ej. software, salud, diseño, gratis)..."
              className="min-h-11 w-full rounded-xl border border-[#CBD5E1] bg-white py-2.5 pr-10 pl-10 text-sm font-medium text-[#0F172A] placeholder:text-[#475569] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Borrar texto de búsqueda"
                onClick={() => updateFilters((prev) => ({ ...prev, query: "" }))}
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div className="flex min-w-[165px] flex-1 items-center gap-2 md:flex-initial">
              <SlidersHorizontal
                className="h-4 w-4 shrink-0 text-[#475569]"
                aria-hidden="true"
              />
              <select
                aria-label="Ordenar carreras"
                value={filters.sortBy}
                onChange={(e) =>
                  updateFilters((prev) => ({
                    ...prev,
                    sortBy: e.target.value as EvidenceSortBy,
                  }))
                }
                className="min-h-11 w-full cursor-pointer rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-bold text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
              >
                <option value="afinidad">Ordenar: Afinidad</option>
                <option value="menor_pension">Menor pensión (S/)</option>
                <option value="menor_duracion">Menor duración (años)</option>
                <option value="mayor_sueldo">Mayor ingreso ref.</option>
              </select>
            </div>

            {activeFilters && (
              <button
                type="button"
                onClick={() => {
                  setVisibleCount(INITIAL_VISIBLE);
                  onResetFilters();
                }}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-bold text-[#0B1B3A] transition-[background-color,transform] duration-150 hover:bg-[#EEF2F8] active:scale-[0.97] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Limpiar</span>
              </button>
            )}
          </div>
        </div>

        {/* Fila de intereses */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            1. Filtra por tema de interés
          </p>
          <div className="flex flex-wrap gap-2">
            {SETPOINT_INTERESTS.map((interest) => {
              const selected = filters.interestId === interest.id;
              return (
                <button
                  key={interest.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleInterest(interest.id)}
                  className={`${CHIP_BASE} ${
                    selected
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                      : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#0B1B3A] hover:bg-[#EEF2F8]"
                  }`}
                >
                  <span>{INTEREST_SHORT_LABELS[interest.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fila de habilidades */}
        <div className="mt-4">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            2. Cruza con una habilidad o fortaleza
          </p>
          <div className="flex flex-wrap gap-2">
            {SCCT_APPLIED_STRENGTHS.map((skill) => {
              const selected = filters.skillId === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSkill(skill.id)}
                  className={`${CHIP_BASE} ${
                    selected
                      ? "border-[#D94A12] bg-[#F25C1F] text-white"
                      : "border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#F25C1F] hover:bg-[#FFF4EE]"
                  }`}
                >
                  <span>{SKILL_SHORT_LABELS[skill.id]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtros prácticos: modalidad, costo e impacto IA */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filtros prácticos:</span>
          </span>

          {(
            [
              { id: "todas", label: "Todas" },
              { id: "tecnica", label: "Técnica (3 años)" },
              { id: "universitaria", label: "Universitaria (5–7 años)" },
            ] as const satisfies ReadonlyArray<{ id: EvidenceModalityFilter; label: string }>
          ).map((mod) => {
            const active = filters.modality === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateFilters((prev) => ({ ...prev, modality: mod.id }))}
                className={`${CHIP_BASE} ${
                  active
                    ? "border-[#0B1B3A] bg-[#EEF2F8] text-[#0B1B3A]"
                    : "border-[#CBD5E1] bg-white text-[#475569] hover:border-[#0B1B3A] hover:text-[#0B1B3A]"
                }`}
              >
                {mod.label}
              </button>
            );
          })}

          {(
            [
              { id: "publica", label: "Pública S/ 0" },
              { id: "accesible", label: "Hasta S/ 800/mes" },
            ] as const satisfies ReadonlyArray<{ id: Exclude<EvidenceCostFilter, "todas">; label: string }>
          ).map((costOpt) => {
            const active = filters.costMode === costOpt.id;
            return (
              <button
                key={costOpt.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  updateFilters((prev) => ({
                    ...prev,
                    costMode: prev.costMode === costOpt.id ? "todas" : costOpt.id,
                  }))
                }
                className={`${CHIP_BASE} ${
                  active
                    ? "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]"
                    : "border-[#CBD5E1] bg-white text-[#475569] hover:border-[#16A34A] hover:text-[#15803D]"
                }`}
              >
                {costOpt.label}
              </button>
            );
          })}

          <select
            aria-label="Filtrar por impacto de IA 2026-2030"
            value={filters.aiImpact}
            onChange={(e) =>
              updateFilters((prev) => ({
                ...prev,
                aiImpact: e.target.value as EvidenceAiFilter,
              }))
            }
            className="min-h-9 cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-bold text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
          >
            <option value="todos">Impacto IA: Todos</option>
            <option value="alta">Alta transformación IA</option>
            <option value="media-alta">Transformación media-alta</option>
            <option value="media">Transformación moderada</option>
            <option value="baja-media">Alta ventaja presencial</option>
          </select>

          {filters.areaFilter && (
            <button
              type="button"
              onClick={() => updateFilters((prev) => ({ ...prev, areaFilter: null }))}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[#0B1B3A] bg-[#0B1B3A] px-3 py-1 text-xs font-bold text-white"
            >
              <span>Área: {filters.areaFilter}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Barra de resultados + acceso rápido al comparador */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-[#0B1B3A] tabular-nums">
          {matches.length === items.length
            ? `Mostrando ${shownMatches.length} de ${items.length} carreras oficiales`
            : `${matches.length} ${matches.length === 1 ? "carrera coincide" : "carreras coinciden"} con tus filtros`}
        </p>

        {onOpenFullCatalog && (
          <button
            type="button"
            onClick={onOpenFullCatalog}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-bold text-[#0B1B3A] underline-offset-4 hover:text-[#F25C1F] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
          >
            <span>Abrir catálogo completo</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {compareItems.length > 0 && (
        <div
          role="region"
          aria-label="Carreras seleccionadas para comparar"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#16A34A]/35 bg-[#F0FDF4] p-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
              Comparando ({compareItems.length}/3):
            </span>
            {compareItems.map((ci) => (
              <span
                key={ci.career.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/30 bg-white px-3 py-1 text-xs font-bold text-[#0B1B3A]"
              >
                <span>{ci.career.nombre}</span>
                <button
                  type="button"
                  aria-label={`Quitar ${ci.career.nombre} de la comparación`}
                  onClick={() => onToggleCompare(ci.career.id)}
                  className="cursor-pointer rounded-full p-0.5 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearCompare}
              className="min-h-10 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold text-[#475569] hover:bg-white hover:text-[#0F172A]"
            >
              Limpiar
            </button>
            <Button variant="primary" size="sm" onClick={onOpenComparator}>
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>Comparar lado a lado</span>
            </Button>
          </div>
        </div>
      )}

      {/* Resultados en tarjetas */}
      {shownMatches.length === 0 ? (
        <div className="rounded-[20px] border border-[#E2E8F0] bg-[#F8FAFC] p-8 text-center">
          <p className="text-lg font-extrabold text-[#0B1B3A]">
            No encontramos carreras con esa combinación exacta.
          </p>
          <p className="mt-2 text-sm text-[#475569]">
            Prueba quitar uno de los filtros o deja que el orientador cruce tus
            intereses con las 40 opciones reales.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setVisibleCount(INITIAL_VISIBLE);
                onResetFilters();
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restablecer filtros</span>
            </Button>
            {onStartExploration && (
              <Button variant="primary" size="sm" onClick={onStartExploration}>
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Iniciar orientación guiada</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shownMatches.map(({ item, reasons }) => {
              const c = item.career;
              const isTech = c.tipo === "Programa técnico";
              const isComparing = compareIds.includes(c.id);
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );
              const salary = getCareerSalaryRange(c.id);
              const aiMeta = AI_LEVEL_LABELS[item.nivelTransformacion];

              return (
                <article
                  key={c.id}
                  className={`flex flex-col justify-between rounded-[20px] border bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    isComparing
                      ? "border-[#16A34A] ring-2 ring-[#16A34A]/20"
                      : "border-[#E2E8F0]"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <CareerAreaIcon
                          area={c.area}
                          className="h-10 w-10 shrink-0"
                        />
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${
                            isTech
                              ? "bg-[#F0FDF4] text-[#15803D]"
                              : "bg-[#EEF2F8] text-[#0B1B3A]"
                          }`}
                        >
                          {isTech ? "Técnica" : "Univ."} · {c.duracion_anios} años
                        </span>
                      </div>
                      <span className="text-right text-xs font-bold text-[#475569]">
                        {c.area}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#0B1B3A]">
                      {c.nombre}
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                      {item.diaReal}
                    </p>

                    {reasons.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {reasons.map((reason) => (
                          <span
                            key={reason}
                            className="rounded-full border border-[#F25C1F]/25 bg-[#FFF4EE] px-2.5 py-0.5 text-xs font-bold text-[#B83B0B]"
                          >
                            {reason}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#475569]">Costo:</span>
                        <span
                          className={`text-right font-extrabold tabular-nums ${
                            cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                          }`}
                        >
                          {cost.chipText}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#475569]">
                          Ingreso ref.*:
                        </span>
                        <span className="text-right font-extrabold tabular-nums text-[#0B1B3A]">
                          {salary.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="font-semibold text-[#475569]">IA 2030:</span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-xs font-bold ${aiMeta.badgeClass}`}
                        >
                          {aiMeta.short}
                        </span>
                      </div>
                    </div>

                    {item.habilidadesHumanas.length > 0 && (
                      <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">
                        <strong className="text-[#0B1B3A]">Habilidades clave:</strong>{" "}
                        {item.habilidadesHumanas.slice(0, 2).join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(item)}
                      className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-bold text-[#0B1B3A] transition-[background-color,transform] duration-150 hover:bg-[#EEF2F8] active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>Ver ficha</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={isComparing}
                      onClick={() => onToggleCompare(c.id)}
                      className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl px-3.5 py-1.5 text-sm font-bold transition-[background-color,transform] duration-150 active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F] ${
                        isComparing
                          ? "bg-[#16A34A] text-white"
                          : "bg-[#0B1B3A] text-white hover:bg-[#162C59]"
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
                </article>
              );
            })}
          </div>

          {(remaining > 0 || visibleCount > INITIAL_VISIBLE) && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {remaining > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVisibleCount((prev) => prev + 6)}
                >
                  Ver más carreras ({remaining} restantes)
                </Button>
              )}
              {visibleCount > INITIAL_VISIBLE && (
                <button
                  type="button"
                  onClick={() => setVisibleCount(INITIAL_VISIBLE)}
                  className="min-h-10 cursor-pointer rounded-xl px-3 py-1.5 text-sm font-bold text-[#475569] hover:text-[#0B1B3A]"
                >
                  Mostrar menos
                </button>
              )}
            </div>
          )}

          <p className="text-xs text-[#475569]">
            *Los ingresos iniciales son referenciales (contrastar en Mi Carrera MTPE). Las pensiones y duración corresponden al catálogo oficial del proyecto.
          </p>
        </>
      )}
    </div>
  );
}
