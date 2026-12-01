"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  FileCode2,
  FileSpreadsheet,
  HeartHandshake,
  Printer,
  RotateCcw,
  Scale,
  Share2,
  ShieldAlert,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import { cleanUiCopy } from "@/lib/career-ui-meta";
import { buildWhatsappShareUrl, downloadHtmlReport } from "@/lib/report-export";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressStepper } from "@/components/rumbo/ProgressStepper";
import { RouteDetailDialog } from "@/components/rumbo/RouteDetailDialog";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";
import { ExportableRoiSheet } from "@/components/rumbo/ExportableRoiSheet";
import { ComplementaryCareersView } from "@/components/rumbo/ComplementaryCareersView";
import { ResultsComparePanel } from "@/components/rumbo/ResultsComparePanel";
import { RecoveryCodeCard } from "@/components/rumbo/RecoveryCodeCard";
import { CareerActionResources } from "@/components/rumbo/CareerActionResources";
import { RiasecRadarChart, RoiTimelineChart } from "@/components/rumbo/ResultsCharts";
import { RouteCard } from "./RouteCard";
import { FamilySimulator } from "./FamilySimulator";

interface ResultsViewProps {
  result: OrientarResponse;
  defaultTab?: "familia" | "alivio";
  onRestart: () => void;
}

type ResultSection = "caminos" | "comparar" | "familia" | "plan";

const MISSIONS_STORAGE_KEY = "rumbo_misiones_v1";

const WEEKLY_STEPS = [
  { id: "rutas", label: "Revisar tus 3 rutas" },
  { id: "detalle", label: "Abrir 1 ruta y su reto" },
  { id: "familia", label: "Simular costos en familia" },
  { id: "compartir", label: "Guardar o compartir la guía" },
] as const;

export function ResultsView({
  result,
  defaultTab,
  onRestart,
}: ResultsViewProps) {
  const [activeSection, setActiveSection] = useState<ResultSection>("caminos");
  const [showRoiSheet, setShowRoiSheet] = useState<boolean>(false);
  const [selectedRoute, setSelectedRoute] = useState<RutaRecomendada | null>(null);
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(["rutas"]);
  const [savedLocally, setSavedLocally] = useState<boolean>(false);

  function handleSaveLocalProfile() {
    try {
      const key = "rumbo_saved_profiles_v1";
      const existing = JSON.parse(window.localStorage.getItem(key) || "[]");
      const list = Array.isArray(existing) ? existing : [];
      const snapshot = {
        id: `run-${Date.now()}`,
        fecha: new Date().toLocaleDateString("es-PE"),
        ciudad: result.resumenPerfil.ciudad,
        rutas: result.rutas.map((r) => r.datosOficialesCsv.nombre),
        result,
      };
      const updated = [snapshot, ...list].slice(0, 5);
      window.localStorage.setItem(key, JSON.stringify(updated));
      setSavedLocally(true);
      markStepDone("compartir");
      toast.success(
        `Perfil guardado en este navegador (${updated.length}/5 en tu historial local).`
      );
    } catch {
      toast.error("No se pudo guardar en este navegador.");
    }
  }

  function handleShareWhatsapp() {
    window.open(buildWhatsappShareUrl(result), "_blank", "noopener,noreferrer");
    markStepDone("compartir");
  }

  function handleDownloadHtml() {
    downloadHtmlReport(result);
    markStepDone("compartir");
    toast.success("Reporte HTML descargado (se abre sin internet en celular o PC).");
  }

  useEffect(() => {
    if (defaultTab === "familia") {
      setActiveSection("familia");
    }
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
    setActiveSection("familia");
    markStepDone("familia");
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

  const navItems: {
    id: ResultSection;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: "caminos",
      label: "Tus 3 caminos",
      icon: <Compass className="h-4 w-4" aria-hidden="true" />,
      badge: "3",
    },
    {
      id: "comparar",
      label: "Comparar",
      icon: <Scale className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "familia",
      label: "Modo Familia",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "plan",
      label: "Mi plan 7 días",
      icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
      badge: `${completedSteps.length}/4`,
    },
  ];

  return (
    <section aria-label="Panel de resultados vocacionales" className="space-y-8">
      {/* Banner superior limpio estilo dashboard */}
      <div className="rounded-[24px] bg-[#0B1B3A] p-6 text-white shadow-md sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#86EFAC]">
              <img
                src="/images/noto/clap.webp"
                alt=""
                aria-hidden="true"
                className="h-4 w-4 object-contain"
              />
              <span>Basado en las 40 opciones oficiales · {result.resumenPerfil.ciudad}</span>
            </div>

            <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-4xl">
              Tus 3 caminos para explorar
            </h1>
            <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              {result.introduccionEmpatica}
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <Button
              variant="success"
              size="sm"
              onClick={handleShareWhatsapp}
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              <span>Enviar por WhatsApp</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadHtml}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <FileCode2 className="h-4 w-4" aria-hidden="true" />
              <span>Descargar HTML</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                markStepDone("compartir");
                window.print();
              }}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>PDF</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveLocalProfile}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              {savedLocally ? (
                <BookmarkCheck className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
              ) : (
                <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{savedLocally ? "Guardado" : "Guardar perfil"}</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onRestart}
              className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Nueva exploración</span>
            </Button>
          </div>
        </div>

        {result.resumenPerfil.ejesEtiquetas.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#94A3B8]">Tu brújula destaca:</span>
              {result.resumenPerfil.ejesEtiquetas.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white"
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#E2E8F0]">
              {result.proveedorUsado === "gemini"
                ? "Motor CSV + IA · Gemini"
                : result.proveedorUsado === "openrouter"
                  ? "Motor CSV + IA · OpenRouter"
                  : "Motor determinista · Catálogo CSV"}
            </span>
          </div>
        )}
      </div>

      {/* Layout de panel profesional: sidebar izquierda en desktop + espacio limpio a la derecha */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="no-print lg:col-span-3">
          <div
            role="tablist"
            aria-label="Secciones de tus resultados"
            className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-[#E2E8F0] lg:bg-white lg:p-3 lg:shadow-xs"
          >
            {navItems.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveSection(item.id);
                    if (item.id === "familia") markStepDone("familia");
                  }}
                  className={`flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl px-4 py-2.5 text-sm font-bold transition-all lg:w-full ${
                    active
                      ? "bg-[#0B1B3A] text-white shadow-xs"
                      : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#EEF2F8] hover:text-[#0B1B3A] lg:border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#F1F5F9] text-[#0B1B3A]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        <div className="min-w-0 space-y-8 lg:col-span-9">
          {/* SECCIÓN 1: TUS 3 CAMINOS */}
          {activeSection === "caminos" && (
            <div className="space-y-7">
              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                {result.rutas.map((ruta, idx) => (
                  <motion.div
                    key={ruta.carreraId}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.08 }}
                    className="flex min-w-0"
                  >
                    <RouteCard
                      ruta={ruta}
                      index={idx}
                      onViewRoute={handleOpenRoute}
                    />
                  </motion.div>
                ))}
              </div>

              {result.resumenPerfil.senialVocacionPrestada && (
                <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EEF2F8] px-5 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/images/noto/green-heart.webp"
                      alt="Apoyo familiar respetuoso"
                      className="h-7 w-7 shrink-0 object-contain"
                    />
                    <p className="text-sm font-bold text-[#0B1B3A] sm:text-base">
                      ¿Quieres conversarlo en casa? Mira el Modo Familia para revisar datos juntos con calma.
                    </p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleJumpToFamily}>
                    <span>Ir a Modo Familia</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}

              {result.alternativasComplementarias &&
                result.alternativasComplementarias.length > 0 && (
                  <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                    <ComplementaryCareersView
                      items={result.alternativasComplementarias as never}
                    />
                  </div>
                )}
            </div>
          )}

          {/* SECCIÓN 2: COMPARAR + BRÚJULA */}
          {activeSection === "comparar" && (
            <div className="space-y-6">
              <ResultsComparePanel rutas={result.rutas} />
              {result.resumenPerfil.ejesDominantes.length > 0 && (
                <RiasecRadarChart
                  ejesDominantes={result.resumenPerfil.ejesDominantes}
                  brechaExposicion={result.resumenPerfil.brechaExposicion}
                />
              )}
            </div>
          )}

          {/* SECCIÓN 3: MODO FAMILIA Y COSTOS */}
          {activeSection === "familia" && (
            <div className="space-y-6">
              <RoiTimelineChart rutas={result.rutas} />

              <FamilySimulator
                result={result}
                onShareAction={() => markStepDone("compartir")}
              />

              <div className="no-print rounded-2xl border border-[#E2E8F0] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="h-5 w-5 text-[#0B1B3A]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-extrabold text-[#0B1B3A]">
                        Ficha ROI en Soles (Retorno referencial)
                      </p>
                      <p className="text-xs text-[#475569]">
                        Compara años de estudio vs. años generando ingresos.
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowRoiSheet((v) => !v)}
                  >
                    {showRoiSheet ? "Ocultar ficha ROI" : "Ver ficha ROI"}
                  </Button>
                </div>

                {showRoiSheet && (
                  <div className="mt-5 border-t border-[#E2E8F0] pt-5">
                    <ExportableRoiSheet
                      rutas={result.rutas}
                      onExported={() => markStepDone("compartir")}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECCIÓN 4: MI PLAN DE 7 DÍAS Y RECURSOS */}
          {activeSection === "plan" && (
            <div className="space-y-6">
              <CareerActionResources
                rutas={result.rutas}
                ciudad={result.resumenPerfil.ciudad}
              />

              <RecoveryCodeCard result={result} />

              <ProgressStepper
                steps={WEEKLY_STEPS}
                completedIds={completedSteps}
                onToggleStep={toggleStep}
              />

              {result.alivioPreocupacion && (
                <Card>
                  <CardContent className="space-y-5 p-6 sm:p-7">
                    <div className="flex items-center gap-2.5">
                      <HeartHandshake
                        className="h-6 w-6 text-[#0B1B3A]"
                        aria-hidden="true"
                      />
                      <h2 className="text-xl font-extrabold text-[#0F172A] sm:text-2xl">
                        {cleanUiCopy(result.alivioPreocupacion.titulo)}
                      </h2>
                    </div>

                    <p className="text-base leading-relaxed text-[#475569]">
                      {cleanUiCopy(result.alivioPreocupacion.validacion)}
                    </p>

                    <div className="rounded-2xl bg-[#EEF2F8] p-5">
                      <p className="text-sm font-extrabold text-[#0B1B3A]">
                        Lo que muestran los datos reales en Perú
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#0F172A] sm:text-base">
                        {cleanUiCopy(result.alivioPreocupacion.datosVerificados)}
                      </p>
                      <p className="mt-2 text-xs text-[#475569]">
                        Fuentes: {result.alivioPreocupacion.fuente}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F0FDF4] p-5">
                      <p className="text-sm font-extrabold text-[#15803D]">
                        Algo concreto que puedes hacer esta semana sin gastar un sol
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#0F172A] sm:text-base">
                        {cleanUiCopy(result.alivioPreocupacion.accionConcreta)}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Pie transparente de ética y metodología */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-6">
            <p className="max-w-2xl text-xs leading-relaxed text-[#475569] sm:text-sm">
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
        </div>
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
