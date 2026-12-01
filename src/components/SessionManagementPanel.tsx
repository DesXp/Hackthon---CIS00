"use client";

import React, { useEffect, useRef, useState } from "react";
import { Compass, Download, KeyRound, MoreHorizontal, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SessionManagementPanelProps {
  hasResult: boolean;
  totalCareers: number;
  onOpenCatalog: () => void;
  onOpenRecoverCode: () => void;
  onExportJson: () => void;
  onTriggerImport: () => void;
  onClearSession: () => void;
}

export function SessionManagementPanel({
  hasResult,
  totalCareers,
  onOpenCatalog,
  onOpenRecoverCode,
  onExportJson,
  onTriggerImport,
  onClearSession,
}: SessionManagementPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(ev: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(ev.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(ev: KeyboardEvent) {
      if (ev.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <div ref={menuRef} className="relative flex items-center">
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
          className="absolute top-12 right-0 z-40 w-56 rounded-2xl border border-[#E2E8F0] bg-white p-2 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onOpenRecoverCode();
            }}
            className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <KeyRound className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
            <span>Recuperar con código</span>
          </button>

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
              className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              <Download className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
              <span>Exportar avance (.json)</span>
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
