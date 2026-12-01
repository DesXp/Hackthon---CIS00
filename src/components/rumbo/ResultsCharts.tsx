"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import type { RiasecKey, RutaRecomendada } from "@/lib/schemas";
import { getCareerSalaryRange } from "@/lib/career-ui-meta";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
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
  const ordered = AXIS_INFO.map((axis) => {
    const rank = ejesDominantes.indexOf(axis.key);
    const isGap = brechaExposicion.includes(axis.key);
    let tier: "principal" | "complementario" | "explorar" | "base" = "base";
    let tag = "Base";
    let barWidth = "w-1/4";
    let barColor = "bg-[#CBD5E1]";
    let tagClass = "bg-[#F1F5F9] text-[#475569]";

    if (rank === 0) {
      tier = "principal";
      tag = "Señal principal";
      barWidth = "w-full";
      barColor = "bg-[#16A34A]";
      tagClass = "bg-[#F0FDF4] text-[#15803D]";
    } else if (rank === 1 || rank === 2) {
      tier = "complementario";
      tag = "Señal complementaria";
      barWidth = rank === 1 ? "w-4/5" : "w-3/5";
      barColor = "bg-[#0B1B3A]";
      tagClass = "bg-[#EEF2F8] text-[#0B1B3A]";
    } else if (isGap) {
      tier = "explorar";
      tag = "Por explorar";
      barWidth = "w-2/5";
      barColor = "bg-[#D97706]";
      tagClass = "bg-[#FFFBEB] text-[#92400E]";
    }

    return { ...axis, rank, tier, tag, barWidth, barColor, tagClass };
  }).sort((a, b) => {
    const order = { principal: 0, complementario: 1, explorar: 2, base: 3 };
    if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
    return (a.rank === -1 ? 99 : a.rank) - (b.rank === -1 ? 99 : b.rank);
  });

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#0B1B3A]">
              Señales detectadas en tus respuestas
            </h3>
            <p className="text-xs text-[#475569]">
              Orden cualitativo de tus intereses (sin porcentajes inventados) usado para sugerir tus 3 rutas.
            </p>
          </div>
          <span className="rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-bold text-[#15803D]">
            Motor determinista
          </span>
        </div>

        <ul className="space-y-3" aria-label="Señales cualitativas de intereses">
          {ordered.map((item) => (
            <li key={item.key} className="space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#0B1B3A]">{item.label}</span>
                  <span className="ml-2 text-[#475569]">{item.plain}</span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${item.tagClass}`}
                >
                  {item.tag}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                <div className={`h-full rounded-full ${item.barColor} ${item.barWidth}`} />
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

const costSalaryConfig: ChartConfig = {
  pension: {
    label: "Pensión ref. (S/ mes)",
    color: "#F25C1F",
  },
  sueldo: {
    label: "Sueldo inicial ref. (S/ mes)",
    color: "#16A34A",
  },
};

export function CostVsSalaryChart({ rutas }: { rutas: RutaRecomendada[] }) {
  const data = rutas.map((r) => {
    const c = r.datosOficialesCsv;
    const salary = getCareerSalaryRange(r.carreraId);
    const avgSalary = Math.round((salary.min + salary.max) / 2);
    const refPension =
      c.pension_mensual_min_soles_ref === 0
        ? Math.round(c.pension_mensual_max_soles_ref * 0.4)
        : Math.round(
            (c.pension_mensual_min_soles_ref + c.pension_mensual_max_soles_ref) / 2
          );
    const shortName =
      c.nombre.length > 22 ? `${c.nombre.slice(0, 20)}…` : c.nombre;

    return {
      carrera: shortName,
      pension: refPension,
      sueldo: avgSalary,
    };
  });

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#0B1B3A]">
              Pensión referencial vs. Sueldo inicial (S/ por mes)
            </h3>
            <p className="text-xs text-[#475569]">
              Comparativa visual en soles (CSV de referencia vs. promedio inicial MTPE Mi Carrera).
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#F25C1F]" />
              Pensión ref.
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
              Sueldo inicial*
            </span>
          </div>
        </div>

        <ChartContainer config={costSalaryConfig} className="h-[240px]">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              tickFormatter={(v) => `S/ ${v}`}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="carrera"
              width={140}
              tick={{ fill: "#0B1B3A", fontSize: 11, fontWeight: 700 }}
            />
            <ChartTooltip
              content={<ChartTooltipContent valuePrefix="S/ " />}
            />
            <Bar dataKey="pension" fill="#F25C1F" radius={[0, 6, 6, 0]} barSize={14} />
            <Bar dataKey="sueldo" fill="#16A34A" radius={[0, 6, 6, 0]} barSize={14} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

const roiTimelineConfig: ChartConfig = {
  estudio: {
    label: "Años de estudio",
    color: "#0B1B3A",
  },
  ingresos: {
    label: "Años generando ingresos (horizonte 8a)",
    color: "#16A34A",
  },
};

export function RoiTimelineChart({ rutas }: { rutas: RutaRecomendada[] }) {
  const HORIZON = 8;
  const data = rutas.map((r) => {
    const c = r.datosOficialesCsv;
    const studyYears = Math.min(c.duracion_anios, HORIZON);
    const workYears = Math.max(0, HORIZON - studyYears);
    const shortName =
      c.nombre.length > 22 ? `${c.nombre.slice(0, 20)}…` : c.nombre;

    return {
      carrera: shortName,
      estudio: studyYears,
      ingresos: workYears,
    };
  });

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#0B1B3A]">
              Horizonte de 8 años: estudio vs. ingresos
            </h3>
            <p className="text-xs text-[#475569]">
              Una carrera técnica de 3 años te permite generar ingresos hasta 2–4 años antes.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#0B1B3A]" />
              Estudiando
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0F172A]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
              Generando ingresos
            </span>
          </div>
        </div>

        <ChartContainer config={roiTimelineConfig} className="h-[200px]">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 16 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 3" />
            <XAxis
              type="number"
              domain={[0, HORIZON]}
              tickFormatter={(v) => `${v}a`}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              type="category"
              dataKey="carrera"
              width={140}
              tick={{ fill: "#0B1B3A", fontSize: 11, fontWeight: 700 }}
            />
            <ChartTooltip
              content={<ChartTooltipContent valueSuffix=" años" />}
            />
            <Bar
              dataKey="estudio"
              stackId="timeline"
              fill="#0B1B3A"
              radius={[6, 0, 0, 6]}
              barSize={22}
            />
            <Bar
              dataKey="ingresos"
              stackId="timeline"
              fill="#16A34A"
              radius={[0, 6, 6, 0]}
              barSize={22}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
