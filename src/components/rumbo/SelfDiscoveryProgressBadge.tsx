"use client";

import React from "react";
import {
  Award,
  Compass,
  Flame,
  Lightbulb,
  MapPin,
  Rocket,
  ShieldCheck,
  Zap,
} from "lucide-react";
import type { RiasecKey } from "@/lib/schemas";
import { RIASEC_LABELS } from "@/lib/sjt-content";

interface SelfDiscoveryProgressBadgeProps {
  step: number;
  sjt1Best: RiasecKey | null;
  sjt2Best: RiasecKey | null;
  sondaMotivo: string | null;
  horizonte2Anios: string;
  ciudad: string;
  presupuestoMensual: number;
}

export function SelfDiscoveryProgressBadge({
  step,
  sjt1Best,
  sjt2Best,
  sondaMotivo,
  horizonte2Anios,
  ciudad,
  presupuestoMensual,
}: SelfDiscoveryProgressBadgeProps) {
  const badges = [
    {
      id: "partida",
      unlocked: step >= 1,
      icon: <Compass className="h-3.5 w-3.5 text-[#16A34A]" />,
      label: "Partida calibrada",
    },
    {
      id: "energia1",
      unlocked: Boolean(sjt1Best),
      icon: <Flame className="h-3.5 w-3.5 text-[#F25C1F]" />,
      label: sjt1Best ? `Energía: ${RIASEC_LABELS[sjt1Best].nombre.split("/")[0].trim()}` : "Energía práctica",
    },
    {
      id: "energia2",
      unlocked: Boolean(sjt2Best),
      icon: <Lightbulb className="h-3.5 w-3.5 text-[#D97706]" />,
      label: sjt2Best ? `Impacto: ${RIASEC_LABELS[sjt2Best].nombre.split("/")[0].trim()}` : "Rol de equipo",
    },
    {
      id: "sonda",
      unlocked: Boolean(sondaMotivo),
      icon: <Zap className="h-3.5 w-3.5 text-[#1D4ED8]" />,
      label: sondaMotivo === "falta_exposicion" ? "Mente abierta activa" : "Filtro de habilidades",
    },
    {
      id: "horizonte",
      unlocked: Boolean(horizonte2Anios && horizonte2Anios.length > 5),
      icon: <Rocket className="h-3.5 w-3.5 text-[#7C3AED]" />,
      label: "Misión 2 años",
    },
    {
      id: "contexto",
      unlocked: step === 6,
      icon: <MapPin className="h-3.5 w-3.5 text-[#0B1B3A]" />,
      label: `${ciudad} · S/ ${presupuestoMensual}/m`,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <aside aria-label="Progreso de autoconocimiento" className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-extrabold text-[#0B1B3A]">
          <Award className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
          <span>Fortalezas descubiertas: {unlockedCount} de 6</span>
        </span>
        <span className="font-bold text-[#475569]">
          {unlockedCount <= 2
            ? "Fase: Calibrando intereses"
            : unlockedCount <= 4
              ? "Fase: Mapeando tu energía real"
              : "Fase: Armando tus 3 caminos en soles"}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {badges.map((b) => (
          <span
            key={b.id}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition-all duration-200 ${
              b.unlocked
                ? "border border-[#16A34A]/30 bg-[#F0FDF4] text-[#15803D] shadow-xs"
                : "border border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#94A3B8]"
            }`}
          >
            {b.icon}
            <span>{b.label}</span>
          </span>
        ))}
      </div>
    </aside>
  );
}
