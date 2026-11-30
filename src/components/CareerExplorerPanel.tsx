"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  GraduationCap,
  Plus,
  Scale,
  Search,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { CareerCsvRow } from "@/lib/schemas";
import { getCareerCostInfo } from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { CatalogCareerDetail } from "@/components/rumbo/CatalogCareerDetail";
import { CatalogComparatorDialog } from "@/components/rumbo/CatalogComparatorDialog";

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

const SEMANTIC_ALIASES: Record<string, string[]> = {
  programacion: ["software", "sistemas", "computacion", "datos", "informatica", "web", "redes"],
  codigo: ["software", "sistemas", "computacion", "datos", "redes"],
  ti: ["software", "sistemas", "redes", "ciberseguridad", "datos"],
  salud: ["medicina", "enfermeria", "psicologia", "nutricion", "farmacia", "laboratorio"],
  hospital: ["medicina", "enfermeria", "farmacia", "laboratorio"],
  dinero: ["finanzas", "contabilidad", "economia", "administracion", "negocios"],
  empresa: ["administracion", "negocios", "marketing", "contabilidad", "comercio"],
  dibujo: ["diseno", "arquitectura", "grafico", "audiovisual", "animacion"],
  videojuegos: ["software", "diseno", "multimedia", "animacion", "sistemas"],
  maquinas: ["mecanica", "mecatronica", "electricidad", "electronica", "industrial"],
  construccion: ["civil", "arquitectura", "edificaciones", "topografia"],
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
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todas");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.career.id ?? "C01");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparatorOpen, setComparatorOpen] = useState<boolean>(false);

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
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.info("Puedes comparar hasta 3 carreras a la vez. Quita una para agregar otra.");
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
            career.cursos_relacionados.join(" "),
          ].join(" ")
        );
        const matchesAny = Array.from(expandedTerms).some((term) =>
          haystack.includes(term)
        );
        if (!matchesAny) return false;
      }
      return true;
    });
  }, [items, query, typeFilter, areaFilter]);

  const activeItem = useMemo(() => {
    const found = filtered.find((i) => i.career.id === selectedId);
    return found ?? filtered[0] ?? items[0];
  }, [filtered, selectedId, items]);

  return (
    <section
      id="explorador-carreras"
      aria-label="Catálogo oficial de 40 carreras en Perú"
      className="no-print space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-block rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            Catálogo Oficial Perú
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-[#0B1B3A] sm:text-3xl">
            Explora por área y compara {items.length} carreras oficiales
          </h2>
        </div>
        <span className="rounded-full bg-[#EEF2F8] px-3.5 py-1.5 text-sm font-bold tabular-nums text-[#0B1B3A]">
          Mostrando {filtered.length} de {items.length}
        </span>
      </div>

      {/* Búsqueda, filtros rápidos y selector visual por 8 Áreas */}
      <div className="space-y-4 rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor="career-search-input" className="sr-only">
              Buscar carrera, área o tema de interés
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
              placeholder="Busca por nombre o interés (ej. programación, salud, diseño, máquinas)..."
              className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pr-10 pl-11 text-base text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0B1B3A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1B3A]/15"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtros rápidos de modalidad"
          >
            {(
              [
                { id: "todas", label: `Todas (${items.length})` },
                { id: "tecnica", label: "Técnicas · 3 años" },
                { id: "universitaria", label: "Universitarias" },
                { id: "publica", label: "Pública S/ 0" },
              ] as const
            ).map((f) => {
              const active = typeFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeFilter(f.id)}
                  className={`min-h-11 cursor-pointer rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${
                    active
                      ? "bg-[#0B1B3A] text-white"
                      : "border border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:bg-[#EEF2F8] hover:text-[#0B1B3A]"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            Explorar por área profesional
          </p>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar por área profesional"
          >
            <button
              type="button"
              aria-pressed={areaFilter === "todas"}
              onClick={() => setAreaFilter("todas")}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-bold transition-all ${
                areaFilter === "todas"
                  ? "border-[#16A34A] bg-[#F0FDF4] text-[#15803D]"
                  : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0B1B3A]"
              }`}
            >
              <span>Todas las áreas</span>
              <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-xs tabular-nums">
                {items.length}
              </span>
            </button>
            {areaCounts.map(([area, count]) => {
              const active = areaFilter === area;
              return (
                <button
                  key={area}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAreaFilter(area)}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-bold transition-all ${
                    active
                      ? "border-[#0B1B3A] bg-[#0B1B3A] text-white shadow-xs"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#0B1B3A]/40 hover:bg-[#EEF2F8]"
                  }`}
                >
                  <span>{area}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                      active ? "bg-white/20 text-white" : "bg-white text-[#475569]"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lista izquierda + Ficha Visual Sticky derecha */}
      {filtered.length === 0 ? (
        <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-base font-bold text-[#0F172A]">
            No encontramos carreras con esa combinación de filtros.
          </p>
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setTypeFilter("todas");
                setAreaFilter("todas");
              }}
            >
              Restablecer filtros
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div
            role="listbox"
            aria-label="Lista de carreras filtradas"
            className="max-h-[640px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-5"
          >
            {filtered.map((item) => {
              const c = item.career;
              const isSelected = activeItem?.career.id === c.id;
              const isTech = c.tipo === "Programa técnico";
              const isComparing = compareIds.includes(c.id);
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );

              return (
                <div
                  key={c.id}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 transition-all ${
                    isSelected
                      ? "border-[#0B1B3A] border-l-4 bg-[#EEF2F8]/80 shadow-sm"
                      : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                  }`}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedId(c.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                  >
                    <CareerAreaIcon
                      area={c.area}
                      className="mt-0.5 h-10 w-10 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-extrabold text-[#0B1B3A]">
                        {c.nombre}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#475569]">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          {isTech ? (
                            <Wrench className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                          ) : (
                            <GraduationCap className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                          )}
                          <span className="tabular-nums">{c.duracion_anios} años</span>
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            cost.hasPublic ? "text-[#15803D]" : "text-[#475569]"
                          }`}
                        >
                          {cost.chipText}
                        </span>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    aria-pressed={isComparing}
                    aria-label={
                      isComparing
                        ? `Quitar ${c.nombre} del comparador`
                        : `Agregar ${c.nombre} al comparador`
                    }
                    onClick={() => toggleCompare(c.id)}
                    className={`shrink-0 cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      isComparing
                        ? "border-[#16A34A] bg-[#16A34A] text-white"
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#0B1B3A] hover:border-[#0B1B3A] hover:bg-white"
                    }`}
                  >
                    {isComparing ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Listo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Comparar
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {activeItem && (
            <CatalogCareerDetail
              item={activeItem}
              isComparing={compareIds.includes(activeItem.career.id)}
              onToggleCompare={toggleCompare}
              onStartGuided={onStartGuided}
            />
          )}
        </div>
      )}

      {/* Barra flotante del Comparador */}
      {compareItems.length > 0 && (
        <div className="sticky bottom-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B1B3A]/20 bg-[#0B1B3A] px-5 py-4 text-white shadow-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#86EFAC]">
              <Scale className="h-4 w-4" aria-hidden="true" />
              Comparador ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.career.id}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white"
              >
                <span>{item.career.nombre}</span>
                <button
                  type="button"
                  aria-label={`Quitar ${item.career.nombre}`}
                  onClick={() => toggleCompare(item.career.id)}
                  className="cursor-pointer rounded-full hover:text-[#F25C1F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="cursor-pointer rounded-xl px-3 py-2 text-xs font-bold text-[#CBD5E1] hover:text-white"
            >
              Limpiar
            </button>
            <Button
              variant="primary"
              size="sm"
              disabled={compareItems.length < 2}
              onClick={() => setComparatorOpen(true)}
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              <span>
                {compareItems.length < 2
                  ? "Elige 1 más para comparar"
                  : `Comparar ${compareItems.length} carreras`}
              </span>
            </Button>
          </div>
        </div>
      )}

      <CatalogComparatorDialog
        items={compareItems}
        open={comparatorOpen}
        onOpenChange={setComparatorOpen}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((x) => x !== id);
            if (next.length < 2) setComparatorOpen(false);
            return next;
          });
        }}
      />
    </section>
  );
}
