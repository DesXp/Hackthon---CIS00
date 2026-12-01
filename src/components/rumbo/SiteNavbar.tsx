"use client";

import React, { useState } from "react";
import { ArrowRight, Compass, Menu, Users, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SessionManagementPanel } from "@/components/SessionManagementPanel";

export type ViewMode = "landing" | "catalog" | "focus" | "results";

interface SiteNavbarProps {
  viewMode: ViewMode;
  totalCareers: number;
  hasResult: boolean;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

export function SiteNavbar({
  viewMode,
  totalCareers,
  hasResult,
  onNavigate,
  onJumpToFamily,
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SiteNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleMobileNav(mode: ViewMode) {
    setMobileMenuOpen(false);
    onNavigate(mode);
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10"
      >
        {/* Marca */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
            className="group flex min-h-10 cursor-pointer items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1B3A] text-[#F25C1F] shadow-xs transition-transform duration-200 group-hover:rotate-12">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-[#0B1B3A]">
              Rumbo
            </span>
          </button>
          <span className="hidden rounded-full border border-[#16A34A]/25 bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-bold text-[#15803D] sm:inline-block">
            Perú
          </span>
        </div>

        {/* Enlaces centrales consistentes en escritorio (>= 1024px) */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <button
            type="button"
            onClick={() => onNavigate("focus")}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
              viewMode === "focus"
                ? "bg-[#EEF2F8] text-[#0B1B3A]"
                : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
            }`}
          >
            Orientador
          </button>
          <button
            type="button"
            onClick={() => onNavigate("catalog")}
            className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
              viewMode === "catalog"
                ? "bg-[#EEF2F8] text-[#0B1B3A]"
                : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
            }`}
          >
            Catálogo ({totalCareers})
          </button>
          <button
            type="button"
            onClick={onJumpToFamily}
            className="cursor-pointer rounded-xl px-3.5 py-2 text-sm font-bold text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
          >
            Modo Familia
          </button>
          {hasResult && (
            <button
              type="button"
              onClick={() => onNavigate("results")}
              className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-bold transition-colors ${
                viewMode === "results"
                  ? "bg-[#EEF2F8] text-[#0B1B3A]"
                  : "text-[#15803D] hover:bg-[#F0FDF4]"
              }`}
            >
              Mis resultados
            </button>
          )}
          {viewMode === "landing" && (
            <details className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-bold text-[#475569] hover:bg-[#F8FAFC]">Guías <ChevronDown className="h-4 w-4" aria-hidden="true" /></summary>
              <div className="absolute right-0 top-11 z-40 w-52 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl">
                <a className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]" href="#como-funciona">Cómo funciona</a>
                <a className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]" href="#evidencia">Estudios y método</a>
                <a className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]" href="#preguntas-frecuentes">Preguntas frecuentes</a>
              </div>
            </details>
          )}
        </div>

        {/* Acción principal consistente + menú compacto */}
        <div className="relative flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate("focus")}
          >
            <span className="hidden sm:inline">Empezar (3 min)</span>
            <span className="sm:hidden">Empezar</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          <div className="hidden lg:flex">
            <SessionManagementPanel
              hasResult={hasResult}
              totalCareers={totalCareers}
              onOpenCatalog={() => onNavigate("catalog")}
              onOpenRecoverCode={onOpenRecoverCode}
              onExportJson={onExportJson}
              onTriggerImport={onTriggerImport}
              onClearSession={onClearSession}
            />
          </div>

          {/* Menú móvil/tablet Sheet de shadcn/ui (< 1024px) */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Abrir menú de navegación"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#0B1B3A] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1B3A] text-[#F25C1F]">
                  <Compass className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>Rumbo Perú</span>
              </SheetTitle>

              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => handleMobileNav("focus")}
                  className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-[#0B1B3A] hover:bg-[#EEF2F8]"
                >
                  <span>Orientador (3 min)</span>
                  <ArrowRight className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMobileNav("catalog")}
                  className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-[#0B1B3A] hover:bg-[#EEF2F8]"
                >
                  <span>Catálogo ({totalCareers} carreras)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpToFamily();
                  }}
                  className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-bold text-[#0B1B3A] hover:bg-[#EEF2F8]"
                >
                  <Users className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  <span>Modo Familia</span>
                </button>
                {viewMode === "landing" && <div className="mt-2 border-t border-[#E2E8F0] pt-2">
                  <p className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#64748B]">En esta página</p>
                  <a href="#como-funciona" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]">Cómo funciona</a>
                  <a href="#evidencia" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]">Estudios y método</a>
                  <a href="#preguntas-frecuentes" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]">Preguntas frecuentes</a>
                </div>}
                {hasResult && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav("results")}
                    className="flex min-h-11 cursor-pointer items-center justify-between rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-left text-sm font-bold text-[#0B1B3A] hover:bg-[#EEF2F8]"
                  >
                    <span>Mis resultados</span>
                  </button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
