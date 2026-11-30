"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Toaster, toast } from "sonner";
import {
  ArrowRight,
  Compass,
  Download,
  Lock,
  MoreHorizontal,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { LandingHero, type AudienceMode } from "./LandingHero";
import {
  CareerExplorerPanel,
  type CatalogExplorerItem,
} from "./CareerExplorerPanel";
import { GuidedFlow } from "./GuidedFlow";
import { LoadingChecklist } from "./LoadingChecklist";
import { ResultsView } from "./ResultsView";

interface OrientadorAppProps {
  catalogItems: CatalogExplorerItem[];
}

type ViewMode = "landing" | "catalog" | "focus" | "results";

const STORAGE_KEY = "rumbo_sesion_local_v2";
const LEGACY_SESSION_KEY = "rumbo_sesion_efimera_v1";

export function OrientadorApp({ catalogItems }: OrientadorAppProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("landing");
  const [audience, setAudience] = useState<AudienceMode>("estudiante");
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const totalOfficialCareers = catalogItems.length;
  const publicCareersCount = catalogItems.filter(
    (i) => i.career.pension_mensual_min_soles_ref === 0
  ).length;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrientarResponse;
        if (parsed && Array.isArray(parsed.rutas) && parsed.rutas.length > 0) {
          setResult(parsed);
        }
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  async function requestGuidance(payload: OrientarInput) {
    setIsLoading(true);
    setErrorMsg(null);
    setViewMode("results");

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

      if (data.estado !== "crisis_derivacion") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {
          // Navegación privada estricta
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Hubo un problema de conexión. Intenta nuevamente."
      );
      setViewMode("landing");
    } finally {
      setIsLoading(false);
    }
  }

  function handleClearSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("rumbo_misiones_v1");
      window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // Sin acción requerida
    }
    setResult(null);
    setErrorMsg(null);
    setMenuOpen(false);
    setViewMode("landing");
    toast.success("Sesión borrada. Tus datos no se guardaron en ningún servidor.");
  }

  function handleExportJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rumbo-mi-avance.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Avance descargado en tu dispositivo.");
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as OrientarResponse;
        if (!parsed || !Array.isArray(parsed.rutas) || parsed.rutas.length === 0) {
          throw new Error("Formato inválido");
        }
        setResult(parsed);
        setViewMode("results");
        setMenuOpen(false);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        toast.success("Avance cargado correctamente.");
      } catch {
        toast.error("Este archivo no corresponde a una sesión guardada de Rumbo.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Toaster position="bottom-right" richColors />

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportJson}
        aria-label="Importar archivo de avance guardado"
        className="hidden"
      />

      {/* Navbar limpio estilo Stitch (#11): Logo + Perú + 3 accesos + CTA táctil */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <nav
          aria-label="Navegación principal"
          className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setViewMode("landing")}
              className="group flex min-h-11 cursor-pointer items-center gap-2.5 text-left"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1B3A] text-[#F25C1F] shadow-xs transition-transform duration-200 group-hover:rotate-12">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-extrabold tracking-tight text-[#0B1B3A]">
                Rumbo
              </span>
            </button>
            <span className="rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-bold text-[#15803D]">
              Perú
            </span>
          </div>

          <div className="hidden items-center gap-7 md:flex">
            <button
              type="button"
              onClick={() => setViewMode("focus")}
              className={`cursor-pointer text-sm font-semibold transition-colors ${
                viewMode === "focus"
                  ? "font-bold text-[#0B1B3A]"
                  : "text-[#475569] hover:text-[#0B1B3A]"
              }`}
            >
              Orientador (3 min)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("catalog")}
              className={`cursor-pointer text-sm font-semibold transition-colors ${
                viewMode === "catalog"
                  ? "font-bold text-[#0B1B3A]"
                  : "text-[#475569] hover:text-[#0B1B3A]"
              }`}
            >
              Catálogo {totalOfficialCareers} Carreras
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewMode === "results" && result) {
                  document
                    .getElementById("seccion-secundaria-resultados")
                    ?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setAudience("familia");
                  setViewMode("landing");
                  setTimeout(() => {
                    document
                      .getElementById("para-familias")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }, 60);
                }
              }}
              className="cursor-pointer text-sm font-semibold text-[#475569] transition-colors hover:text-[#0B1B3A]"
            >
              Modo Familia
            </button>
          </div>

          <div className="relative flex items-center gap-2">
            {result && viewMode === "landing" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode("results")}
                className="hidden lg:inline-flex"
              >
                Ver mis rutas
              </Button>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => setViewMode("focus")}
            >
              <span className="hidden sm:inline">Empezar (3 min)</span>
              <span className="sm:hidden">Empezar</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            {result && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportJson}
                aria-label="Exportar mi avance guardado"
                className="hidden sm:inline-flex"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Exportar</span>
              </Button>
            )}

            <Button
              variant="outline"
              size="icon"
              aria-label="Más opciones de sesión"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            </Button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute top-13 right-0 z-40 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setViewMode("catalog");
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <Compass className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>Explorar catálogo (40)</span>
                </button>
                {result && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      handleExportJson();
                    }}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] sm:hidden"
                  >
                    <Download className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                    <span>Exportar avance</span>
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <Upload className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                  <span>Importar avance</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleClearSession}
                  className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#B83B0B] hover:bg-[#FFF4EE]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Borrar sesión</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* LANDING COMPLETA (Bandas alternando oscuro/claro estilo Cloudflare) */}
      {viewMode === "landing" && (
        <main className="flex-1">
          {errorMsg && (
            <div
              role="alert"
              className="mx-auto mt-6 max-w-6xl px-5 sm:px-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F25C1F]/30 bg-[#FFF4EE] px-5 py-4 text-base font-medium text-[#B83B0B]">
                <span>{errorMsg}</span>
                <Button variant="outline" size="sm" onClick={() => setErrorMsg(null)}>
                  Cerrar
                </Button>
              </div>
            </div>
          )}

          <LandingHero
            audience={audience}
            onAudienceChange={setAudience}
            totalCareers={totalOfficialCareers}
            publicCareersCount={publicCareersCount}
            catalogItems={catalogItems}
            onStartExploration={() => setViewMode("focus")}
            onOpenExplorer={() => setViewMode("catalog")}
          />
        </main>
      )}

      {/* VISTAS INTERNAS (Catálogo ancho max-w-7xl / Preguntas / Carga / Resultados) */}
      {viewMode !== "landing" && (
        <main
          className={`mx-auto w-full flex-1 px-5 py-8 sm:px-8 sm:py-10 ${
            viewMode === "catalog" ? "max-w-7xl" : "max-w-6xl"
          }`}
        >
          {viewMode === "catalog" && (
            <CareerExplorerPanel
              items={catalogItems}
              onStartGuided={() => setViewMode("focus")}
            />
          )}

          {viewMode === "focus" && !isLoading && (
            <GuidedFlow
              onSubmit={requestGuidance}
              onExitFocus={() => setViewMode("landing")}
              isLoading={isLoading}
            />
          )}

          {isLoading && <LoadingChecklist totalCareers={totalOfficialCareers} />}

          {viewMode === "results" && !isLoading && result && (
            <ResultsView
              result={result}
              defaultTab={audience === "familia" ? "familia" : "alivio"}
              onRestart={() => setViewMode("focus")}
            />
          )}
        </main>
      )}

      {/* Footer editorial de 3 columnas estilo Stitch */}
      <footer className="no-print border-t border-[#E2E8F0] bg-white text-sm text-[#475569]">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-12">
            {/* Columna 1: Marca y respaldo oficial */}
            <div className="space-y-3 md:col-span-6">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1B3A] text-[#F25C1F]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-base font-extrabold text-[#0B1B3A]">
                  Rumbo Perú
                </span>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#475569]">
                Orientación vocacional libre de presión para estudiantes de
                secundaria y sus familias en todo el territorio peruano. Sin
                registro ni barreras.
              </p>
              <p className="max-w-lg text-xs leading-relaxed text-[#475569]">
                Información basada en fuentes oficiales abiertas del Ministerio
                de Educación (MINEDU) y SUNEDU. Si necesitas apoyo emocional
                gratuito en Perú: <strong>Línea 113 op. 5 (MINSA)</strong> o{" "}
                <strong>Línea 100 (MIMP)</strong>.
              </p>
            </div>

            {/* Columna 2: Exploración */}
            <div className="space-y-3 md:col-span-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Exploración
              </p>
              <div className="flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewMode("focus")}
                  className="cursor-pointer font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
                >
                  Orientador Vocacional (3 min)
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("catalog")}
                  className="cursor-pointer font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
                >
                  Catálogo {totalOfficialCareers} Carreras
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAudience("familia");
                    setViewMode("landing");
                    setTimeout(() => {
                      document
                        .getElementById("para-familias")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }, 60);
                  }}
                  className="cursor-pointer font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
                >
                  Modo Familia y Costos
                </button>
                <Link
                  href="/demo"
                  className="font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
                >
                  Ver ejemplos (/demo)
                </Link>
              </div>
            </div>

            {/* Columna 3: Tranquilidad y Control */}
            <div className="space-y-3 md:col-span-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Tranquilidad y Control
              </p>
              <div className="flex flex-col items-start gap-2.5">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  Privacidad (Sin registro)
                </span>
                <button
                  type="button"
                  onClick={handleClearSession}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#B83B0B] transition-colors hover:underline"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Borrar sesión local</span>
                </button>
              </div>
              <div className="rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#15803D]">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Datos guardados solo en tu celular o PC
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6 text-xs text-[#475569] sm:flex-row">
            <p>© Rumbo Perú · Orientación vocacional libre de presión.</p>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
              <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
              Datos oficiales Perú (MINEDU / SUNEDU)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
