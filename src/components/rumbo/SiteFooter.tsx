"use client";

import React from "react";
import Link from "next/link";
import { Compass, Lock, ShieldCheck, Trash2 } from "lucide-react";
import type { ViewMode } from "./SiteNavbar";

interface SiteFooterProps {
  totalCareers: number;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
  onClearSession: () => void;
}

export function SiteFooter({
  totalCareers,
  onNavigate,
  onJumpToFamily,
  onClearSession,
}: SiteFooterProps) {
  return (
    <footer className="no-print border-t border-white/10 bg-[#0B1B3A] text-sm text-[#CBD5E1]">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/12 text-[#F25C1F]">
                <Compass className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-extrabold text-white">
                Rumbo Perú
              </span>
              <span className="rounded-full bg-[#16A34A]/20 px-2.5 py-0.5 text-xs font-bold text-[#86EFAC]">
                100% Gratuito
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#CBD5E1]">
              Orientación vocacional libre de presión para estudiantes de
              secundaria y sus familias en todo el Perú. Sin registro ni barreras.
            </p>
            <p className="max-w-lg text-xs leading-relaxed text-[#CBD5E1]">
              Información basada en fuentes oficiales abiertas del Ministerio de
              Educación (MINEDU), SUNEDU y MTPE. Apoyo y orientación emocional gratuita en Perú:{" "}
              <strong className="text-white">Línea 113 op. 5 (MINSA)</strong>.
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white">
              Exploración
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate("focus")}
                className="cursor-pointer font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                Orientador Vocacional (3 min)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("catalog")}
                className="cursor-pointer font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                Catálogo {totalCareers} Carreras
              </button>
              <button
                type="button"
                onClick={onJumpToFamily}
                className="cursor-pointer font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                Modo Familia y Costos
              </button>
              <Link
                href="/demo"
                className="font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                Casos de prueba (/demo)
              </Link>
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-white">
              Privacidad y Control
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#CBD5E1]">
                <ShieldCheck className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
                Sin datos personales · Sin registro
              </span>
              <button
                type="button"
                onClick={onClearSession}
                className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#FDBA74] transition-colors hover:text-white"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Borrar sesión local
              </button>
              <div className="mt-1 inline-flex items-center gap-2 rounded-xl border border-[#16A34A]/35 bg-[#16A34A]/15 px-3 py-2 text-xs font-bold text-[#86EFAC]">
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>El avance se guarda en tu dispositivo</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#CBD5E1]">
          <p>
            © Rumbo Perú · Orientación vocacional basada en evidencia (RIASEC + SCCT).
          </p>
          <p className="inline-flex items-center gap-1.5 font-semibold text-[#CBD5E1]">
            <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
            Datos oficiales Perú (MINEDU / SUNEDU / MTPE)
          </p>
        </div>
      </div>
    </footer>
  );
}
