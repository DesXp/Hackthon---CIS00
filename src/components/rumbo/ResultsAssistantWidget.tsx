"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { getCareerCostInfo, getCareerSalaryRange } from "@/lib/career-ui-meta";

interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
}

interface ResultsAssistantWidgetProps {
  result: OrientarResponse;
  onJumpToFamily: () => void;
}

const SUGGESTED_CHIPS = [
  "¿Cuál me deja trabajar más rápido?",
  "¿Cuál tiene opción pública S/ 0?",
  "Ayúdame a explicárselo a mis papás",
  "¿Cómo afecta la IA a estas carreras?",
];

function buildGroundedAnswer(question: string, result: OrientarResponse): string {
  const q = question.toLowerCase();
  const rutas = result.rutas;
  if (rutas.length === 0) {
    return "Aún no tienes rutas generadas. Completa los 6 pasos para explorar tus opciones.";
  }

  if (q.includes("rápido") || q.includes("rapido") || q.includes("corta") || q.includes("tiempo") || q.includes("años")) {
    const shortest = [...rutas].sort(
      (a, b) => a.datosOficialesCsv.duracion_anios - b.datosOficialesCsv.duracion_anios
    )[0];
    const salary = getCareerSalaryRange(shortest.carreraId);
    return `La ruta más rápida es ${shortest.datosOficialesCsv.nombre} (${shortest.datosOficialesCsv.duracion_anios} años, ${shortest.datosOficialesCsv.tipo.toLowerCase()}). Tiene un sueldo inicial referencial de ${salary.label} (MTPE) y luego puedes convalidar créditos si deseas continuar.`;
  }

  if (q.includes("pública") || q.includes("publica") || q.includes("gratis") || q.includes("s/ 0") || q.includes("barat") || q.includes("costo") || q.includes("dinero") || q.includes("pagar")) {
    const publicRoutes = rutas.filter(
      (r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
    );
    if (publicRoutes.length > 0) {
      const names = publicRoutes.map((r) => r.datosOficialesCsv.nombre).join(", ");
      return `Tienes opción pública gratuita (S/ 0 de pensión referencial) en: ${names}. Recuerda considerar preparación de admisión, movilidad y materiales en tu presupuesto de ${result.resumenPerfil.ciudad}.`;
    }
    const cheapest = [...rutas].sort(
      (a, b) => a.datosOficialesCsv.pension_mensual_min_soles_ref - b.datosOficialesCsv.pension_mensual_min_soles_ref
    )[0];
    const cost = getCareerCostInfo(
      cheapest.datosOficialesCsv.pension_mensual_min_soles_ref,
      cheapest.datosOficialesCsv.pension_mensual_max_soles_ref
    );
    return `La opción más accesible de tus 3 rutas es ${cheapest.datosOficialesCsv.nombre} (${cost.tableText}). También puedes evaluar Beca 18 de PRONABEC.`;
  }

  if (q.includes("papá") || q.includes("papa") || q.includes("mamá") || q.includes("mama") || q.includes("familia") || q.includes("padres")) {
    const planA = rutas[0].datosOficialesCsv.nombre;
    const planB = rutas[1]?.datosOficialesCsv.nombre ?? planA;
    return `Prueba empezar así: "No quiero elegir a ciegas; comparé datos oficiales de duración y costos en soles entre ${planA} y ${planB}. ¿Revisamos juntos la guía de 1 página en Modo Familia?" Puedes copiar el mensaje listo para WhatsApp desde la pestaña Modo Familia.`;
  }

  if (q.includes("ia") || q.includes("inteligencia") || q.includes("robot") || q.includes("futuro") || q.includes("trabajo")) {
    const summary = rutas
      .map(
        (r) =>
          `• ${r.datosOficialesCsv.nombre}: transformación ${r.radarIa.nivelTransformacion} (clave humana: ${r.radarIa.habilidadesHumanas[0] ?? "criterio práctico"}).`
      )
      .join("\n");
    return `Según el Radar IA 2026–2030 (O*NET / WEF), la IA transforma tareas repetitivas pero aumenta el valor del criterio humano:\n${summary}`;
  }

  const list = rutas
    .map(
      (r) =>
        `• ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.duracion_anios} años)`
    )
    .join("\n");
  return `Tus 3 caminos actuales del catálogo oficial son:\n${list}\nPuedes preguntarme cuál es más rápida, cuál tiene opción pública S/ 0, cómo impacta la IA o cómo conversarlo en casa.`;
}

export function ResultsAssistantWidget({
  result,
  onJumpToFamily,
}: ResultsAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "agent",
      text: "Hola, soy tu guía Rumbo. Puedo comparar tus 3 rutas, revisar costos en soles o ayudarte a explicárselo a tus papás. ¿Qué duda tienes?",
    },
  ]);

  function sendQuestion(text: string) {
    const clean = text.trim();
    if (!clean) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "agent",
      text: buildGroundedAnswer(clean, result),
    };
    setMessages((prev) => [...prev.slice(-8), userMsg, replyMsg]);
    setInput("");
  }

  return (
    <div className="no-print fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            aria-label="Asistente de dudas sobre tus rutas"
            className="mb-3 flex h-[430px] w-[330px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl sm:w-[370px]"
          >
            <div className="flex items-center justify-between gap-2 bg-[#0B1B3A] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 p-1">
                  <img
                    src="/images/noto/lightbulb.webp"
                    alt="Guía Rumbo"
                    className="h-7 w-7 object-contain"
                  />
                </span>
                <div>
                  <p className="text-sm font-extrabold">Guía Rumbo</p>
                  <p className="text-[11px] text-[#CBD5E1]">
                    Respuestas con tus datos del CSV oficial
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Cerrar asistente"
                onClick={() => setOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#CBD5E1] hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-3.5 text-sm">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-snug ${
                      m.role === "user"
                        ? "rounded-br-sm bg-[#0B1B3A] font-medium text-white"
                        : "rounded-bl-sm border border-[#E2E8F0] bg-white text-[#0F172A]"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      sendQuestion(chip);
                      if (chip.includes("papás")) onJumpToFamily();
                    }}
                    className="cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu duda sobre estas rutas..."
                maxLength={180}
                className="min-h-10 flex-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0B1B3A] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Enviar pregunta"
                disabled={!input.trim()}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0B1B3A] text-white transition-colors hover:bg-[#162C59] disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Abrir asistente de dudas Rumbo"
        className="flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#0B1B3A] bg-[#0B1B3A] px-4 py-2.5 text-sm font-extrabold text-white shadow-xl transition-transform hover:scale-105"
      >
        <img
          src="/images/noto/lightbulb.webp"
          alt=""
          aria-hidden="true"
          className="h-6 w-6 object-contain"
        />
        <span className="hidden sm:inline">¿Dudas? Pregúntame</span>
        <MessageCircle className="h-4 w-4 sm:hidden" aria-hidden="true" />
      </button>
    </div>
  );
}
