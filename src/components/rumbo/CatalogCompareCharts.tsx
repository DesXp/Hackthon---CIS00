"use client";

import React, { useMemo, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Clock, Compass, TrendingUp, Wallet } from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  buildCompetencyRadarData,
  buildRealityRadarData,
  COMPARE_SERIES_STYLES,
  RMV_PERU_SOLES,
} from "@/lib/compare-metrics";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";
import { Card, CardContent } from "@/components/ui/card";

const HORIZON_YEARS = 8;

interface CatalogCompareChartsProps {
  items: CatalogExplorerItem[];
}

export function CatalogCompareCharts({ items }: CatalogCompareChartsProps) {
  const [radarMode, setRadarMode] = useState<"realidad" | "competencias">(
    "realidad"
  );

  const radarData = useMemo(
    () =>
      radarMode === "realidad"
        ? buildRealityRadarData(items)
        : buildCompetencyRadarData(items),
    [items, radarMode]
  );

  // Escala común en soles para que todas las barras sean 100% comparables entre sí
  const maxMoneyScale = useMemo(() => {
    let top = 4000;
    for (const item of items) {
      const sal = getCareerSalaryRange(item.career.id);
      top = Math.max(top, sal.max, item.career.pension_mensual_max_soles_ref);
    }
    return Math.ceil(top / 1000) * 1000;
  }, [items]);

  // Resumen instantáneo "En 1 vistazo" para padres y estudiantes
  const summary = useMemo(() => {
    const minDuration = Math.min(...items.map((i) => i.career.duracion_anios));
    const shortestList = items.filter(
      (i) => i.career.duracion_anios === minDuration
    );
    const shortest = shortestList[0];
    const shortestLabel =
      shortestList.length === items.length && items.length > 1
        ? `Todas duran ${minDuration} años`
        : shortestList.map((i) => i.career.nombre).join(" y ");

    const lowestCost = [...items].sort((a, b) => {
      const aPub = a.career.pension_mensual_min_soles_ref === 0 ? 0 : 1;
      const bPub = b.career.pension_mensual_min_soles_ref === 0 ? 0 : 1;
      if (aPub !== bPub) return aPub - bPub;
      return (
        a.career.pension_mensual_max_soles_ref -
        b.career.pension_mensual_max_soles_ref
      );
    })[0];
    const highestSalary = [...items].sort((a, b) => {
      const sa = getCareerSalaryRange(a.career.id);
      const sb = getCareerSalaryRange(b.career.id);
      return sb.min + sb.max - (sa.min + sa.max);
    })[0];

    const allSameDuration = shortestList.length === items.length;

    return {
      shortest,
      shortestLabel,
      allSameDuration,
      lowestCost,
      highestSalary,
      highestSalaryRange: getCareerSalaryRange(highestSalary.career.id),
      lowestCostInfo: getCareerCostInfo(
        lowestCost.career.pension_mensual_min_soles_ref,
        lowestCost.career.pension_mensual_max_soles_ref
      ),
    };
  }, [items]);

  const rmvPct = Math.min(100, Math.round((RMV_PERU_SOLES / maxMoneyScale) * 100));

  return (
    <div className="space-y-5">
      {/* Banda superior: Resumen en 1 vistazo (entendible en 2 segundos) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            <Clock className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
            <span>Menor tiempo de estudio</span>
          </p>
          <p className="mt-1.5 text-base font-extrabold text-[#0B1B3A]">
            {summary.shortestLabel}
          </p>
          <p className="mt-0.5 text-xs text-[#475569]">
            {summary.shortest.career.duracion_anios} años (
            {summary.shortest.career.tipo === "Programa técnico"
              ? "Técnica"
              : "Universitaria"}
            ) · {Math.max(0, HORIZON_YEARS - summary.shortest.career.duracion_anios)}{" "}
            años libres en horizonte de 8a
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            <Wallet className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
            <span>Pensión más manejable</span>
          </p>
          <p className="mt-1.5 text-base font-extrabold text-[#0B1B3A]">
            {summary.lowestCost.career.nombre}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#15803D]">
            {summary.lowestCostInfo.chipText}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
            <TrendingUp className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
            <span>Mayor sueldo inicial ref.*</span>
          </p>
          <p className="mt-1.5 text-base font-extrabold text-[#0B1B3A]">
            {summary.highestSalary.career.nombre}
          </p>
          <p className="mt-0.5 text-xs font-semibold tabular-nums text-[#0F172A]">
            {summary.highestSalaryRange.label}
          </p>
        </div>
      </div>

      {/* Dos paneles visuales principales lado a lado */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* PANEL 1 (5 cols): Gráfico Araña / Radar de 6 ejes */}
        <Card className="border-[#E2E8F0] bg-white lg:col-span-5">
          <CardContent className="flex h-full flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1B3A]">
                    <Compass className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                    <span>Mapa radar comparativo</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    {radarMode === "realidad"
                      ? "Compara 6 factores clave de futuro laboral (escala 1 a 5)."
                      : "Compara qué habilidades exige más cada carrera (escala 1 a 5)."}
                  </p>
                </div>
              </div>

              {/* Selector de modo del Radar */}
              <div
                role="tablist"
                aria-label="Tipo de mapa radar"
                className="mt-3 inline-flex w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={radarMode === "realidad"}
                  onClick={() => setRadarMode("realidad")}
                  className={`flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
                    radarMode === "realidad"
                      ? "bg-[#0B1B3A] text-white shadow-xs"
                      : "text-[#475569] hover:text-[#0B1B3A]"
                  }`}
                >
                  Realidad laboral
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={radarMode === "competencias"}
                  onClick={() => setRadarMode("competencias")}
                  className={`flex-1 cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-extrabold transition-colors ${
                    radarMode === "competencias"
                      ? "bg-[#0B1B3A] text-white shadow-xs"
                      : "text-[#475569] hover:text-[#0B1B3A]"
                  }`}
                >
                  Competencias que pide
                </button>
              </div>
            </div>

            <div className="my-2 h-[330px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis
                    dataKey="eje"
                    tick={{ fill: "#0F172A", fontSize: 12, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    tickCount={6}
                    tick={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #CBD5E1",
                      fontSize: "12px",
                      fontWeight: 600,
                    }}
                    formatter={(value, name) => [
                      value !== undefined ? `${value} / 5` : "—",
                      String(name ?? ""),
                    ]}
                  />
                  {items.map((item, idx) => {
                    const style = COMPARE_SERIES_STYLES[idx] ?? COMPARE_SERIES_STYLES[0];
                    return (
                      <Radar
                        key={item.career.id}
                        name={item.career.nombre}
                        dataKey={`c${idx}`}
                        stroke={style.hex}
                        fill={style.hex}
                        fillOpacity={0.16}
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: style.hex }}
                      />
                    );
                  })}
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Leyenda completa sin nombres cortados */}
            <div className="space-y-2 border-t border-[#E2E8F0] pt-3">
              <div className="flex flex-wrap gap-2">
                {items.map((item, idx) => {
                  const style = COMPARE_SERIES_STYLES[idx] ?? COMPARE_SERIES_STYLES[0];
                  return (
                    <span
                      key={item.career.id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#0F172A]"
                    >
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: style.hex }}
                        aria-hidden="true"
                      />
                      <span>{item.career.nombre}</span>
                    </span>
                  );
                })}
              </div>
              <p className="text-xs text-[#475569]">
                <strong>Cómo leerlo:</strong> cuanto más afuera llega el borde de color, más destaca esa carrera en ese eje (1 bajo · 5 muy alto).
              </p>
            </div>
          </CardContent>
        </Card>

        {/* PANEL 2 (7 cols): Sueldo vs Pensión + Línea de tiempo con números SIEMPRE visibles */}
        <Card className="border-[#E2E8F0] bg-white lg:col-span-7">
          <CardContent className="space-y-5 p-5">
            {/* Subbloque A: Sueldo inicial (rango real) vs Pensión ref. */}
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1B3A]">
                    <Wallet className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                    <span>Dinero real al mes: Sueldo inicial* vs. Pensión</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-[#475569]">
                    Números visibles directo sin pasar el mouse · Línea gris = RMV Perú (S/{" "}
                    {RMV_PERU_SOLES.toLocaleString("es-PE")}).
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                    <span className="h-2.5 w-4 rounded-xs bg-[#16A34A]" />
                    Rango sueldo inicial*
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#C2410C]">
                    <span className="h-2.5 w-4 rounded-xs bg-[#F25C1F]" />
                    Pensión privada máx.
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-3.5">
                {items.map((item, idx) => {
                  const c = item.career;
                  const style = COMPARE_SERIES_STYLES[idx] ?? COMPARE_SERIES_STYLES[0];
                  const sal = getCareerSalaryRange(c.id);
                  const hasPublic = c.pension_mensual_min_soles_ref === 0;
                  const salMinPct = Math.round((sal.min / maxMoneyScale) * 100);
                  const salMaxPct = Math.round((sal.max / maxMoneyScale) * 100);
                  const salRangeWidth = Math.max(8, salMaxPct - salMinPct);
                  const pensionMaxPct = Math.round(
                    (c.pension_mensual_max_soles_ref / maxMoneyScale) * 100
                  );

                  return (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: style.hex }}
                            aria-hidden="true"
                          />
                          <p className="text-sm font-extrabold text-[#0B1B3A]">
                            {c.nombre}
                          </p>
                        </div>
                        <span className="text-xs font-extrabold tabular-nums text-[#15803D]">
                          Sueldo ref.: {sal.label}
                        </span>
                      </div>

                      {/* Pista 1: Barra de rango salarial + línea de referencia RMV */}
                      <div className="mt-2.5">
                        <div className="relative h-6 w-full overflow-hidden rounded-lg bg-[#E2E8F0]/75">
                          {/* Línea de referencia RMV Perú */}
                          <div
                            style={{ left: `${rmvPct}%` }}
                            className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-dashed border-[#475569]"
                            title={`RMV Perú: S/ ${RMV_PERU_SOLES}`}
                          />
                          {/* Tramo suave desde 0 hasta mínimo salarial */}
                          <div
                            style={{ width: `${salMinPct}%` }}
                            className="absolute inset-y-0 left-0 bg-[#16A34A]/20"
                          />
                          {/* Rango real min–max resaltado */}
                          <div
                            style={{
                              left: `${salMinPct}%`,
                              width: `${salRangeWidth}%`,
                            }}
                            className="absolute inset-y-0.5 flex min-w-[64px] items-center justify-center rounded-md bg-[#16A34A] px-1.5 text-xs font-extrabold tabular-nums text-white shadow-xs"
                          >
                            <span className="truncate">
                              ~S/ {Math.round((sal.min + sal.max) / 2).toLocaleString("es-PE")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Pista 2: Pensión mensual referencial */}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          {hasPublic ? (
                            <span className="rounded-md bg-[#DCFCE7] px-2 py-0.5 font-extrabold text-[#15803D]">
                              Pública S/ 0
                            </span>
                          ) : (
                            <span className="rounded-md bg-[#FFF7ED] px-2 py-0.5 font-extrabold text-[#C2410C]">
                              Solo privada
                            </span>
                          )}
                          <span className="font-semibold tabular-nums text-[#475569]">
                            {hasPublic
                              ? `Privada hasta S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}/mes`
                              : `S/ ${c.pension_mensual_min_soles_ref.toLocaleString("es-PE")} – S/ ${c.pension_mensual_max_soles_ref.toLocaleString("es-PE")}/mes`}
                          </span>
                        </div>
                        <div className="relative h-2.5 w-28 overflow-hidden rounded-full bg-[#E2E8F0] sm:w-40">
                          <div
                            style={{ width: `${Math.max(6, pensionMaxPct)}%` }}
                            className="h-full rounded-full bg-[#F25C1F]"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Escala horizontal visible para leer las barras sin adivinar */}
              <div className="mt-2 flex items-center justify-between text-xs font-semibold tabular-nums text-[#475569]">
                <span>S/ 0</span>
                <span>RMV S/ {RMV_PERU_SOLES.toLocaleString("es-PE")}</span>
                <span>
                  S/ {Math.round(maxMoneyScale / 2).toLocaleString("es-PE")}
                </span>
                <span>S/ {maxMoneyScale.toLocaleString("es-PE")}/mes</span>
              </div>
            </div>

            {/* Subbloque B: Línea de tiempo de 8 años con años escritos dentro */}
            <div className="border-t border-[#E2E8F0] pt-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-extrabold text-[#0B1B3A]">
                    <Clock className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                    <span>Horizonte de 8 años: estudiando vs. egresado</span>
                  </h4>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 text-[#0B1B3A]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#0B1B3A]" />
                    Estudio oficial
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
                    Años post-egreso
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.map((item, idx) => {
                  const c = item.career;
                  const style = COMPARE_SERIES_STYLES[idx] ?? COMPARE_SERIES_STYLES[0];
                  const study = Math.min(c.duracion_anios, HORIZON_YEARS);
                  const work = Math.max(0, HORIZON_YEARS - study);
                  const studyPct = Math.round((study / HORIZON_YEARS) * 100);
                  const workPct = 100 - studyPct;
                  const isFastest =
                    !summary.allSameDuration &&
                    c.duracion_anios === summary.shortest.career.duracion_anios;

                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-1.5 font-extrabold text-[#0B1B3A]">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: style.hex }}
                            aria-hidden="true"
                          />
                          <span>{c.nombre}</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isFastest && (
                            <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-xs font-extrabold text-[#15803D]">
                              Sale antes
                            </span>
                          )}
                          <span className="font-bold tabular-nums text-[#475569]">
                            {c.duracion_anios} años ({c.tipo === "Programa técnico" ? "Técnica" : "Univ."})
                          </span>
                        </div>
                      </div>
                      <div className="flex h-7 w-full overflow-hidden rounded-lg text-xs font-extrabold tabular-nums">
                        <div
                          style={{ width: `${studyPct}%` }}
                          className="flex items-center justify-center bg-[#0B1B3A] px-2 text-white"
                        >
                          {study}a estudio
                        </div>
                        {work > 0 && (
                          <div
                            style={{ width: `${workPct}%` }}
                            className="flex items-center justify-center bg-[#16A34A] px-2 text-white"
                          >
                            {work}a egresado
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-[#475569]">
                *Sueldos iniciales referenciales (contrastar en MTPE Mi Carrera). Pensiones y duración provienen del catálogo oficial; los años post-egreso no garantizan empleo inmediato.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
