"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  FolderKanban,
  GraduationCap,
  Plus,
  Rocket,
  Scale,
  TrendingUp,
  Wallet,
  Wrench,
  X,
} from "lucide-react";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const AI_SHORT_LABEL: Record<CatalogExplorerItem["nivelTransformacion"], string> = {
  alta: "Alta transf. IA",
  "media-alta": "Media-alta IA",
  media: "Moderada IA",
  "baja-media": "Alta ventaja presencial",
};

const HORIZON_YEARS = 8;

interface CatalogCompareGridProps {
  items: CatalogExplorerItem[];
  onRemove: (id: string) => void;
  onOpenDetail: (item: CatalogExplorerItem) => void;
  onBackToExplore: () => void;
}

export function CatalogCompareGrid({
  items,
  onRemove,
  onOpenDetail,
  onBackToExplore,
}: CatalogCompareGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
        <Scale className="mx-auto h-10 w-10 text-[#0B1B3A]" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-bold text-[#0B1B3A]">
          Aún no elegiste carreras para comparar
        </h3>
        <p className="mt-1 text-sm text-[#475569]">
          Toca <strong>+ Comparar</strong> en hasta 3 carreras del catálogo para ver su duración oficial, costos referenciales, proyectos y salidas lado a lado.
        </p>
        <div className="mt-5">
          <Button variant="primary" onClick={onBackToExplore}>
            Volver a explorar carreras
          </Button>
        </div>
      </div>
    );
  }

  // Duración oficial del CSV (estudio vs. años generando ingresos en horizonte de 8 años)
  const durationChartData = items.map((item) => {
    const c = item.career;
    const estudio = Math.min(c.duracion_anios, HORIZON_YEARS);
    const ingresos = Math.max(0, HORIZON_YEARS - estudio);
    return {
      carrera: c.nombre.length > 18 ? `${c.nombre.slice(0, 16)}…` : c.nombre,
      estudio,
      ingresos,
    };
  });

  const durationConfig: ChartConfig = {
    estudio: { label: "Años de estudio (CSV)", color: "#0B1B3A" },
    ingresos: { label: "Años generando ingresos (horizonte 8a)", color: "#16A34A" },
  };

  const moneyChartData = items.map((item) => {
    const c = item.career;
    const sal = getCareerSalaryRange(c.id);
    const avgSal = Math.round((sal.min + sal.max) / 2);
    const refPension =
      c.pension_mensual_min_soles_ref === 0
        ? Math.round(c.pension_mensual_max_soles_ref * 0.4)
        : Math.round(
            (c.pension_mensual_min_soles_ref + c.pension_mensual_max_soles_ref) / 2
          );
    return {
      carrera: c.nombre.length > 18 ? `${c.nombre.slice(0, 16)}…` : c.nombre,
      sueldo: avgSal,
      pension: refPension,
    };
  });

  const moneyConfig: ChartConfig = {
    pension: { label: "Pensión ref. (S/ mes)", color: "#F25C1F" },
    sueldo: { label: "Sueldo inicial ref. (S/ mes)", color: "#16A34A" },
  };

  return (
    <div className="space-y-6">
      {/* Bloque superior: 2 gráficas lado a lado aprovechando el ancho */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="border-[#E2E8F0] bg-white">
          <CardContent className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1B3A]">
                  <Clock className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>Duración oficial: estudio vs. ingresos (8 años)</span>
                </h3>
                <p className="text-xs text-[#64748B]">
                  Calculado directamente con los años oficiales del catálogo CSV (sin proyecciones inventadas).
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0B1B3A]" />
                  Estudio
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
                  Ingresos
                </span>
              </div>
            </div>

            <ChartContainer config={durationConfig} className="h-[224px]">
              <BarChart data={durationChartData} margin={{ left: 0, right: 12, top: 6 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="carrera" tick={{ fontSize: 11, fontWeight: 600 }} />
                <YAxis
                  domain={[0, HORIZON_YEARS]}
                  tickFormatter={(v) => `${v}a`}
                  tick={{ fontSize: 11 }}
                  width={36}
                />
                <ChartTooltip content={<ChartTooltipContent valueSuffix=" años" />} />
                <Bar
                  dataKey="estudio"
                  stackId="dur"
                  fill="#0B1B3A"
                  radius={[0, 0, 6, 6]}
                  barSize={26}
                />
                <Bar
                  dataKey="ingresos"
                  stackId="dur"
                  fill="#16A34A"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-[#E2E8F0] bg-white">
          <CardContent className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1B3A]">
                  <Wallet className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                  <span>Sueldo inicial vs. Pensión ref. (S/ por mes)</span>
                </h3>
                <p className="text-xs text-[#64748B]">
                  Estimación referencial del equipo (validar en MTPE Mi Carrera) vs. CSV.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#F25C1F]" />
                  Pensión ref.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" />
                  Sueldo inicial
                </span>
              </div>
            </div>

            <ChartContainer config={moneyConfig} className="h-[224px]">
              <BarChart data={moneyChartData} margin={{ left: 0, right: 12, top: 6 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="carrera" tick={{ fontSize: 11, fontWeight: 600 }} />
                <YAxis tickFormatter={(v) => `S/${v}`} tick={{ fontSize: 11 }} width={52} />
                <ChartTooltip content={<ChartTooltipContent valuePrefix="S/ " />} />
                <Bar dataKey="pension" fill="#F25C1F" radius={[6, 6, 0, 0]} barSize={24} />
                <Bar dataKey="sueldo" fill="#16A34A" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Comparador completo lado a lado (toda la ficha visible sin abrir modales) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {items.map((item, idx) => {
          const c = item.career;
          const isTech = c.tipo === "Programa técnico";
          const cost = getCareerCostInfo(
            c.pension_mensual_min_soles_ref,
            c.pension_mensual_max_soles_ref
          );
          const salary = getCareerSalaryRange(c.id);
          const market = getCareerMarketContext(c);

          return (
            <article
              key={c.id}
              className="flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2 bg-[#0B1B3A] p-5 text-white">
                  <div className="min-w-0">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                      style={{
                        backgroundColor:
                          idx === 0 ? "#16A34A" : idx === 1 ? "#F25C1F" : "#334155",
                      }}
                    >
                      {c.area}
                    </span>
                    <h3 className="mt-2 break-words text-xl font-bold leading-snug text-white">
                      {c.nombre}
                    </h3>
                  </div>
                  <button
                    type="button"
                    aria-label={`Quitar ${c.nombre}`}
                    onClick={() => onRemove(c.id)}
                    className="shrink-0 cursor-pointer rounded-lg p-1.5 text-[#CBD5E1] hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4 p-5 text-sm">
                  {/* Datos oficiales CSV + Sueldo */}
                  <dl className="space-y-2 rounded-xl bg-[#F8FAFC] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
                        {isTech ? (
                          <Wrench className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        ) : (
                          <GraduationCap className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                        )}
                        <span>Duración</span>
                      </dt>
                      <dd className="font-semibold tabular-nums text-[#0F172A]">
                        {c.duracion_anios} años ({isTech ? "Técnica" : "Univ."})
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
                        <Wallet className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        <span>Costo ref.</span>
                      </dt>
                      <dd
                        className={`text-right font-semibold tabular-nums ${
                          cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                        }`}
                      >
                        {cost.chipText}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-1.5 font-medium text-[#64748B]">
                        <Clock className="h-3.5 w-3.5 text-[#F25C1F]" aria-hidden="true" />
                        <span>Sueldo inicial*</span>
                      </dt>
                      <dd className="font-semibold tabular-nums text-[#0B1B3A]">
                        {salary.label}
                      </dd>
                    </div>
                  </dl>

                  {/* Un día real */}
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Cómo es un día real
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                      {item.diaReal}
                    </p>
                  </div>

                  {/* Demanda actual */}
                  <div className="rounded-xl border border-[#E2E8F0] p-3">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#0B1B3A]">
                      <TrendingUp className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      <span>Demanda actual</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#15803D]">
                      {market.demandaNivel}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#64748B]">
                      Fuente: {market.fuenteDemanda}
                    </p>
                  </div>

                  {/* Proyectos típicos */}
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      <FolderKanban className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                      <span>Proyectos que harás</span>
                    </p>
                    <ul className="mt-1.5 space-y-1 text-xs text-[#334155]">
                      {market.proyectosTipicos.map((proy) => (
                        <li key={proy} className="flex items-start gap-1.5">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                            aria-hidden="true"
                          />
                          <span>{proy}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Oportunidades estudiando */}
                  <div className="rounded-xl bg-[#EEF2F8]/65 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#0B1B3A]">
                      <Rocket className="h-3.5 w-3.5 text-[#F25C1F]" aria-hidden="true" />
                      <span>Mientras estudias</span>
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                      {market.oportunidadesEstudiando}
                    </p>
                  </div>

                  {/* Trabajo Dependiente vs Independiente */}
                  <div className="grid grid-cols-1 gap-2 rounded-xl border border-[#E2E8F0] p-3 text-xs">
                    <div>
                      <p className="flex items-center gap-1.5 font-bold text-[#0B1B3A]">
                        <Building2 className="h-3.5 w-3.5 text-[#0B1B3A]" aria-hidden="true" />
                        <span>Trabajo dependiente</span>
                      </p>
                      <p className="mt-0.5 text-[#475569]">{market.trabajoDependiente}</p>
                    </div>
                    <div className="border-t border-[#E2E8F0] pt-2">
                      <p className="flex items-center gap-1.5 font-bold text-[#0B1B3A]">
                        <Briefcase className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                        <span>Trabajo independiente / propio</span>
                      </p>
                      <p className="mt-0.5 text-[#475569]">{market.trabajoIndependiente}</p>
                    </div>
                  </div>

                  {/* Impacto IA 2026–2030 + Micro-reto */}
                  <div className="rounded-xl bg-[#F0FDF4] p-3 text-xs">
                    <p className="font-bold text-[#15803D]">
                      Impacto IA 2026–2030: {AI_SHORT_LABEL[item.nivelTransformacion]}
                    </p>
                    <p className="mt-1 text-[#166534]">
                      <strong>Micro-reto 7 días:</strong> {item.microRetoTitulo}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E2E8F0] p-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onOpenDetail(item)}
                >
                  Ver ficha completa
                </Button>
              </div>
            </article>
          );
        })}

        {items.length < 3 && (
          <button
            type="button"
            onClick={onBackToExplore}
            className="flex min-h-[260px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]/50"
          >
            <Plus className="h-8 w-8 text-[#0B1B3A]" aria-hidden="true" />
            <span className="text-base font-bold text-[#0B1B3A]">
              Agregar otra carrera ({items.length}/3)
            </span>
            <span className="text-xs text-[#475569]">
              Compara una técnica de 3 años vs. universitaria
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
