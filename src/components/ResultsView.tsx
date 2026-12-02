"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  HeartHandshake,
  Scale,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";
import type { AudienceMode } from "./LandingHero";
import { cleanUiCopy } from "@/lib/career-ui-meta";
import { buildWhatsappShareUrl, downloadHtmlReport } from "@/lib/report-export";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressStepper } from "@/components/rumbo/ProgressStepper";
import { CrisisDerivationCard } from "@/components/rumbo/CrisisDerivationCard";
import { RouteDetailDialog } from "@/components/rumbo/RouteDetailDialog";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";
import { ExportableRoiSheet } from "@/components/rumbo/ExportableRoiSheet";
import { ComplementaryCareersView } from "@/components/rumbo/ComplementaryCareersView";
import { ResultsComparePanel } from "@/components/rumbo/ResultsComparePanel";
import { ResultsFuturePanel } from "@/components/rumbo/ResultsFuturePanel";
import { RecoveryCodeCard } from "@/components/rumbo/RecoveryCodeCard";
import { CareerActionResources } from "@/components/rumbo/CareerActionResources";
import { ResultsHeaderBanner } from "@/components/rumbo/ResultsHeaderBanner";
import {
  ResultsWhatIfBar,
  orderRoutesWithWhatIf,
  type WhatIfBudget,
  type WhatIfPriority,
} from "@/components/rumbo/ResultsWhatIfBar";
import { RiasecRadarChart, RoiTimelineChart } from "@/components/rumbo/ResultsCharts";
import { RouteCard } from "./RouteCard";
import { FamilySimulator } from "./FamilySimulator";

interface ResultsViewProps {
  result: OrientarResponse;
  audience?: AudienceMode;
  defaultTab?: "familia" | "alivio";
  familyJumpSignal?: number;
  onRestart: () => void;
}

type ResultSection = "caminos" | "futuro" | "comparar" | "familia" | "plan";

const MISSIONS_STORAGE_KEY = "rumbo_misiones_v1";

const WEEKLY_STEPS = [
  { id: "rutas", label: "Revisar tus 3 rutas" },
  { id: "detalle", label: "Abrir 1 ruta y su reto" },
  { id: "familia", label: "Simular costos en familia" },
  { id: "compartir", label: "Guardar o compartir la guía" },
] as const;

export function ResultsView({
  result,
  audience = "estudiante",
  defaultTab,
  familyJumpSignal = 0,
  onRestart,
}: ResultsViewProps) {
  const reduceMotion = useReducedMotion();
  const [activeSection, setActiveSection] = useState<ResultSection>("caminos");
  const [showRoiSheet, setShowRoiSheet] = useState<boolean>(false);
  const [selectedRoute, setSelectedRoute] = useState<RutaRecomendada | null>(null);
  const [detailFocus, setDetailFocus] = useState<"overview" | "challenge">("overview");
  const [methodologyOpen, setMethodologyOpen] = useState<boolean>(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>(["rutas"]);
  const [triedChallengeIds, setTriedChallengeIds] = useState<string[]>([]);
  const [savedLocally, setSavedLocally] = useState<boolean>(false);
  const [whatIfBudget, setWhatIfBudget] = useState<WhatIfBudget>("original");
  const [whatIfPriority, setWhatIfPriority] = useState<WhatIfPriority>("equilibrado");
  const [celebrateMilestone, setCelebrateMilestone] = useState<boolean>(false);
  const celebratedAllRef = React.useRef<boolean>(false);

  function triggerCelebration() {
    setCelebrateMilestone(true);
    window.setTimeout(() => setCelebrateMilestone(false), 1200);
  }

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
    if (familyJumpSignal > 0) {
      setActiveSection("familia");
      markStepDone("familia");
    }
  }, [familyJumpSignal]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MISSIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCompletedSteps(parsed);
      }
      const triedRaw = window.localStorage.getItem("rumbo_tried_challenges_v1");
      if (triedRaw) {
        const tried = JSON.parse(triedRaw);
        if (Array.isArray(tried)) {
          setTriedChallengeIds(tried.filter((id): id is string => typeof id === "string"));
        }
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
    setDetailFocus("overview");
    setSelectedRoute(ruta);
    markStepDone("detalle");
  }

  function handleTryRouteChallenge(ruta: RutaRecomendada) {
    setDetailFocus("challenge");
    setSelectedRoute(ruta);
    markStepDone("detalle");
  }

  const isCustomSimulation =
    whatIfBudget !== "original" || whatIfPriority !== "equilibrado";

  const passportDoneCount =
    (triedChallengeIds.length > 0 ? 1 : 0) +
    (completedSteps.includes("familia") || isCustomSimulation ? 1 : 0) +
    (savedLocally || completedSteps.includes("compartir") ? 1 : 0);

  useEffect(() => {
    if (passportDoneCount === 3 && !celebratedAllRef.current) {
      celebratedAllRef.current = true;
      triggerCelebration();
      toast.success("Completaste tu mapa de exploración: ya estás listo para conversar en casa.");
    }
  }, [passportDoneCount]);
  const orderedRoutes = orderRoutesWithWhatIf(
    result.rutas,
    whatIfBudget,
    whatIfPriority,
    result.resumenPerfil.presupuestoMensual
  );

  function handleJumpToFamily() {
    setActiveSection("familia");
    markStepDone("familia");
  }

  if (result.estado === "crisis_derivacion" && result.crisisCard) {
    return (
      <CrisisDerivationCard
        crisisCard={result.crisisCard}
        onRestart={onRestart}
      />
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
      id: "futuro",
      label: "Futuro 2030",
      icon: <TrendingUp className="h-4 w-4" aria-hidden="true" />,
      badge: "2030",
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
      {audience === "familia" && (
        <p className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm leading-relaxed text-[#334155]">
          <span className="font-bold text-[#0B1B3A]">Recorrido en familia.</span>{" "}
          Estas rutas parten de las respuestas del estudiante; úsenlas para conversar y explorar opciones juntos.
        </p>
      )}
      {/* Banner superior limpio estilo dashboard */}
      <ResultsHeaderBanner
        result={result}
        savedLocally={savedLocally}
        onShareWhatsapp={handleShareWhatsapp}
        onDownloadHtml={handleDownloadHtml}
        onPrintPdf={() => {
          markStepDone("compartir");
          window.print();
        }}
        onSaveLocalProfile={handleSaveLocalProfile}
        onRestart={onRestart}
      />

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
                  className={`relative flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-bold transition-colors lg:w-full ${
                    active
                      ? "text-white"
                      : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#EEF2F8] hover:text-[#0B1B3A] lg:border-transparent"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="results-section-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 30 }
                      }
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-[#0B1B3A] shadow-xs"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`relative z-10 rounded-full px-2 py-0.5 text-xs font-extrabold tabular-nums ${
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
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.19, 1, 0.22, 1] }}
            >
          {/* SECCIÓN 1: TUS 3 CAMINOS */}
          {activeSection === "caminos" && (
            <div className="space-y-6">
              <ResultsWhatIfBar
                rutas={result.rutas}
                originalBudget={result.resumenPerfil.presupuestoMensual}
                budget={whatIfBudget}
                priority={whatIfPriority}
                triedChallengesCount={triedChallengeIds.length}
                familyExplored={completedSteps.includes("familia")}
                sharedOrSaved={savedLocally || completedSteps.includes("compartir")}
                celebrateMilestone={celebrateMilestone}
                onBudgetChange={setWhatIfBudget}
                onPriorityChange={setWhatIfPriority}
                onStartFirstChallenge={() => {
                  const first = orderedRoutes[0]?.ruta ?? result.rutas[0];
                  if (first) handleTryRouteChallenge(first);
                }}
                onJumpToFamily={handleJumpToFamily}
                onSaveOrShare={handleSaveLocalProfile}
              />

              <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                {orderedRoutes.map(({ ruta, badge, isHighlighted }, idx) => (
                  <motion.div
                    key={ruta.carreraId}
                    layout={!reduceMotion}
                    initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : {
                            layout: { type: "spring", stiffness: 320, damping: 28 },
                            duration: 0.22,
                            delay: idx * 0.08,
                          }
                    }
                    className="flex min-w-0"
                  >
                    <RouteCard
                      ruta={ruta}
                      index={idx}
                      whatIfBadge={badge}
                      isHighlighted={isHighlighted}
                      challengeCompleted={triedChallengeIds.includes(ruta.carreraId)}
                      onViewRoute={handleOpenRoute}
                      onTryChallenge={handleTryRouteChallenge}
                    />
                  </motion.div>
                ))}
              </div>

              {result.resumenPerfil.ejesDominantes.length > 0 && (
                <RiasecRadarChart
                  ejesDominantes={result.resumenPerfil.ejesDominantes}
                  brechaExposicion={result.resumenPerfil.brechaExposicion}
                />
              )}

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

          {/* SECCIÓN 2: FUTURO 2030 (DEMANDA + IA + ESTUDIO SOCIAL) */}
          {activeSection === "futuro" && (
            <ResultsFuturePanel
              rutas={result.rutas}
              onOpenRoute={handleOpenRoute}
            />
          )}

          {/* SECCIÓN 3: COMPARAR */}
          {activeSection === "comparar" && (
            <ResultsComparePanel rutas={result.rutas} />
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
                        Inversión vs. ingresos estimados en soles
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
                    {showRoiSheet ? "Ocultar comparativa" : "Ver comparativa en soles"}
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
                triedChallengesCount={triedChallengeIds.length}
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
            </motion.div>
          </AnimatePresence>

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
        initialFocus={detailFocus}
        onOpenChange={(open) => {
          if (!open) setSelectedRoute(null);
        }}
        onChallengeTried={(carreraId) => {
          markStepDone("detalle");
          setTriedChallengeIds((prev) =>
            prev.includes(carreraId) ? prev : [...prev, carreraId]
          );
          triggerCelebration();
          toast.success("¡Caso práctico probado! Se registró en tu mapa de exploración.");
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
