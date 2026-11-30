"use client";

import React, { useState } from "react";
import { Compass, Download, MoreHorizontal, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SessionManagementPanelProps {
  hasResult: boolean;
  totalCareers: number;
  onOpenCatalog: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

export function SessionManagementPanel({
  hasResult,
  totalCareers,
  onOpenCatalog,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SessionManagementPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex items-center gap-2">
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
              onOpenCatalog();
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
  );
}
