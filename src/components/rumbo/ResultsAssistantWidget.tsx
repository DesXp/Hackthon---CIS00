"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { Trace, type TraceStep } from "@/components/ui/trace";
import { LottieVisual } from "@/components/rumbo/LottieVisual";

interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  trace?: {
    steps: TraceStep[];
    sources: string[];
  };
}

interface ResultsAssistantWidgetProps {
  result: OrientarResponse;
  onJumpToFamily: () => void;
}

const MAX_TURNS = 12;

const SUGGESTED_CHIPS = [
  "¿Cuál me deja trabajar más rápido?",
  "¿Cuál tiene opción pública S/ 0?",
  "Ayúdame a explicárselo a mis papás",
  "¿Cómo afecta la IA a estas carreras?",
];

export function ResultsAssistantWidget({
  result,
  onJumpToFamily,
}: ResultsAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "agent",
      text: "Hola, soy tu guía Rumbo. Puedo comparar tus 3 rutas del CSV oficial, revisar costos en soles o ayudarte a conversarlo en casa. ¿Qué duda tienes?",
    },
  ]);

  async function sendQuestion(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setInput("");
    setLoading(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev.slice(-10), userMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          careerIds: result.rutas.map((r) => r.carreraId),
          ciudad: result.resumenPerfil.ciudad,
          presupuestoMensual: result.resumenPerfil.presupuestoMensual,
          turnCount: nextTurn,
        }),
      });

      const data = await res.json();
      const replyText =
        typeof data.reply === "string"
          ? data.reply
          : data.error ?? "No pude procesar tu consulta. Intenta nuevamente.";

      const agentMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "agent",
        text: replyText,
        trace: data.trace,
      };
      setMessages((prev) => [...prev, agentMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "agent",
          text: "Hubo un problema momentáneo de conexión. Puedes revisar tus 3 rutas en las pestañas del panel.",
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 60);
    }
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
            className="mb-3 flex h-[470px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl sm:w-[390px]"
          >
            {/* Header del asistente */}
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
                    Chat acotado · CSV oficial + Escudo Zero-PII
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

            {/* Marker de sistema (patrón shadcn/ui Marker) */}
            <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-1.5 text-[11px] font-bold text-[#475569]">
              <span>Anclado a tus 3 rutas del CSV</span>
              <span className="tabular-nums">
                {Math.min(turnCount, MAX_TURNS)}/{MAX_TURNS} consultas
              </span>
            </div>

            {/* Message Scroller + Bubbles + Trace */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-3.5 text-sm"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-snug ${
                      m.role === "user"
                        ? "rounded-br-sm bg-[#0B1B3A] font-medium text-white"
                        : "rounded-bl-sm border border-[#E2E8F0] bg-white text-[#0F172A]"
                    }`}
                  >
                    {m.text}
                    {m.role === "agent" && m.trace && (
                      <Trace steps={m.trace.steps} sources={m.trace.sources} />
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-bold text-[#475569]">
                  <LottieVisual
                    src="/lottie/thinking.lottie"
                    className="h-8 w-8 shrink-0"
                  />
                  <span>Consultando tus datos oficiales del CSV…</span>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      void sendQuestion(chip);
                      if (chip.includes("papás")) onJumpToFamily();
                    }}
                    className="cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8] disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading || turnCount >= MAX_TURNS}
                placeholder={
                  turnCount >= MAX_TURNS
                    ? "Límite de 12 consultas alcanzado"
                    : "Escribe tu duda sobre estas rutas..."
                }
                maxLength={240}
                className="min-h-10 flex-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#0B1B3A] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="Enviar pregunta"
                disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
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
