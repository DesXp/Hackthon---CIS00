"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Search,
  ShieldCheck,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import type { CareerCsvRow } from "@/lib/schemas";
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

export function CareerExplorerPanel({
  items,
  onStartGuided,
}: CareerExplorerPanelProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("todas");
  const [areaFilter, setAreaFilter] = useState<string>("todas");
  const [selectedId, setSelectedId] = useState<string>(items[0]?.career.id ?? "C01");

  const areas = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.career.area)));
    return unique.sort((a, b) => a.localeCompare(b, "es"));
  }, [items]);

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

  const aiMeter = activeItem ? getAiMeterConfig(activeItem.nivelTransformacion) : null;
  const activeCost = activeItem
    ? getCareerCostInfo(
        activeItem.career.pension_mensual_min_soles_ref,
        activeItem.career.pension_mensual_max_soles_ref
      )
    : null;
  const activeSalary = activeItem
    ? getCareerSalaryRange(activeItem.career.id)
    : null;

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
            Explora {items.length} carreras universitarias y técnicas
          </h2>
        </div>
        <span className="rounded-full bg-[#EEF2F8] px-3.5 py-1.5 text-sm font-bold tabular-nums text-[#0B1B3A]">
          Mostrando {filtered.length} de {items.length}
        </span>
      </div>

      {/* Barra de búsqueda y filtros */}
      <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-7">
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

          <div className="md:col-span-5">
            <label htmlFor="career-area-filter" className="sr-only">
              Filtrar por área profesional
            </label>
            <select
              id="career-area-filter"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-base font-semibold text-[#0F172A] focus:border-[#0B1B3A] focus:outline-none"
            >
              <option value="todas">Todas las áreas</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div
          className="mt-4 flex flex-wrap gap-2"
          role="group"
          aria-label="Filtros rápidos de modalidad"
        >
          {(
            [
              { id: "todas", label: `Todas (${items.length})` },
              { id: "tecnica", label: "Técnicas · 3 años" },
              { id: "universitaria", label: "Universitarias · 5–7 años" },
              { id: "publica", label: "Con opción pública S/ 0" },
            ] as const
          ).map((f) => {
            const active = typeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTypeFilter(f.id)}
                className={`min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition-colors ${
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

      {/* Layout de 2 columnas: Lista limpia izquierda + Ficha Visual Sticky derecha */}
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
          {/* Lista izquierda sin códigos C01 */}
          <div
            role="listbox"
            aria-label="Lista de carreras filtradas"
            className="max-h-[620px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-5"
          >
            {filtered.map((item) => {
              const c = item.career;
              const isSelected = activeItem?.career.id === c.id;
              const isTech = c.tipo === "Programa técnico";
              const cost = getCareerCostInfo(
                c.pension_mensual_min_soles_ref,
                c.pension_mensual_max_soles_ref
              );

              return (
                <button
                  key={c.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(c.id)}
                  className={`flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#0B1B3A] border-l-4 bg-[#EEF2F8]/80 shadow-sm"
                      : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                  }`}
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
              );
            })}
          </div>

          {/* Ficha Visual Sticky derecha con cabecera #0B1B3A y 4 acordeones */}
          {activeItem && aiMeter && activeCost && activeSalary && (
            <aside
              aria-label={`Detalle de ${activeItem.career.nombre}`}
              className="overflow-hidden rounded-[20px] border border-[#E2E8F0] bg-white shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] lg:sticky lg:top-20 lg:col-span-7"
            >
              {/* Cabecera visual oscura (#0B1B3A) */}
              <div className="bg-[#0B1B3A] p-6 text-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <CareerAreaIcon
                      area={activeItem.career.area}
                      className="h-12 w-12 shrink-0 bg-white/15 text-white"
                    />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#86EFAC]">
                        {activeItem.career.area}
                      </p>
                      <h3 className="mt-1 text-2xl font-extrabold text-white">
                        {activeItem.career.nombre}
                      </h3>
                    </div>
                  </div>
                  <span className="hidden items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-[#E2E8F0] sm:inline-flex">
                    <ShieldCheck className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                    MINEDU / SUNEDU
                  </span>
                </div>

                {/* 3 chips claros */}
                <div className="mt-5 flex flex-wrap gap-2.5 text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 font-bold tabular-nums text-white">
                    <Clock className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                    {activeItem.career.duracion_anios} años · {activeItem.career.tipo}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold tabular-nums ${
                      activeCost.hasPublic
                        ? "bg-[#16A34A] text-white"
                        : "bg-white/15 text-white"
                    }`}
                  >
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                    {activeCost.chipText}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-extrabold tabular-nums text-[#0B1B3A]">
                    Ingreso ref.: {activeSalary.label}
                  </span>
                </div>
              </div>

              <div className="p-6">
                {/* 4 Acordeones colapsables */}
                <Accordion
                  type="multiple"
                  defaultValue={["dia", "salidas"]}
                  className="w-full"
                >
                  <AccordionItem value="dia">
                    <AccordionTrigger>Un martes típico en esta carrera</AccordionTrigger>
                    <AccordionContent>
                      <p className="text-base leading-relaxed text-[#475569]">
                        {cleanUiCopy(
                          activeItem.diaReal ||
                            activeItem.career.salidas_laborales.join(" · ")
                        )}
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="salidas">
                    <AccordionTrigger>Salidas laborales en Perú</AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-2 text-base text-[#475569]">
                        {activeItem.career.salidas_laborales.map((s) => (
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
                        {activeItem.career.cursos_relacionados.join(", ")}
                      </p>
                      <p>
                        <strong className="text-[#0F172A]">Requisitos referenciales:</strong>{" "}
                        {activeItem.career.requisitos}
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="ia">
                    <AccordionTrigger>
                      Habilidades que ganan valor frente a la IA
                    </AccordionTrigger>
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

                      {activeItem.habilidadesHumanas.length > 0 && (
                        <ul className="space-y-2 text-sm text-[#0F172A]">
                          {activeItem.habilidadesHumanas.slice(0, 3).map((h) => (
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
          )}
        </div>
      )}
    </section>
  );
}
