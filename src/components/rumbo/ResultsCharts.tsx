"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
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

const AXIS_LABELS: { key: RiasecKey; label: string }[] = [
  { key: "R", label: "Práctico" },
  { key: "I", label: "Analítico" },
  { key: "A", label: "Creativo" },
  { key: "S", label: "Social" },
  { key: "E", label: "Gestión" },
  { key: "C", label: "Orden" },
];

const radarConfig: ChartConfig = {
  afinidad: {
    label: "Afinidad detectada",
    color: "#16A34A",
  },
};

export function RiasecRadarChart({
  ejesDominantes,
  brechaExposicion,
}: {
  ejesDominantes: RiasecKey[];
  brechaExposicion: RiasecKey[];
}) {
  const data = AXIS_LABELS.map(({ key, label }) => {
    const rank = ejesDominantes.indexOf(key);
    let score = 38;
    if (rank === 0) score = 95;
    else if (rank === 1) score = 82;
    else if (rank === 2) score = 68;
    else if (brechaExposicion.includes(key)) score = 54;
    return { eje: label, afinidad: score };
  });

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#0B1B3A]">
              Tu Brújula Vocacional (6 ejes RIASEC)
            </h3>
            <p className="text-xs text-[#475569]">
              Resumen visual de por qué surgieron tus 3 caminos reversibles.
            </p>
          </div>
          <span className="rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-bold text-[#15803D]">
            Motor determinista
          </span>
        </div>

        <ChartContainer config={radarConfig} className="h-[230px]">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="#E2E8F0" />
            <PolarAngleAxis
              dataKey="eje"
              tick={{ fill: "#0B1B3A", fontSize: 12, fontWeight: 700 }}
            />
            <ChartTooltip
              content={<ChartTooltipContent valueSuffix="%" />}
            />
            <Radar
              name="Afinidad"
              dataKey="afinidad"
              stroke="#16A34A"
              strokeWidth={2.5}
              fill="#16A34A"
              fillOpacity={0.22}
            />
          </RadarChart>
        </ChartContainer>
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
