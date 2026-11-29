"use client";

import React, { useEffect, useState } from "react";
import { Compass, ShieldCheck, Trash2, Users } from "lucide-react";
import type { DemoProfileCsvRow, OrientarInput, OrientarResponse } from "@/lib/schemas";
import { GuidedFlow } from "./GuidedFlow";
import { ResultsView } from "./ResultsView";

interface OrientadorAppProps {
  demoProfiles: DemoProfileCsvRow[];
  totalOfficialCareers: number;
}

const SESSION_KEY = "rumbo_sesion_efimera_v1";

export function OrientadorApp({
  demoProfiles,
  totalOfficialCareers,
}: OrientadorAppProps) {
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sessionClearedBanner, setSessionClearedBanner] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrientarResponse;
        if (parsed && Array.isArray(parsed.rutas)) {
          setResult(parsed);
          setActiveProfileId(parsed.resumenPerfil?.perfilDemoCargado ?? null);
        }
      }
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }, []);

  async function requestGuidance(payload: OrientarInput) {
    setIsLoading(true);
    setErrorMsg(null);
    setSessionClearedBanner(false);

    try {
      const res = await fetch("/api/orientar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as OrientarResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo completar la orientación.");
      }

      setResult(data);
      setActiveProfileId(data.resumenPerfil?.perfilDemoCargado ?? null);

      if (data.estado !== "crisis_derivacion") {
        try {
          window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
        } catch {
          // Modo navegación privada estricta
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Hubo un problema de conexión. Intenta nuevamente."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleLoadDemoProfile(profileId: string) {
    requestGuidance({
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

  function handleClearSession() {
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Sin acción requerida
    }
    setResult(null);
    setActiveProfileId(null);
    setErrorMsg(null);
    setSessionClearedBanner(true);
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Cabecera semántica fija, limpia y móvil */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E4DED4] bg-[#FAF8F4]/95 backdrop-blur-xs">
        <nav
          aria-label="Navegación principal"
          className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F5C5C] text-[#FAF8F4]">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-tight text-[#16202A]">
                Rumbo Vocacional IA
              </p>
              <p className="text-[11px] text-[#4A5A68]">
                {totalOfficialCareers} carreras oficiales · Perú
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-lg border border-[#E4DED4] bg-white px-2.5 py-1.5 text-xs font-medium text-[#246B4C] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              100% anónimo · Sin registro
            </span>

            <button
              type="button"
              onClick={handleClearSession}
              aria-label="Borrar sesión local y empezar desde cero"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CEC3] bg-white px-3 py-1.5 text-xs font-semibold text-[#16202A] transition-colors hover:border-[#C86432] hover:text-[#C86432]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Borrar sesión</span>
            </button>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero sobrio con único H1 */}
        <section className="no-print mb-6 max-w-3xl">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#16202A] sm:text-4xl">
            Explora 3 caminos reales para tu futuro, sin presión y con datos claros
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4A5A68] sm:text-base">
            Para estudiantes de 4.° y 5.° de secundaria en Perú y sus familias. Conversa en 6 pasos breves, contrasta rutas técnicas (3 años) y universitarias (5–7 años) del catálogo oficial y llévate una ficha lista para conversar en casa.
          </p>
        </section>

        {/* Barra de 1 clic para probar los 10 perfiles ficticios oficiales */}
        <section
          aria-label="Selector rápido de los 10 perfiles ficticios oficiales"
          className="no-print mb-7 rounded-2xl border border-[#E4DED4] bg-white p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#16202A]">
              <Users className="h-4 w-4 text-[#0F5C5C]" aria-hidden="true" />
              <span>Modo Demo · Prueba los 10 perfiles ficticios oficiales (0 datos reales de menores)</span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Haz clic en un perfil para evaluar en 1 segundo o completa tus 6 pasos abajo
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {demoProfiles.map((p) => {
              const isSelected = activeProfileId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleLoadDemoProfile(p.id)}
                  className={`rounded-xl border px-3 py-1.5 text-left text-xs transition-all ${
                    isSelected
                      ? "border-[#0F5C5C] bg-[#0F5C5C] font-semibold text-white"
                      : "border-[#E4DED4] bg-[#FAF8F4] text-[#16202A] hover:border-[#0F5C5C] hover:bg-white"
                  }`}
                >
                  <span className="font-bold">{p.id}</span> · {p.ciudad} (S/ {p.presupuesto_mensual_soles})
                </button>
              );
            })}
          </div>
        </section>

        {sessionClearedBanner && (
          <div
            role="status"
            className="no-print mb-5 rounded-xl border border-[#246B4C]/30 bg-[#E9F5EF] px-4 py-3 text-xs font-medium text-[#1E3B2E]"
          >
            Sesión local borrada correctamente. No se almacenó ningún dato personal.
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C86432]/40 bg-[#FDF1EA] px-4 py-3 text-sm text-[#7A2E14]"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="rounded-lg border border-[#C86432]/40 bg-white px-3 py-1 text-xs font-semibold text-[#7A2E14]"
            >
              Cerrar aviso
            </button>
          </div>
        )}

        {/* Estado de carga explícito */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[#E4DED4] bg-white p-8 text-center"
          >
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#E6F2F1] border-t-[#0F5C5C]" />
            <p className="mt-4 text-sm font-bold text-[#16202A]">
              Cruzando tus respuestas con las {totalOfficialCareers} carreras oficiales…
            </p>
            <p className="mt-1 text-xs text-[#4A5A68]">
              Verificando costos públicos S/ 0, paridad técnica/universitaria y guardrails anti-alucinación.
            </p>
          </div>
        )}

        {/* Flujo de 6 turnos o Resultados */}
        {!isLoading && !result && (
          <GuidedFlow onSubmit={requestGuidance} isLoading={isLoading} />
        )}

        {!isLoading && result && (
          <ResultsView
            result={result}
            onRestart={() => {
              setResult(null);
              setActiveProfileId(null);
            }}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#E4DED4] bg-white/80 py-5 text-center text-xs text-[#64748B]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p>
            <strong>Rumbo Vocacional IA</strong> · Track IA &amp; Educación (Manantial Tecnológico) — HACK[CIS] UNI 2026 · Licencia MIT.
          </p>
          <p className="mt-1">
            Esta herramienta orienta con base en el catálogo oficial de 40 carreras, pero nunca decide por el estudiante. Cero recolección de datos personales de menores.
          </p>
        </div>
      </footer>
    </div>
  );
}
