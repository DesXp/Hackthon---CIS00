"use client";

import React from "react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CostVsSalaryChart } from "@/components/rumbo/ResultsCharts";

interface ResultsComparePanelProps {
  rutas: RutaRecomendada[];
}

export function ResultsComparePanel({ rutas }: ResultsComparePanelProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold text-[#0B1B3A]">
          Compara tus 3 rutas de un vistazo
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Duración, costo mensual real en soles, requisitos, sueldo inicial referencial y salidas laborales.
        </p>
      </div>

      {/* Gráfico shadcn/ui: Pensión referencial vs. Sueldo inicial (S/) */}
      <CostVsSalaryChart rutas={rutas} />

      {/* Vista tarjetas comparativas en móvil (< 768px) */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {rutas.map((r) => {
          const c = r.datosOficialesCsv;
          const theme = getPlanTheme(r.rol);
          const cost = getCareerCostInfo(
            c.pension_mensual_min_soles_ref,
            c.pension_mensual_max_soles_ref
          );
          const salary = getCareerSalaryRange(r.carreraId);
          return (
            <Card key={r.carreraId}>
              <CardContent className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={
                      theme.key === "A"
                        ? "solidBrand"
                        : theme.key === "B"
                          ? "solidSuccess"
                          : "solidAccent"
                    }
                  >
                    {theme.shortTitle}
                  </Badge>
                  <span className="text-sm font-bold tabular-nums text-[#0F172A]">
                    {c.duracion_anios} años
                  </span>
                </div>
                <p className="text-lg font-extrabold text-[#0F172A]">{c.nombre}</p>
                <dl className="space-y-2 text-sm">
                  <div>
                    <dt className="font-semibold text-[#475569]">Costo mensual</dt>
                    <dd className="font-bold tabular-nums text-[#0F172A]">{cost.tableText}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#475569]">Sueldo ref. inicial*</dt>
                    <dd className="font-bold tabular-nums text-[#0F172A]">{salary.label}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#475569]">Requisitos</dt>
                    <dd className="text-[#0F172A]">{c.requisitos}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#475569]">Salidas laborales</dt>
                    <dd className="text-[#0F172A]">
                      {c.salidas_laborales.slice(0, 2).join(" · ")}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Vista tabla comparativa limpia en tablet/escritorio (>= 768px) */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="bg-[#F8FAFC]">
              <tr className="border-b border-[#E2E8F0]">
                <th className="w-44 px-5 py-4 text-sm font-bold text-[#475569]">
                  Qué comparar
                </th>
                {rutas.map((r) => {
                  const theme = getPlanTheme(r.rol);
                  return (
                    <th key={r.carreraId} className="px-5 py-4">
                      <Badge
                        variant={
                          theme.key === "A"
                            ? "solidBrand"
                            : theme.key === "B"
                              ? "solidSuccess"
                              : "solidAccent"
                        }
                      >
                        {theme.shortTitle}
                      </Badge>
                      <p className="mt-2 text-base font-extrabold text-[#0F172A]">
                        {r.datosOficialesCsv.nombre}
                      </p>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">Duración</td>
                {rutas.map((r) => (
                  <td
                    key={r.carreraId}
                    className="px-5 py-4 font-bold tabular-nums text-[#0F172A]"
                  >
                    {r.datosOficialesCsv.duracion_anios} años{" "}
                    <span className="block text-xs font-medium text-[#475569]">
                      {r.datosOficialesCsv.tipo}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">Costo mensual</td>
                {rutas.map((r) => {
                  const cost = getCareerCostInfo(
                    r.datosOficialesCsv.pension_mensual_min_soles_ref,
                    r.datosOficialesCsv.pension_mensual_max_soles_ref
                  );
                  return (
                    <td key={r.carreraId} className="px-5 py-4">
                      <span
                        className={`inline-block text-sm font-bold ${
                          cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                        }`}
                      >
                        {cost.publicBadge}
                      </span>
                      <span className="mt-0.5 block whitespace-nowrap text-xs tabular-nums text-[#475569]">
                        {cost.privateDetail}
                      </span>
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">
                  Sueldo ref. inicial*
                </td>
                {rutas.map((r) => {
                  const salary = getCareerSalaryRange(r.carreraId);
                  return (
                    <td
                      key={r.carreraId}
                      className="px-5 py-4 font-bold tabular-nums text-[#0F172A]"
                    >
                      {salary.label}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">Impacto IA</td>
                {rutas.map((r) => (
                  <td key={r.carreraId} className="px-5 py-4 text-sm text-[#0F172A]">
                    <span className="font-bold capitalize">{r.radarIa.nivelTransformacion}</span>
                    {r.radarIa.habilidadesHumanas[0] && (
                      <span className="mt-0.5 block text-xs text-[#475569]">
                        Clave: {r.radarIa.habilidadesHumanas[0]}
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">
                  Requisitos
                </td>
                {rutas.map((r) => (
                  <td key={r.carreraId} className="px-5 py-4 text-sm text-[#475569]">
                    {r.datosOficialesCsv.requisitos}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-4 text-sm font-bold text-[#475569]">
                  Salidas laborales
                </td>
                {rutas.map((r) => (
                  <td key={r.carreraId} className="px-5 py-4 text-sm text-[#475569]">
                    {r.datosOficialesCsv.salidas_laborales.slice(0, 3).join(" · ")}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-xs text-[#475569]">
        *Sueldos iniciales: estimación referencial del equipo (validar en MTPE Mi Carrera). Pensiones y duración provienen del catálogo oficial de 40 carreras en Perú.
      </p>
    </div>
  );
}
