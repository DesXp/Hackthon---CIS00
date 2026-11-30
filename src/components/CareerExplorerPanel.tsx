"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  GraduationCap,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import type { CareerCsvRow } from "@/lib/schemas";
import { formatPension } from "./RouteCard";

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
        label: "Alta transformación IA",
        positionPct: 82,
        toneText: "text-[#92400E]",
        toneBg: "bg-[#FFFBEB] border-[#D97706]/35",
        markerBg: "bg-[#D97706]",
        summary: "La IA acelera tareas repetitivas; destaca quien combina criterio humano y dominio de herramientas.",
      };
    case "media-alta":
      return {
        label: "Media-alta transformación IA",
        positionPct: 65,
        toneText: "text-[#1E40AF]",
        toneBg: "bg-[#EFF6FF] border-[#1D4ED8]/30",
        markerBg: "bg-[#1D4ED8]",
        summary: "Buen equilibrio entre asistencia tecnológica y decisiones técnicas o creativas supervisadas.",
      };
    case "media":
      return {
        label: "Transformación IA moderada",
        positionPct: 45,
        toneText: "text-[#047857]",
        toneBg: "bg-[#ECFDF5] border-[#059669]/30",
        markerBg: "bg-[#059669]",
        summary: "La IA apoya en documentación y análisis, mientras el trabajo presencial y humano sigue siendo central.",
      };
    default:
      return {
        label: "Alta ventaja humana presencial",
        positionPct: 24,
        toneText: "text-[#047857]",
        toneBg: "bg-[#ECFDF5] border-[#059669]/30",
        markerBg: "bg-[#059669]",
        summary: "Alta resistencia a la automatización por interacción directa, campo o destreza manual especializada.",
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
            career.id,
            career.nombre,
            career.area,
            career.tipo,
            career.intereses_afines.join(" "),
            career.salidas_laborales.join(" "),
            career.cursos_relacionados.join(" "),
          ].join(" ")
        );
        const matchesAny = Array.from(expandedTerms).some((term) => haystack.includes(term));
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

  return (
    <section
      id="explorador-carreras"
      aria-label="Explorador interactivo del catálogo oficial de 40 carreras"
      className="no-print space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
            Explorador Directo · Sin registro ni campos &quot;ND&quot;
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-[#0F172A] sm:text-2xl">
            Explora las {items.length} carreras y programas técnicos oficiales
          </h2>
        </div>
        <span className="text-xs font-medium tabular-nums text-[#475569]">
          Mostrando {filtered.length} de {items.length} opciones
        </span>
      </div>

      {/* Barra de búsqueda semántica y filtros */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <label htmlFor="career-search-input" className="sr-only">
              Buscar carrera, área o tema de interés
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              id="career-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre o interés (ej. programación, salud, diseño, máquinas)..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pr-9 pl-10 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setQuery("")}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-6">
            <label htmlFor="career-area-filter" className="sr-only">
              Filtrar por área profesional
            </label>
            <select
              id="career-area-filter"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="todas">Todas las áreas del catálogo</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtros rápidos de modalidad">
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
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#122B5B] bg-[#122B5B] text-white"
                    : "border-[#CBD5E1] bg-[#F8FAFC] text-[#334155] hover:border-[#1D4ED8] hover:text-[#0F172A]"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Layout de 2 columnas estilo CareerExplorer: Lista izquierda + Ficha Sticky derecha */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 text-center">
          <p className="text-sm font-bold text-[#0F172A]">
            No encontramos carreras con esa combinación de filtros.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTypeFilter("todas");
              setAreaFilter("todas");
            }}
            className="btn-tactile-surface mt-3 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Lista scrolleable izquierda */}
          <div
            role="listbox"
            aria-label="Lista de carreras filtradas"
            className="max-h-[540px] space-y-2 overflow-y-auto pr-1 lg:col-span-5"
          >
            {filtered.map((item) => {
              const c = item.career;
              const isSelected = activeItem?.career.id === c.id;
              const isTech = c.tipo === "Programa técnico";
              const isPublic = c.pension_mensual_min_soles_ref === 0;

              return (
                <button
                  key={c.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                    isSelected
                      ? "border-[#1D4ED8] border-l-4 bg-[#EFF6FF]/75 shadow-xs"
                      : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-[#0F172A]">{c.nombre}</p>
                    <span className="shrink-0 text-[11px] font-semibold tabular-nums text-[#64748B]">
                      {c.id}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1 font-medium">
                      {isTech ? (
                        <Wrench className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      ) : (
                        <GraduationCap className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                      )}
                      <span className="tabular-nums">{c.duracion_anios} años</span>
                    </span>
                    <span
                      className={`tabular-nums font-semibold ${
                        isPublic ? "text-[#047857]" : "text-[#475569]"
                      }`}
                    >
                      {isPublic
                        ? `Pública S/ 0 – S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}`
                        : `S/ ${c.pension_mensual_min_soles_ref.toLocaleString("es-PE")} – S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ficha Sticky Derecha (patrón CareerExplorer + exactamente 3 badges vitales) */}
          {activeItem && aiMeter && (
            <aside
              aria-label={`Detalle oficial de ${activeItem.career.nombre}`}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#475569]">
                    {activeItem.career.area} · Código oficial {activeItem.career.id}
                  </p>
                  <h3 className="mt-1 text-2xl font-extrabold text-[#0F172A]">
                    {activeItem.career.nombre}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Verificar SUNEDU / MINEDU
                </span>
              </div>

              {/* Exactamente las 3 señales vitales permitidas */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold tabular-nums ${
                    activeItem.career.tipo === "Programa técnico"
                      ? "bg-[#ECFDF5] text-[#047857]"
                      : "bg-[#EFF6FF] text-[#1E40AF]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {activeItem.career.duracion_anios} años · {activeItem.career.tipo}
                </span>

                <span
                  className={`rounded-lg px-2.5 py-1 font-bold tabular-nums ${
                    activeItem.career.pension_mensual_min_soles_ref === 0
                      ? "bg-[#ECFDF5] text-[#047857]"
                      : "bg-[#F1F5F9] text-[#334155]"
                  }`}
                >
                  {formatPension(
                    activeItem.career.pension_mensual_min_soles_ref,
                    activeItem.career.pension_mensual_max_soles_ref
                  )}
                </span>

                <span
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-bold ${aiMeter.toneBg} ${aiMeter.toneText}`}
                >
                  <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                  {aiMeter.label}
                </span>
              </div>

              {/* Medidor lineal de Impacto IA vs. Ventaja Humana (estilo CareerExplorer) */}
              <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                  <span>Impacto IA vs. Ventaja Humana (2026–2030)</span>
                  <span className={aiMeter.toneText}>{aiMeter.label}</span>
                </div>
                <div className="relative mt-3 h-2.5 w-full rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full rounded-full ${aiMeter.markerBg}`}
                    style={{ width: `${aiMeter.positionPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#64748B]">
                  <span>Mayor peso presencial</span>
                  <span>Híbrido IA + criterio</span>
                  <span>Alta automatización base</span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#475569]">{aiMeter.summary}</p>
              </div>

              {/* Contenido editorial limpio (cero tarjetas anidadas) */}
              <div className="mt-5 space-y-3 text-xs leading-relaxed text-[#475569] sm:text-sm">
                {activeItem.diaReal && (
                  <p>
                    <strong className="text-[#0F172A]">Un martes típico:</strong>{" "}
                    {activeItem.diaReal}
                  </p>
                )}
                <p>
                  <strong className="text-[#0F172A]">Salidas laborales (CSV oficial):</strong>{" "}
                  {activeItem.career.salidas_laborales.join(" · ")}
                </p>
                <p>
                  <strong className="text-[#0F172A]">Cursos relacionados:</strong>{" "}
                  {activeItem.career.cursos_relacionados.join(", ")}
                </p>
                <p>
                  <strong className="text-[#0F172A]">Requisitos referenciales:</strong>{" "}
                  {activeItem.career.requisitos}
                </p>
              </div>

              {activeItem.habilidadesHumanas.length > 0 && (
                <div className="mt-4 border-t border-[#E2E8F0] pt-4">
                  <p className="text-xs font-bold text-[#0F172A]">
                    Habilidades humanas que ganan valor frente a la IA:
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#334155]">
                    {activeItem.habilidadesHumanas.slice(0, 3).map((h) => (
                      <li key={h} className="flex items-start gap-1.5">
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]"
                          aria-hidden="true"
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                <p className="text-xs text-[#475569]">
                  ¿Quieres comprobar si encaja con tu perfil y presupuesto?
                </p>
                <button
                  type="button"
                  onClick={onStartGuided}
                  className="btn-tactile-coral inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  Contrastar con mis 3 rutas
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
