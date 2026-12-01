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
    return "Veo que estás explorando el catálogo oficial de 40 carreras en Perú. Pregúntame cuáles tienen opción pública S/ 0, cuáles duran 3 años o qué salidas laborales tienen.";
  }
  if (viewMode === "focus") {
    return "Te acompaño en tu exploración paso a paso. Si tienes alguna duda o prefieres contarme qué te gusta en tus propias palabras, escríbeme o háblame aquí.";
  }
  return "Hola, soy Rumbo, tu Agente Orientador IA anclado a 40 carreras reales en Perú. Cuéntame qué te gusta y tu presupuesto en soles, o hazme cualquier pregunta sobre carreras.";
}

export function getSuggestedQuestions(
  viewMode: ViewMode,
  hasResult: boolean
): string[] {
  if (viewMode === "results" && hasResult) {
    return [
      "¿Por qué estas 3 carreras encajan conmigo?",
      "¿Cuál me permite trabajar más rápido o tiene opción pública S/ 0?",
      "¿Cómo le explico estas opciones a mis papás?",
    ];
  }
  if (viewMode === "catalog") {
    return [
      "¿Qué carreras técnicas de 3 años tienen opción pública S/ 0?",
      "¿Qué carreras de tecnología o ingeniería tienen mejor salida laboral?",
    ];
  }
  if (viewMode === "focus") {
    return [
      "¿Puedo cambiar una respuesta si no me representa?",
      "¿Qué significa que una actividad me dé energía?",
      "¿Y si todavía no tengo una carrera en mente?",
    ];
  }
  return [
    "Me gusta la tecnología y el diseño, tengo S/ 400 al mes en Arequipa",
    "¿Qué opciones públicas S/ 0 o carreras cortas de 3 años existen en Perú?",
  ];
}

interface ChatStarterPromptsProps {
  questions: string[];
  onSelect: (question: string) => void;
  onDismiss: () => void;
}

export function ChatStarterPrompts({ questions, onSelect, onDismiss }: ChatStarterPromptsProps) {
  return (
    <section aria-label="Ideas para iniciar una consulta" className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#334155]">Puedes empezar por aquí</p>
        <button type="button" onClick={onDismiss} className="rounded-md px-2 py-1 text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]">Ocultar ideas</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            className="max-w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-left text-xs font-semibold leading-snug text-[#334155] transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] active:bg-[#DBEAFE]"
          >
            {question}
          </button>
        ))}
      </div>
    </section>
  );
}
