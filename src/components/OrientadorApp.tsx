"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Toaster, toast } from "sonner";
import {
  Compass,
  Download,
  MoreHorizontal,
  Plus,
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

      {/* Header limpio: solo logo + 2 o 3 acciones */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
        <nav
          aria-label="Navegación principal"
          className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8"
        >
          <button
            type="button"
            onClick={() => setViewMode("landing")}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1B3A] text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold tracking-tight text-[#0B1B3A]">
              Rumbo
            </span>
          </button>

          <div className="relative flex items-center gap-2">
            {result && viewMode === "landing" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode("results")}
                className="hidden sm:inline-flex"
              >
                Ver mis rutas
              </Button>
            )}

            <Button
              variant="primary"
              size="sm"
              onClick={() => setViewMode("focus")}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Nueva exploración</span>
              <span className="sm:hidden">Empezar</span>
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

      {/* VISTAS INTERNAS (Catálogo / Preguntas / Carga / Resultados) */}
      {viewMode !== "landing" && (
        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-12">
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

      <footer className="no-print border-t border-[#E2E8F0] bg-white py-8 text-sm text-[#475569]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <p className="max-w-xl">
            <strong className="text-[#0F172A]">Rumbo</strong> orienta con datos oficiales de carreras en Perú (MINEDU / SUNEDU), pero la decisión siempre es tuya. Sin registro, tus datos no se guardan.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("catalog")}
              className="cursor-pointer text-[#0B1B3A] underline-offset-4 hover:underline"
            >
              Catálogo de carreras
            </button>
            <Link
              href="/demo"
              className="text-[#475569] underline-offset-4 hover:text-[#0B1B3A] hover:underline"
            >
              Ver ejemplos (/demo)
            </Link>
            <button
              type="button"
              onClick={handleClearSession}
              className="cursor-pointer text-[#475569] underline-offset-4 hover:text-[#B83B0B] hover:underline"
            >
              Borrar sesión
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
