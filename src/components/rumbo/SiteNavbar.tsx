"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Compass,
  Download,
  MoreHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export type ViewMode = "landing" | "catalog" | "focus" | "results";

interface SiteNavbarProps {
  viewMode: ViewMode;
  totalCareers: number;
  hasResult: boolean;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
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
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SiteNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8"
      >
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("landing")}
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
            onClick={() => onNavigate("focus")}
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
            onClick={() => onNavigate("catalog")}
            className={`cursor-pointer text-sm font-semibold transition-colors ${
              viewMode === "catalog"
                ? "font-bold text-[#0B1B3A]"
                : "text-[#475569] hover:text-[#0B1B3A]"
            }`}
          >
            Catálogo {totalCareers} Carreras
          </button>
          <button
            type="button"
            onClick={onJumpToFamily}
            className="cursor-pointer text-sm font-semibold text-[#475569] transition-colors hover:text-[#0B1B3A]"
          >
            Modo Familia
          </button>
        </div>

        <div className="relative flex items-center gap-2">
          {hasResult && viewMode === "landing" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate("results")}
              className="hidden lg:inline-flex"
            >
              Ver mis rutas
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            onClick={() => onNavigate("focus")}
          >
            <span className="hidden sm:inline">Empezar (3 min)</span>
            <span className="sm:hidden">Empezar</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>

          {hasResult && (
            <Button
              variant="outline"
              size="sm"
              onClick={onExportJson}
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
                  onNavigate("catalog");
                }}
                className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <Compass className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                <span>Explorar catálogo ({totalCareers})</span>
              </button>
              {hasResult && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExportJson();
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
                  onTriggerImport();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                <Upload className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
                <span>Importar avance</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onClearSession();
                }}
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
  );
}
