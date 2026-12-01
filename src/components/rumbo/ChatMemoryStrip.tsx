"use client";

import React from "react";
import { X } from "lucide-react";
import {
  getStudentMemoryChips,
  type StudentMemory,
  type StudentMemoryChipKind,
} from "@/lib/student-memory";

interface ChatMemoryStripProps {
  memory: StudentMemory;
  onRemoveChip: (kind: StudentMemoryChipKind, value: string) => void;
}

/**
 * Muestra únicamente los datos confirmados por el estudiante (chat, pasos o web)
 * con control directo para quitar cualquier dato al instante.
 */
export function ChatMemoryStrip({
  memory,
  onRemoveChip,
}: ChatMemoryStripProps) {
  const chips = getStudentMemoryChips(memory);
  if (chips.length === 0) return null;

  return (
    <div
      aria-label="Datos confirmados en tu historial local"
      className="border-b border-[#CBEAE4] bg-[#EDF8F5] px-4 py-1.5 sm:px-5 sm:py-2"
    >
      <p className="text-xs font-bold text-[#115E59]">
        Lo que me compartiste (sincronizado con la web):
      </p>
      <div className="mt-1 flex max-h-[68px] flex-nowrap gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:overflow-x-visible lg:overflow-y-auto">
        {chips.map((chip) => (
          <span
            key={chip.key}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#99E2D8] bg-white px-2.5 py-0.5 text-xs font-bold text-[#0F5E59]"
          >
            <span className="max-w-[165px] truncate">{chip.label}</span>
            <button
              type="button"
              aria-label={`Quitar ${chip.label} de tu historial`}
              onClick={() => onRemoveChip(chip.kind, chip.value)}
              className="cursor-pointer rounded-full p-0.5 text-[#475569] hover:bg-[#E6F5F2] hover:text-[#0F5E59] focus-visible:outline-2 focus-visible:outline-[#F25C1F]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
