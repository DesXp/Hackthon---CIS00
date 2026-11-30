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
    <footer className="no-print border-t border-[#E2E8F0] bg-white text-sm text-[#475569]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-12">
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
              Información basada en fuentes oficiales abiertas del Ministerio de
              Educación (MINEDU) y SUNEDU. Apoyo emocional gratuito en Perú:{" "}
              <strong>Línea 113 op. 5 (MINSA)</strong> ·{" "}
              <strong>Línea 100 (MIMP)</strong>.
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Exploración
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate("focus")}
                className="cursor-pointer font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
              >
                Orientador Vocacional (3 min)
              </button>
              <button
                type="button"
                onClick={() => onNavigate("catalog")}
                className="cursor-pointer font-medium text-[#475569] transition-colors hover:text-[#0B1B3A]"
              >
                Catálogo {totalCareers} Carreras
              </button>
              <button
                type="button"
                onClick={onJumpToFamily}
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

          <div className="space-y-3 md:col-span-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Tranquilidad y Control
            </p>
            <div className="flex flex-col items-start gap-2.5">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                <ShieldCheck
                  className="h-4 w-4 text-[#16A34A]"
                  aria-hidden="true"
                />
                Privacidad (Sin registro)
              </span>
              <button
                type="button"
                onClick={onClearSession}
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
  );
}
