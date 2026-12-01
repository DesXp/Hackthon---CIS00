"use client";

import React from "react";
import type { OrientarResponse } from "@/lib/schemas";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";

export function getProactiveGreeting(
  viewMode: ViewMode,
  result: OrientarResponse | null
): string {
  if (viewMode === "results" && result && result.rutas.length > 0) {
    const names = result.rutas.map((r) => r.datosOficialesCsv.nombre);
    const list =
      names.length >= 2
        ? `${names[0]} y ${names[1]}`
        : names[0] ?? "tus rutas sugeridas";
    return `Veo tus 3 rutas sugeridas (incluyendo ${list}) desde ${result.resumenPerfil.ciudad} con presupuesto ref. S/ ${result.resumenPerfil.presupuestoMensual}/mes. ¿Quieres que te explique por qué encajan contigo o preparamos cómo conversarlo en casa?`;
  }
  if (viewMode === "catalog") {
    return "Veo que estás explorando el catálogo oficial de 40 carreras en Perú. Pregúntame qué opciones permiten trabajar pronto, cuáles tienen alternativa pública S/ 0 o cómo evolucionan con la IA.";
  }
  if (viewMode === "focus") {
    return "Te acompaño en tu exploración paso a paso. Si dudas entre dos caminos o prefieres contarme tus intereses con tus palabras, escríbeme o háblame aquí.";
  }
  return "Hola, soy Rumbo, tu guía vocacional con 40 carreras reales en Perú. Cuéntame qué te gusta, tu ciudad o presupuesto en soles, o elige una situación real para empezar.";
}

export function getSuggestedQuestions(
  viewMode: ViewMode,
  hasResult: boolean
): string[] {
  if (viewMode === "results" && hasResult) {
    return [
      "¿Por qué estas 3 rutas encajan con mis respuestas?",
      "¿Qué puedo probar gratis esta semana para validar el Plan A?",
      "¿Cómo converso estas opciones con mi familia con datos claros?",
    ];
  }
  if (viewMode === "catalog") {
    return [
      "¿Qué carreras de 3 años permiten trabajar pronto y luego convalidar?",
      "¿Qué carreras ganan más valor humano frente a la IA en Perú?",
      "¿Cuáles tienen opción pública S/ 0 y buena salida laboral?",
    ];
  }
  if (viewMode === "focus") {
    return [
      "Me gustan dos áreas distintas, ¿cómo elijo sin cerrar puertas?",
      "¿Y si todavía no sé en qué soy bueno o buena?",
      "¿Cómo saber si una carrera es para mí antes de postular?",
    ];
  }
  return [
    "No sé qué estudiar, pero me gusta resolver problemas y crear cosas",
    "En casa quieren universidad, pero yo prefiero una carrera técnica de 3 años",
    "Quiero estudiar con opción pública S/ 0 o trabajar pronto desde mi región",
  ];
}

interface ChatStarterPromptsProps {
  questions: string[];
  onSelect: (question: string) => void;
  onDismiss: () => void;
}

export function ChatStarterPrompts({
  questions,
  onSelect,
  onDismiss,
}: ChatStarterPromptsProps) {
  return (
    <section aria-label="Ideas para iniciar una consulta" className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#334155]">
          Situaciones para empezar
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
        >
          Ocultar
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            className="w-full cursor-pointer rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-left text-xs font-semibold leading-snug text-[#334155] transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] active:bg-[#DBEAFE]"
          >
            {question}
          </button>
        ))}
      </div>
    </section>
  );
}
