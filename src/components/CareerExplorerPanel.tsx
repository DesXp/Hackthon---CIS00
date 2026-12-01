"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Eye,
  LayoutGrid,
  Plus,
  RotateCcw,
  Scale,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { CareerCsvRow } from "@/lib/schemas";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { CatalogCareerDetail } from "@/components/rumbo/CatalogCareerDetail";
import { CatalogCompareGrid } from "@/components/rumbo/CatalogCompareGrid";
import { SETPOINT_INTERESTS } from "@/lib/sjt-content";
import { getStudentMemoryChips, hasStudentMemorySignals } from "@/lib/student-memory";
import { useStudentMemory } from "@/hooks/useStudentMemory";

export interface CatalogExplorerItem {
  career: CareerCsvRow;
  diaReal: string;
  nivelTransformacion: "alta" | "media-alta" | "media" | "baja-media";
  automatiza: string[];
  habilidadesHumanas: string[];
  microRetoTitulo: string;
  microRetoDuracion: string;
}

interface CareerExplorerPanelProps {
  items: CatalogExplorerItem[];
  onStartGuided: () => void;
}

type TypeFilter = "todas" | "tecnica" | "universitaria" | "publica";
type CatalogTab = "explorar" | "comparar";

const SEMANTIC_ALIASES: Record<string, string[]> = {
  programacion: ["software", "sistemas", "computacion", "datos", "informatica", "web", "redes"],
  codigo: ["software", "sistemas", "computacion", "datos", "redes"],
  ti: ["software", "sistemas", "redes", "ciberseguridad", "datos"],
  salud: ["medicina", "enfermeria", "psicologia", "nutricion", "farmacia", "laboratorio"],
  dinero: ["finanzas", "contabilidad", "economia", "administracion", "negocios"],
  empresa: ["administracion", "negocios", "marketing", "contabilidad", "comercio"],
  dibujo: ["diseno", "arquitectura", "grafico", "audiovisual", "animacion"],
  maquinas: ["mecanica", "mecatronica", "electricidad", "electronica", "industrial"],
  gratis: ["publica", "0"],
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function CareerExplorerPanel({
  items,
  onStartGuided,
}: CareerExplorerPanelProps) {
  const [tab, setTab] = useState<CatalogTab>("explorar");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todas");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [detailItem, setDetailItem] = useState<CatalogExplorerItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const { memory: studentMemory, recordExploredCareer } = useStudentMemory();
  const hasMemoryContext = hasStudentMemorySignals(studentMemory);
  const memoryPreviewChips = useMemo(
    () => getStudentMemoryChips(studentMemory).slice(0, 4),
    [studentMemory]
  );

  function applyMemoryToCatalog() {
    setTab("explorar");
    if (studentMemory.preferenciaModalidad === "tecnica") setTypeFilter("tecnica");
    else if (studentMemory.preferenciaModalidad === "universitaria") setTypeFilter("universitaria");
    else if (
      studentMemory.presupuestoMensual === 0 ||
      studentMemory.preferenciaModalidad === "publica"
    ) {
      setTypeFilter("publica");
    }
    const preferredArea =
      studentMemory.areasExploradas[0] ??
      SETPOINT_INTERESTS.find((i) => i.id === studentMemory.interesesIds[0])?.areasCsv[0];
    if (preferredArea) setAreaFilter(preferredArea);
  }

  const typeCounts = useMemo(() => {
    let tecnica = 0;
    let universitaria = 0;
    let publica = 0;
    for (const { career } of items) {
      if (career.tipo === "Programa técnico") tecnica++;
      if (career.tipo === "Carrera universitaria") universitaria++;
      if (career.pension_mensual_min_soles_ref === 0) publica++;
    }
    return { todas: items.length, tecnica, universitaria, publica };
  }, [items]);

  const hasActiveFilters =
    query.trim().length > 0 || typeFilter !== "todas" || areaFilter !== "todas";

  function resetFilters() {
    setQuery("");
    setTypeFilter("todas");
    setAreaFilter("todas");
  }

  const areaCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.career.area, (map.get(item.career.area) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0], "es"));
  }, [items]);

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => items.find((i) => i.career.id === id))
        .filter((x): x is CatalogExplorerItem => Boolean(x)),
    [compareIds, items]
  );

  function toggleCompare(id: string) {
    const found = items.find((i) => i.career.id === id);
    if (found && !compareIds.includes(id)) {
      recordExploredCareer({
        id: found.career.id,
        nombre: found.career.nombre,
        area: found.career.area,
      });
    }
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.info("Máximo 3 carreras en el comparador. Quita una para agregar otra.");
        return prev;
      }
      return [...prev, id];
    });
  }

  const filtered = useMemo(() => {
    const normQuery = normalizeText(query.trim());
    const expandedTerms = new Set<string>();
    if (normQuery) {
      for (const word of normQuery.split(/\s+/).filter(Boolean)) {
        expandedTerms.add(word);
        const aliases = SEMANTIC_ALIASES[word];
        if (aliases) aliases.forEach((a) => expandedTerms.add(a));
      }
    }

    return items.filter(({ career }) => {
      if (typeFilter === "tecnica" && career.tipo !== "Programa técnico") return false;
      if (typeFilter === "universitaria" && career.tipo !== "Carrera universitaria") return false;
      if (typeFilter === "publica" && career.pension_mensual_min_soles_ref !== 0) return false;
      if (areaFilter !== "todas" && career.area !== areaFilter) return false;

      if (expandedTerms.size > 0) {
        const haystack = normalizeText(
          [
            career.nombre,
            career.area,
            career.tipo,
            career.intereses_afines.join(" "),
            career.salidas_laborales.join(" "),
          ].join(" ")
        );
        if (!Array.from(expandedTerms).some((term) => haystack.includes(term))) {
          return false;
        }
      }
      return true;
    });
  }, [items, query, typeFilter, areaFilter]);

  return (
    <section
      id="explorador-carreras"
      aria-label="Catálogo oficial de 40 carreras en Perú"
      className="no-print space-y-6"
    >
      {hasMemoryContext && memoryPreviewChips.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0F766E]/25 bg-[#EDF8F5] px-4 py-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-[#0F5E59]">
              De tu conversación con Rumbo:
            </span>
            {memoryPreviewChips.map((chip) => (
              <span
                key={chip.key}
                className="rounded-full border border-[#99E2D8] bg-white px-2.5 py-0.5 text-xs font-bold text-[#0F5E59]"
              >
                {chip.label}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={applyMemoryToCatalog}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-xl bg-[#0F766E] px-3.5 py-1.5 text-xs font-extrabold text-white transition-[background-color,transform] duration-150 hover:bg-[#0F5E59] active:scale-[0.97]"
          >
            Filtrar con tus datos
          </button>
        </div>
      )}

      {/* Cabecera con switch directo Explorar / Comparar */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="mb-2 inline-block rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            Catálogo oficial Perú
          </span>
          <h1 className="text-2xl font-extrabold text-[#0B1B3A] sm:text-3xl">
            Explora y compara {items.length} carreras en Perú
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Filtra por tipo, costo o área de estudio, abre fichas rápidas o compara hasta 3 carreras lado a lado.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Modo del catálogo"
          className="inline-flex gap-1 rounded-2xl border border-[#CBD5E1] bg-white p-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "explorar"}
            onClick={() => setTab("explorar")}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition-all ${
              tab === "explorar"
                ? "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-xs"
                : "border-transparent text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
            }`}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Explorar ({filtered.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "comparar"}
            onClick={() => setTab("comparar")}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold transition-all ${
              tab === "comparar"
                ? "border-[#B83B0B] bg-[#F25C1F] text-white shadow-xs"
                : "border-transparent text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
            }`}
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Comparador ({compareItems.length}/3)</span>
          </button>
        </div>
      </div>

      {/* VISTA 1: EXPLORAR EN GRID ANCHO DE 3 CARDS AL MISMO NIVEL */}
      {tab === "explorar" && (
        <>
          <div className="space-y-4 rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)]">
            {/* Bloque 1: Buscador + contador + limpiar filtros */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <label htmlFor="career-search-input" className="sr-only">
                  Buscar carrera, área o interés
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#475569]"
                  aria-hidden="true"
                />
                <input
                  id="career-search-input"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Busca carrera o interés (ej. software, salud, diseño, negocios)..."
                  className="min-h-11 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2 pr-10 pl-11 text-base text-[#0F172A] placeholder:text-[#475569] focus:border-[#0B1B3A] focus:bg-white focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Limpiar búsqueda"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[#475569] hover:bg-[#E2E8F0]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                <span className="text-sm font-bold tabular-nums text-[#475569]">
                  Mostrando{" "}
                  <strong className="text-[#0B1B3A]">{filtered.length}</strong>{" "}
                  de {items.length}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bloque 2: Tipo y costo */}
            <div className="border-t border-[#E2E8F0] pt-4">
              <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                Tipo y financiamiento
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo y financiamiento">
                {(
                  [
                    { id: "todas", label: "Todas", count: typeCounts.todas, tone: "navy" },
                    { id: "tecnica", label: "Técnicas · 3 años", count: typeCounts.tecnica, tone: "navy" },
                    { id: "universitaria", label: "Universitarias", count: typeCounts.universitaria, tone: "navy" },
                    { id: "publica", label: "Pública S/ 0", count: typeCounts.publica, tone: "green" },
                  ] as const
                ).map((f) => {
                  const active = typeFilter === f.id;
                  const activeStyle =
                    f.tone === "green"
                      ? "border-[#16A34A] bg-[#16A34A] text-white shadow-xs"
                      : "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-xs";
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTypeFilter(f.id)}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold transition-all ${
                        active
                          ? activeStyle
                          : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0B1B3A]/50 hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
                      }`}
                    >
                      {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                      <span>{f.label}</span>
                      <span
                        className={`text-xs tabular-nums ${
                          active ? "opacity-90" : "text-[#475569]"
                        }`}
                      >
                        ({f.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bloque 3: 8 Áreas Oficiales */}
            <div className="border-t border-[#E2E8F0] pt-4">
              <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                Área de estudio
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Áreas profesionales">
                <button
                  type="button"
                  aria-pressed={areaFilter === "todas"}
                  onClick={() => setAreaFilter("todas")}
                  className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold transition-all ${
                    areaFilter === "todas"
                      ? "border-[#0B1B3A] bg-[#EEF2F8] text-[#0B1B3A] shadow-[inset_0_-2.5px_0_0_#F25C1F]"
                      : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0B1B3A]/50 hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
                  }`}
                >
                  {areaFilter === "todas" && (
                    <Check className="h-4 w-4 shrink-0 text-[#F25C1F]" aria-hidden="true" />
                  )}
                  <span>Todas las áreas</span>
                  <span className="text-xs tabular-nums text-[#475569]">({items.length})</span>
                </button>
                {areaCounts.map(([area, count]) => {
                  const active = areaFilter === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAreaFilter(area)}
                      className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold transition-all ${
                        active
                          ? "border-[#0B1B3A] bg-[#EEF2F8] text-[#0B1B3A] shadow-[inset_0_-2.5px_0_0_#F25C1F]"
                          : "border-[#CBD5E1] bg-white text-[#334155] hover:border-[#0B1B3A]/50 hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
                      }`}
                    >
                      {active && (
                        <Check className="h-4 w-4 shrink-0 text-[#F25C1F]" aria-hidden="true" />
                      )}
                      <span>{area}</span>
                      <span className="text-xs tabular-nums text-[#475569]">({count})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-base font-bold text-[#0F172A]">
                No encontramos carreras con esos filtros.
              </p>
              <div className="mt-4">
                <Button variant="outline" onClick={resetFilters}>
                  Restablecer filtros
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => {
                const c = item.career;
                const isTech = c.tipo === "Programa técnico";
                const isComparing = compareIds.includes(c.id);
                const cost = getCareerCostInfo(
                  c.pension_mensual_min_soles_ref,
                  c.pension_mensual_max_soles_ref
                );
                const salary = getCareerSalaryRange(c.id);

                return (
                  <article
                    key={c.id}
                    className={`flex flex-col justify-between rounded-[20px] border bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
                      isComparing
                        ? "border-[#16A34A] ring-2 ring-[#16A34A]/20"
                        : "border-[#E2E8F0]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <CareerAreaIcon area={c.area} className="h-10 w-10 shrink-0" />
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                              isTech
                                ? "bg-[#F0FDF4] text-[#15803D]"
                                : "bg-[#EEF2F8] text-[#0B1B3A]"
                            }`}
                          >
                            {isTech ? "Técnica" : "Univ."} · {c.duracion_anios}a
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#475569]">
                          {c.area}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#0B1B3A]">
                        {c.nombre}
                      </h3>

                      <div className="mt-3 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#475569]">Costo:</span>
                          <span
                            className={`text-xs font-extrabold tabular-nums ${
                              cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                            }`}
                          >
                            {cost.chipText}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#475569]">
                            Ingreso ref.:
                          </span>
                          <span className="text-xs font-extrabold tabular-nums text-[#0B1B3A]">
                            {salary.label}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-[#E2E8F0] pt-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          recordExploredCareer({
                            id: c.id,
                            nombre: c.nombre,
                            area: c.area,
                          });
                          setDetailItem(item);
                        }}
                        className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 text-sm font-bold text-[#0B1B3A] transition-colors hover:bg-[#EEF2F8]"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                        <span>Ver ficha</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={isComparing}
                        onClick={() => toggleCompare(c.id)}
                        className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-xl px-3.5 py-1.5 text-sm font-bold transition-colors ${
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
          )}
        </>
      )}

      {/* VISTA 2: COMPARADOR LADO A LADO — 3 CARDS AL MISMO NIVEL */}
      {tab === "comparar" && (
        <CatalogCompareGrid
          items={compareItems}
          onRemove={toggleCompare}
          onOpenDetail={setDetailItem}
          onBackToExplore={() => setTab("explorar")}
        />
      )}

      {/* Barra flotante cuando estás explorando y ya marcaste carreras */}
      {tab === "explorar" && compareItems.length > 0 && (
        <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B1B3A] px-5 py-3.5 text-white shadow-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-extrabold text-[#86EFAC]">
              Comparador ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.career.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold"
              >
                {item.career.nombre}
                <button
                  type="button"
                  aria-label={`Quitar ${item.career.nombre}`}
                  onClick={() => toggleCompare(item.career.id)}
                  className="cursor-pointer hover:text-[#F25C1F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setTab("comparar")}
          >
            <Scale className="h-4 w-4" aria-hidden="true" />
            <span>Ver lado a lado</span>
          </Button>
        </div>
      )}

      {/* Modal limpio de Ficha Completa (no pierdes tu scroll al cerrarlo) */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-0">
          <DialogTitle className="sr-only">
            {detailItem?.career.nombre ?? "Detalle de carrera"}
          </DialogTitle>
          {detailItem && (
            <CatalogCareerDetail
              item={detailItem}
              isComparing={compareIds.includes(detailItem.career.id)}
              onToggleCompare={toggleCompare}
              onStartGuided={() => {
                setDetailItem(null);
                onStartGuided();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
