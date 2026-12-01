"use client";

import React from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { Clock, Compass, Wallet } from "lucide-react";
import type { RiasecKey, RutaRecomendada } from "@/lib/schemas";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { RMV_PERU_SOLES } from "@/lib/compare-metrics";
import { Card, CardContent } from "@/components/ui/card";

const AXIS_INFO: { key: RiasecKey; label: string; plain: string }[] = [
  { key: "R", label: "Práctico", plain: "Hacer, reparar, operar o construir cosas concretas" },
  { key: "I", label: "Analítico", plain: "Investigar, analizar datos y resolver problemas" },
  { key: "A", label: "Creativo", plain: "Diseñar, comunicar o crear piezas originales" },
  { key: "S", label: "Social", plain: "Acompañar, enseñar o cuidar a otras personas" },
  { key: "E", label: "Gestión", plain: "Organizar equipos, liderar proyectos o emprender" },
  { key: "C", label: "Orden", plain: "Llevar control, procesos claros y precisión" },
];

export function RiasecRadarChart({
  ejesDominantes,
  brechaExposicion,
}: {
  ejesDominantes: RiasecKey[];
  brechaExposicion: RiasecKey[];
}) {
  const scored = AXIS_INFO.map((axis) => {
    const rank = ejesDominantes.indexOf(axis.key);
    const isGap = brechaExposicion.includes(axis.key);
    let tier: "principal" | "complementario" | "explorar" | "base" = "base";
    let tag = "Base";
    let tagClass = "bg-[#F1F5F9] text-[#475569]";
    let nivel = 1;

    if (rank === 0) {
      tier = "principal";
      tag = "Señal principal";
      tagClass = "bg-[#DCFCE7] text-[#15803D]";
      nivel = 4;
    } else if (rank === 1 || rank === 2) {
      tier = "complementario";
      tag = "Complementaria";
      tagClass = "bg-[#EEF2F8] text-[#0B1B3A]";
      nivel = 3;
    } else if (isGap) {
      tier = "explorar";
      tag = "Por explorar";
      tagClass = "bg-[#FFFBEB] text-[#92400E]";
      nivel = 2;
    }

    return { ...axis, rank, tier, tag, tagClass, nivel };
  });

  const ordered = [...scored].sort((a, b) => {
    const order = { principal: 0, complementario: 1, explorar: 2, base: 3 };
    if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
    return (a.rank === -1 ? 99 : a.rank) - (b.rank === -1 ? 99 : b.rank);
  });

  const radarData = scored.map((item) => ({
    eje: item.label,
    perfil: item.nivel,
  }));

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1B3A]">
              <Compass className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
              <span>Mapa radar de lo que más destacó en tus respuestas</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Traducimos tus intereses, fortalezas y escenarios a 6 señales cotidianas (mapa cualitativo sin porcentajes inventados).
            </p>
          </div>
          <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-extrabold text-[#15803D]">
            Basado en tus respuestas
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
          {/* Gráfico Araña / Radar */}
          <div className="h-[240px] w-full md:col-span-5">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="74%">
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis
                  dataKey="eje"
                  tick={{ fill: "#0F172A", fontSize: 12, fontWeight: 700 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 4]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="Tu perfil"
                  dataKey="perfil"
                  stroke="#0B1B3A"
                  fill="#0F766E"
                  fillOpacity={0.25}
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#0B1B3A" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Lista clara de lectura rápida */}
          <ul
            className="space-y-2.5 md:col-span-7"
            aria-label="Señales cualitativas de intereses"
          >
            {ordered.map((item) => (
              <li
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-extrabold text-[#0B1B3A]">
                    {item.label}:
                  </span>{" "}
                  <span className="text-[#475569]">{item.plain}</span>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${item.tagClass}`}
                >
                  {item.tag}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export function CostVsSalaryChart({ rutas }: { rutas: RutaRecomendada[] }) {
  let maxScale = 4000;
  for (const r of rutas) {
    const sal = getCareerSalaryRange(r.carreraId);
    maxScale = Math.max(
      maxScale,
      sal.max,
      r.datosOficialesCsv.pension_mensual_max_soles_ref
    );
  }
  maxScale = Math.ceil(maxScale / 1000) * 1000;
  const rmvPct = Math.min(100, Math.round((RMV_PERU_SOLES / maxScale) * 100));

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1B3A]">
              <Wallet className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
              <span>Pensión referencial vs. Sueldo inicial* (S/ por mes)</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Montos visibles directo sin pasar el mouse · Línea punteada = RMV Perú (S/{" "}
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

        <div className="space-y-3.5">
          {rutas.map((r) => {
            const c = r.datosOficialesCsv;
            const theme = getPlanTheme(r.rol);
            const sal = getCareerSalaryRange(r.carreraId);
            const cost = getCareerCostInfo(
              c.pension_mensual_min_soles_ref,
              c.pension_mensual_max_soles_ref
            );
            const salMinPct = Math.round((sal.min / maxScale) * 100);
            const salMaxPct = Math.round((sal.max / maxScale) * 100);
            const salWidth = Math.max(10, salMaxPct - salMinPct);
            const pensionPct = Math.round(
              (c.pension_mensual_max_soles_ref / maxScale) * 100
            );

            return (
              <div
                key={r.carreraId}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${theme.solidBg} text-white`}
                    >
                      {theme.shortTitle}
                    </span>
                    <p className="text-sm font-extrabold text-[#0B1B3A]">
                      {c.nombre}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums text-[#15803D]">
                    {sal.label}
                  </span>
                </div>

                <div className="relative mt-2.5 h-6 w-full overflow-hidden rounded-lg bg-[#E2E8F0]/75">
                  <div
                    style={{ left: `${rmvPct}%` }}
                    className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-dashed border-[#475569]"
                  />
                  <div
                    style={{ width: `${salMinPct}%` }}
                    className="absolute inset-y-0 left-0 bg-[#16A34A]/20"
                  />
                  <div
                    style={{ left: `${salMinPct}%`, width: `${salWidth}%` }}
                    className="absolute inset-y-0.5 flex min-w-[64px] items-center justify-center rounded-md bg-[#16A34A] px-1.5 text-xs font-extrabold tabular-nums text-white"
                  >
                    <span className="truncate">
                      ~S/ {Math.round((sal.min + sal.max) / 2).toLocaleString("es-PE")}
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-bold tabular-nums ${
                      cost.hasPublic ? "text-[#15803D]" : "text-[#C2410C]"
                    }`}
                  >
                    {cost.chipText}
                  </span>
                  <div className="h-2.5 w-28 overflow-hidden rounded-full bg-[#E2E8F0] sm:w-40">
                    <div
                      style={{ width: `${Math.max(6, pensionPct)}%` }}
                      className="h-full rounded-full bg-[#F25C1F]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs font-semibold tabular-nums text-[#475569]">
          <span>S/ 0</span>
          <span>RMV S/ {RMV_PERU_SOLES.toLocaleString("es-PE")}</span>
          <span>S/ {Math.round(maxScale / 2).toLocaleString("es-PE")}</span>
          <span>S/ {maxScale.toLocaleString("es-PE")}/mes</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function RoiTimelineChart({ rutas }: { rutas: RutaRecomendada[] }) {
  const HORIZON = 8;

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#0B1B3A]">
              <Clock className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
              <span>Horizonte de 8 años: estudio y etapa posterior</span>
            </h3>
            <p className="mt-0.5 text-xs text-[#475569]">
              Años impresos en cada barra (nombres completos). La etapa posterior no garantiza empleo inmediato.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#0B1B3A]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#0B1B3A]" />
              Estudiando
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#15803D]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
              Post-egreso
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {rutas.map((r) => {
            const c = r.datosOficialesCsv;
            const theme = getPlanTheme(r.rol);
            const studyYears = Math.min(c.duracion_anios, HORIZON);
            const workYears = Math.max(0, HORIZON - studyYears);
            const studyPct = Math.round((studyYears / HORIZON) * 100);
            const workPct = 100 - studyPct;

            return (
              <div key={r.carreraId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${theme.solidBg} text-white`}
                    >
                      {theme.shortTitle}
                    </span>
                    <span className="font-extrabold text-[#0B1B3A]">
                      {c.nombre}
                    </span>
                  </div>
                  <span className="font-bold tabular-nums text-[#475569]">
                    {c.duracion_anios} años ({c.tipo === "Programa técnico" ? "Técnica" : "Univ."})
                  </span>
                </div>
                <div className="flex h-7 w-full overflow-hidden rounded-lg text-xs font-extrabold tabular-nums">
                  <div
                    style={{ width: `${studyPct}%` }}
                    className="flex items-center justify-center bg-[#0B1B3A] px-2 text-white"
                  >
                    {studyYears}a estudio
                  </div>
                  {workYears > 0 && (
                    <div
                      style={{ width: `${workPct}%` }}
                      className="flex items-center justify-center bg-[#16A34A] px-2 text-white"
                    >
                      {workYears}a post-egreso
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
