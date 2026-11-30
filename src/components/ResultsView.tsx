"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  FileSpreadsheet,
  HeartHandshake,
  RotateCcw,
  ShieldAlert,
  Users,
} from "lucide-react";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionHeader } from "@/components/rumbo/SectionHeader";
import { ProgressStepper } from "@/components/rumbo/ProgressStepper";
import { RouteDetailDialog } from "@/components/rumbo/RouteDetailDialog";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";
import { ExportableRoiSheet } from "@/components/rumbo/ExportableRoiSheet";
import { ComplementaryCareersView } from "@/components/rumbo/ComplementaryCareersView";
import { RouteCard } from "./RouteCard";
import { FamilySimulator } from "./FamilySimulator";

interface ResultsViewProps {
  result: OrientarResponse;
  defaultTab?: "familia" | "alivio";
  onRestart: () => void;
}

const MISSIONS_STORAGE_KEY = "rumbo_misiones_v1";

const WEEKLY_STEPS = [
  { id: "rutas", label: "Revisar tus 3 rutas" },
  { id: "detalle", label: "Abrir 1 ruta y su reto" },
  { id: "familia", label: "Simular costos en familia" },
  { id: "compartir", label: "Guardar o compartir la guía" },
] as const;

export function ResultsView({
  result,
  defaultTab = "familia",
  onRestart,
}: ResultsViewProps) {
  const [secondaryTab, setSecondaryTab] = useState<string>(defaultTab);
  const [selectedRoute, setSelectedRoute] = useState<RutaRecomendada | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(["rutas"]);

  useEffect(() => {
    setSecondaryTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MISSIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedSteps(parsed);
      }
    } catch {
      // Sin acción requerida
    }
  }, []);

  function markStepDone(id: string) {
    setCompletedSteps((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        window.localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignorar en modo privado
      }
      return next;
    });
  }

  function toggleStep(id: string) {
    setCompletedSteps((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        window.localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignorar en modo privado
      }
      return next;
    });
  }

  function handleOpenRoute(ruta: RutaRecomendada) {
    setSelectedRoute(ruta);
    markStepDone("detalle");
  }

  function handleJumpToFamily() {
    setSecondaryTab("familia");
    markStepDone("familia");
    document.getElementById("seccion-secundaria-resultados")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  if (result.estado === "crisis_derivacion" && result.crisisCard) {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-1 h-7 w-7 shrink-0 text-[#F25C1F]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F172A]">
                {result.crisisCard.titulo}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#475569]">
                {result.crisisCard.mensaje}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {result.crisisCard.lineasAyuda.map((l) => (
              <div key={l.nombre} className="rounded-2xl bg-[#F8FAFC] p-4">
                <p className="text-base font-extrabold text-[#0B1B3A]">{l.nombre}</p>
                <p className="mt-0.5 text-base font-bold text-[#0F172A]">{l.contacto}</p>
                <p className="mt-1 text-sm text-[#475569]">{l.detalle}</p>
              </div>
            ))}
          </div>

          <p className="text-sm text-[#475569]">{result.crisisCard.notaPrivacidad}</p>

          <Button variant="outline" onClick={onRestart}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Volver al inicio</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <section
      aria-label="Tus 3 rutas sugeridas"
      className="space-y-10"
    >
      {/* Celebración breve + título directo */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#F0FDF4] px-3.5 py-1.5 text-sm font-bold text-[#15803D]"
          >
            <img
              src="/images/noto/clap.webp"
              alt="Celebración de avance completado"
              className="h-5 w-5 shrink-0 object-contain"
            />
            <span>¡Listo! Basado en datos oficiales del MINEDU y SUNEDU</span>
          </motion.div>

          <h1 className="text-3xl font-extrabold leading-tight text-[#0F172A] sm:text-4xl">
            Tus 3 caminos para explorar
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[#475569]">
            {result.introduccionEmpatica}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={onRestart} className="no-print">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Nueva exploración</span>
        </Button>
      </div>

      {/* 1. PROTAGONISTA ARRIBA: Las 3 Rutas (A, B y C) como tarjetas grandes */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
        {result.rutas.map((ruta, idx) => (
          <RouteCard
            key={ruta.carreraId}
            ruta={ruta}
            index={idx}
            onViewRoute={handleOpenRoute}
          />
        ))}
      </div>

      {/* Nota amable y no invasiva si hay expectativas distintas en casa */}
      {result.resumenPerfil.senialVocacionPrestada && (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[#E2E8F0] bg-[#EEF2F8] px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/noto/green-heart.webp"
              alt="Apoyo familiar respetuoso"
              className="h-7 w-7 shrink-0 object-contain"
            />
            <p className="text-base font-semibold text-[#0B1B3A]">
              ¿Quieres conversarlo en casa? Mira el Modo Familia para revisar datos juntos con calma.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleJumpToFamily}>
            <span>Ir a Modo Familia</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* 2. COMPARATIVA CLARA (reemplaza el gráfico de barras de línea de tiempo) */}
      <div className="space-y-5">
        <SectionHeader
          title="Compara tus 3 rutas de un vistazo"
          subtitle="Duración, costo mensual real en soles y dónde podrías trabajar al terminar."
        />

        {/* Vista tarjetas comparativas en móvil (< 768px) */}
        <div className="grid grid-cols-1 gap-4 md:hidden">
          {result.rutas.map((r) => {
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
                      <dd className="font-bold tabular-nums text-[#0F172A]">
                        {cost.tableText}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-[#475569]">Sueldo ref. inicial*</dt>
                      <dd className="font-bold tabular-nums text-[#0F172A]">
                        {salary.label}
                      </dd>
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
                  <th className="w-48 px-6 py-4 text-sm font-bold text-[#475569]">
                    Qué comparar
                  </th>
                  {result.rutas.map((r) => {
                    const theme = getPlanTheme(r.rol);
                    return (
                      <th key={r.carreraId} className="px-6 py-4">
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
                        <p className="mt-2 text-lg font-extrabold text-[#0F172A]">
                          {r.datosOficialesCsv.nombre}
                        </p>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="px-6 py-4 text-sm font-bold text-[#475569]">
                    Duración
                  </td>
                  {result.rutas.map((r) => (
                    <td
                      key={r.carreraId}
                      className="px-6 py-4 font-bold tabular-nums text-[#0F172A]"
                    >
                      {r.datosOficialesCsv.duracion_anios} años{" "}
                      <span className="block text-sm font-medium text-[#475569]">
                        {r.datosOficialesCsv.tipo}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-6 py-4 text-sm font-bold text-[#475569]">
                    Costo mensual
                  </td>
                  {result.rutas.map((r) => {
                    const cost = getCareerCostInfo(
                      r.datosOficialesCsv.pension_mensual_min_soles_ref,
                      r.datosOficialesCsv.pension_mensual_max_soles_ref
                    );
                    return (
                      <td key={r.carreraId} className="px-6 py-4">
                        <span
                          className={`inline-block text-sm font-bold ${
                            cost.hasPublic ? "text-[#15803D]" : "text-[#0F172A]"
                          }`}
                        >
                          {cost.publicBadge}
                        </span>
                        <span className="mt-0.5 block whitespace-nowrap text-sm tabular-nums text-[#475569]">
                          {cost.privateDetail}
                        </span>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="px-6 py-4 text-sm font-bold text-[#475569]">
                    Sueldo ref. inicial*
                  </td>
                  {result.rutas.map((r) => {
                    const salary = getCareerSalaryRange(r.carreraId);
                    return (
                      <td
                        key={r.carreraId}
                        className="px-6 py-4 font-bold tabular-nums text-[#0F172A]"
                      >
                        {salary.label}
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="px-6 py-4 text-sm font-bold text-[#475569]">
                    Salidas laborales
                  </td>
                  {result.rutas.map((r) => (
                    <td key={r.carreraId} className="px-6 py-4 text-sm text-[#475569]">
                      {r.datosOficialesCsv.salidas_laborales.join(" · ")}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        <p className="text-sm text-[#475569]">
          *Sueldos referenciales iniciales para jóvenes egresados en Perú (MTPE / Mi Carrera). Las pensiones provienen del catálogo oficial de referencia.
        </p>

        {/* Alternativas complementarias oficiales (fuera del CSV base) */}
        {result.alternativasComplementarias && result.alternativasComplementarias.length > 0 && (
          <div className="pt-2">
            <ComplementaryCareersView items={result.alternativasComplementarias as any} />
          </div>
        )}
      </div>

      {/* 3. STEPPER COMPACTO DE 4 PASOS */}
      <div className="no-print">
        <ProgressStepper
          steps={WEEKLY_STEPS}
          completedIds={completedSteps}
          onToggleStep={toggleStep}
        />
      </div>

      {/* 4. CONTENIDO SECUNDARIO EN TABS LIMPIOS (Modo Familia / Dudas y Alivio) */}
      <div id="seccion-secundaria-resultados" className="space-y-4">
        <Tabs
          value={secondaryTab}
          onValueChange={(val) => {
            setSecondaryTab(val);
            if (val === "familia") markStepDone("familia");
          }}
        >
          <TabsList className="no-print">
            <TabsTrigger value="familia">
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Modo Familia y costos</span>
            </TabsTrigger>
            <TabsTrigger value="roi">
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              <span>Ficha ROI en Soles</span>
            </TabsTrigger>
            <TabsTrigger value="alivio">
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>Si tienes dudas al elegir</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="familia">
            <FamilySimulator
              result={result}
              onShareAction={() => markStepDone("compartir")}
            />
          </TabsContent>

          <TabsContent value="roi">
            <ExportableRoiSheet
              rutas={result.rutas}
              onExported={() => markStepDone("compartir")}
            />
          </TabsContent>

          <TabsContent value="alivio">
            {result.alivioPreocupacion && (
              <Card>
                <CardContent className="space-y-5 p-6 sm:p-8">
                  <h3 className="text-2xl font-extrabold text-[#0F172A]">
                    {cleanUiCopy(result.alivioPreocupacion.titulo)}
                  </h3>
                  <p className="text-base leading-relaxed text-[#475569]">
                    {cleanUiCopy(result.alivioPreocupacion.validacion)}
                  </p>

                  <div className="rounded-2xl bg-[#EEF2F8] p-5">
                    <p className="text-sm font-extrabold text-[#0B1B3A]">
                      Lo que muestran los datos reales en Perú
                    </p>
                    <p className="mt-2 text-base leading-relaxed text-[#0F172A]">
                      {cleanUiCopy(result.alivioPreocupacion.datosVerificados)}
                    </p>
                    <p className="mt-2 text-sm text-[#475569]">
                      Fuentes: {result.alivioPreocupacion.fuente}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#F0FDF4] p-5">
                    <p className="text-sm font-extrabold text-[#15803D]">
                      Algo concreto que puedes hacer esta semana sin gastar un sol
                    </p>
                    <p className="mt-1.5 text-base leading-relaxed text-[#0F172A]">
                      {cleanUiCopy(result.alivioPreocupacion.accionConcreta)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Aviso breve de apoyo, transparencia de fuentes y metodología */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
        <p className="max-w-3xl text-sm leading-relaxed text-[#475569]">
          {result.avisoEtico}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setMethodologyOpen(true)}
          className="shrink-0"
        >
          <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
          <span>Metodología y fuentes</span>
        </Button>
      </div>

      {/* Dialog enfocado de "Ver ruta" */}
      <RouteDetailDialog
        ruta={selectedRoute}
        open={Boolean(selectedRoute)}
        onOpenChange={(open) => {
          if (!open) setSelectedRoute(null);
        }}
      />

      {/* Dialog de Metodología Científica y Alcance Exploratorio */}
      <MethodologyDialog
        open={methodologyOpen}
        onOpenChange={setMethodologyOpen}
      />
    </section>
  );
}
