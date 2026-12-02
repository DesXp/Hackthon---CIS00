"use client";

import React from "react";
import { Trash2, X } from "lucide-react";
import type { AudienceMode } from "@/components/LandingHero";

interface ChatHeaderBarProps {
  audience: AudienceMode;
  hasMessages: boolean;
  onAudienceChange?: (mode: AudienceMode) => void;
  onClearChat: () => void;
  onClose: () => void;
}

export function ChatHeaderBar({
  audience,
  hasMessages,
  onAudienceChange,
  onClearChat,
  onClose,
}: ChatHeaderBarProps) {
  return (
    <>
      <div className="flex items-center justify-between border-b border-[#0D4F4B] bg-[#0F5E59] px-4 py-2.5 text-white md:px-5 md:py-3.5">
        <div>
          <p className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-white">
            <span>Rumbo</span>
            <span className="h-2 w-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs font-semibold text-[#CCFBF1]">
              Asistente IA
            </span>
          </p>
          <p className="mt-0.5 text-xs text-[#CCFBF1]">
            Historial local en este dispositivo
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasMessages && (
            <button
              type="button"
              aria-label="Borrar historial del chat"
              title="Borrar historial"
              onClick={onClearChat}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            aria-label="Cerrar asistente Rumbo"
            title="Cerrar"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Rol activo visible y editable en un clic (Estudiante vs Familia) */}
      <div className="flex items-center justify-between gap-2 border-b border-[#CBEAE4] bg-[#EDF8F5] px-4 py-1.5 text-xs md:px-5">
        <span className="font-semibold text-[#134E4A]">Modo del chat:</span>
        <div
          role="group"
          aria-label="Cambiar rol del chat"
          className="inline-flex rounded-full border border-[#99E2D8] bg-white p-0.5"
        >
          <button
            type="button"
            onClick={() => onAudienceChange?.("estudiante")}
            aria-pressed={audience === "estudiante"}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors ${
              audience === "estudiante"
                ? "bg-[#0F766E] text-white"
                : "text-[#115E59] hover:bg-[#E6F5F2]"
            }`}
          >
            Estudiante
          </button>
          <button
            type="button"
            onClick={() => onAudienceChange?.("familia")}
            aria-pressed={audience === "familia"}
            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-bold transition-colors ${
              audience === "familia"
                ? "bg-[#0F766E] text-white"
                : "text-[#115E59] hover:bg-[#E6F5F2]"
            }`}
          >
            Familia
          </button>
        </div>
      </div>
    </>
  );
}
