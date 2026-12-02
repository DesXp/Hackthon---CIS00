"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Compass,
  FlaskConical,
  Loader2,
  MessageCircle,
  RotateCcw,
  Users,
} from "lucide-react";
import { Toaster, toast } from "sonner";
import type { DemoProfileCsvRow, OrientarResponse } from "@/lib/schemas";
import {
  SYNTHETIC_STRESS_PROFILES,
  type SyntheticStressProfile,
} from "@/lib/sjt-content";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ResultsView } from "@/components/ResultsView";
import { LoadingChecklist } from "@/components/LoadingChecklist";
import { RumboAgentRail } from "@/components/rumbo/RumboAgentRail";
import { DemoProfileSummaryCard } from "@/components/rumbo/DemoProfileSummaryCard";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";

interface DemoProfilesViewProps {
  demoProfiles: DemoProfileCsvRow[];
}

export function DemoProfilesView({ demoProfiles }: DemoProfilesViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [agentOpen, setAgentOpen] = useState(false);
  const { clearMemory, patchMemory, ingestChatText } = useStudentMemory();

  function handleAskAgentAsProfile(customPrompt?: string) {
    if (!result) return;
    clearMemory();

    if (selectedOfficial) {
      patchMemory({
        ciudad: selectedOfficial.ciudad,
        presupuestoMensual: selectedOfficial.presupuesto_mensual_soles,
        presionFamiliar: /presi[oó]n|famil|padres/i.test(
          selectedOfficial.preocupacion
        ),
      });
      ingestChatText(
        `${selectedOfficial.intereses.join(", ")}. ${selectedOfficial.fortalezas.join(", ")}. ${selectedOfficial.preocupacion}`
      );
    } else if (selectedSynthetic) {
      patchMemory({
        ciudad: selectedSynthetic.payload.contexto.ciudad,
        presupuestoMensual: selectedSynthetic.payload.contexto.presupuestoMensual,
        presionFamiliar: Boolean(selectedSynthetic.payload.contexto.presionFamiliar),
      });
    }

    setAgentOpen(true);

    const leadRoute = result.rutas[0];
    if (customPrompt && leadRoute) {
      window.setTimeout(() => {
        dispatchAskCareer({
          careerId: leadRoute.carreraId,
          careerName: leadRoute.datosOficialesCsv.nombre,
          careerArea: leadRoute.datosOficialesCsv.area,
          prompt: customPrompt,
        });
      }, 120);
    }
  }

  async function runOrientar(id: string, body: Record<string, unknown>) {
    setSelectedId(id);
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/orientar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = (await res.json()) as OrientarResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo cargar este caso de ejemplo.");
      }
      setResult(data);
      setTimeout(() => {
        document.getElementById("demo-results-anchor")?.scrollIntoView({
          behavior: "smooth",
        });
      }, 80);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Ocurrió un problema de conexión.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleRunExample(profileId: string) {
    return runOrientar(profileId, {
      modo: "perfil_demo",
      perfilDemoId: profileId,
      turno1Triaje: "comparar",
      horizonte2Anios: "",
      interesesLibres: [],
      fortalezasLibres: [],
      notas: {},
      contexto: {
        ciudad: "Lima",
        presupuestoMensual: 800,
        preferencia: "comparar opciones",
        preocupacion: "",
        presionFamiliar: false,
      },
    });
  }

  function handleRunSynthetic(profile: SyntheticStressProfile) {
    return runOrientar(profile.id, profile.payload);
  }

  const selectedOfficial =
    demoProfiles.find((p) => p.id === selectedId) ?? null;
  const selectedSynthetic =
    SYNTHETIC_STRESS_PROFILES.find((sp) => sp.id === selectedId) ?? null;

  return (
    <div className={`min-h-screen bg-[#F8FAFC] transition-[padding] duration-300 ${agentOpen ? "lg:pr-[376px]" : ""}`}>
      <Toaster position="bottom-left" richColors closeButton />

      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B3A] text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold text-[#0B1B3A]">Rumbo</span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-bold text-[#0F172A] transition-colors hover:border-[#0B1B3A]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Volver al inicio</span>
            </Link>
            <button
              type="button"
              onClick={() => setAgentOpen(true)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0B1B3A] px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-[#162C59]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Preguntar a Rumbo</span>
              <span className="sm:hidden">Rumbo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
            Casos de ejemplo para evaluación
          </h1>
          <p className="mt-2 text-base text-[#475569]">
            Selecciona cualquiera de los 10 perfiles ficticios oficiales del CSV de apoyo (sin exigir variables adicionales) o prueba nuestros 3 casos sintéticos propios de estrés y seguridad.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 text-base font-bold text-[#0B1B3A]">
              <Users className="h-5 w-5" aria-hidden="true" />
              <span>10 perfiles ficticios oficiales (CSV de apoyo · P01–P10)</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {demoProfiles.map((p, idx) => {
                const active = selectedId === p.id;
                const loadingThis = isLoading && active;
                return (
                  <Button
                    key={p.id}
                    variant={active ? "secondary" : "outline"}
                    size="sm"
                    disabled={isLoading}
                    aria-busy={loadingThis}
                    onClick={() => handleRunExample(p.id)}
                    className="h-auto w-full flex-col items-start gap-1 whitespace-normal py-3 text-left"
                  >
                    <span className="flex w-full items-center justify-between gap-1.5 break-words text-sm font-extrabold leading-snug">
                      <span>
                        Ejemplo {idx + 1} ({p.id}) · {p.ciudad}
                      </span>
                      {loadingThis && (
                        <Loader2
                          className="h-3.5 w-3.5 shrink-0 animate-spin"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        active ? "text-[#CBD5E1]" : "text-[#475569]"
                      }`}
                    >
                      {loadingThis
                        ? "Analizando 40 carreras…"
                        : `S/ ${p.presupuesto_mensual_soles.toLocaleString("es-PE")}/mes · ${p.edad} años`}
                    </span>
                    <span
                      className={`line-clamp-1 text-xs ${
                        active ? "text-[#E2E8F0]" : "text-[#475569]"
                      }`}
                    >
                      {p.intereses.slice(0, 2).join(", ")}
                    </span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-base font-bold text-[#0B1B3A]">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
                <span>Perfiles sintéticos propios (pruebas de estrés y casos borde)</span>
              </div>
              <span className="rounded-full border border-[#D97706]/30 bg-[#FFFBEB] px-3 py-0.5 text-xs font-bold text-[#92400E]">
                Sintéticos propios · Fuera del CSV oficial
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              {SYNTHETIC_STRESS_PROFILES.map((sp) => {
                const active = selectedId === sp.id;
                const loadingThis = isLoading && active;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    disabled={isLoading}
                    aria-busy={loadingThis}
                    onClick={() => handleRunSynthetic(sp)}
                    className={`cursor-pointer rounded-2xl border-2 p-4 text-left transition-all disabled:opacity-50 ${
                      active
                        ? "border-[#0B1B3A] bg-[#EEF2F8]/80"
                        : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-[#0B1B3A]">{sp.etiqueta}</p>
                      {loadingThis && (
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin text-[#0B1B3A]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-bold text-[#1D4ED8]">
                      {loadingThis ? "Ejecutando prueba de estrés…" : sp.escenario}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                      {sp.descripcion}
                    </p>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {errorMsg && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#F25C1F]/35 bg-[#FFF4EE] px-5 py-4 text-sm font-semibold text-[#B83B0B]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
            {(selectedOfficial || selectedSynthetic) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  if (selectedOfficial) {
                    void handleRunExample(selectedOfficial.id);
                  } else if (selectedSynthetic) {
                    void handleRunSynthetic(selectedSynthetic);
                  }
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reintentar</span>
              </Button>
            )}
          </div>
        )}

        {isLoading && <LoadingChecklist totalCareers={40} />}

        {!isLoading && result && (
          <div id="demo-results-anchor">
            <DemoProfileSummaryCard
              profile={selectedOfficial}
              synthetic={selectedSynthetic}
              onAskAgentAsProfile={handleAskAgentAsProfile}
            />
            <ResultsView
              result={result}
              onRestart={() => {
                setResult(null);
                setSelectedId(null);
              }}
            />
          </div>
        )}
      </main>
      <RumboAgentRail
        viewMode={(result ? "results" : "landing") as ViewMode}
        result={result}
        isOpen={agentOpen}
        hidePrimaryCta
        onOpenChange={setAgentOpen}
        onNavigate={() => setAgentOpen(false)}
        onJumpToFamily={() => setAgentOpen(false)}
      />
    </div>
  );
}
