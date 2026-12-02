"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  FileCode2,
  Loader2,
  MessageCircle,
  PanelRight,
  PanelRightClose,
  Send,
  Share2,
  X,
} from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { buildWhatsappShareUrl, downloadHtmlReport } from "@/lib/report-export";
import { Trace, type TraceStep } from "@/components/ui/trace";
import { LottieVisual } from "@/components/rumbo/LottieVisual";

interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  motor?: "gemini" | "openrouter" | "determinista_csv" | "circuit_breaker";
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
  "¿Por qué estas carreras para mí?",
  "¿Cuál me deja trabajar más rápido?",
  "¿Cuál tiene opción pública S/ 0?",
  "Explícaselo a mis papás",
];

export function ResultsAssistantWidget({
  result,
  onJumpToFamily,
}: ResultsAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [docked, setDocked] = useState(false);
  const [input, setInput] = useState("");
  const [waPhone, setWaPhone] = useState("");
  const [showWaInput, setShowWaInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [turnCount, setTurnCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "agent",
      text: "Hola, soy tu asistente Rumbo. Pregúntame sobre tus 3 carreras, costos en soles o cómo conversarlo con tus padres.",
    },
  ]);

  async function sendQuestion(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setInput("");
    setChatError(null);
    setLoading(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev.slice(-10), userMsg]);

    const recentHistory = messages
      .filter((m) => m.id !== "welcome")
      .slice(-3)
      .map((m) => ({ role: m.role, text: m.text.slice(0, 280) }));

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
          ejesEtiquetas: result.resumenPerfil.ejesEtiquetas.slice(0, 4),
          routeReasons: result.rutas.map((r) => ({
            id: r.carreraId,
            reasons: r.trazabilidad.slice(0, 3),
          })),
          history: recentHistory,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const apiErr =
          typeof data.error === "string"
            ? data.error
            : "No pude procesar tu consulta. Intenta nuevamente.";
        setChatError(apiErr);
        return;
      }

      const replyText =
        typeof data.reply === "string"
          ? data.reply
          : "No pude procesar tu consulta. Intenta nuevamente.";

      const agentMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: "agent",
        text: replyText,
        motor: data.motor,
        trace: data.trace,
      };
      setMessages((prev) => [...prev, agentMsg]);
    } catch {
      setChatError(
        "Hubo un problema momentáneo de conexión. Puedes intentar nuevamente o revisar tus 3 rutas en las pestañas."
      );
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

  function handleSendWhatsapp() {
    const url = buildWhatsappShareUrl(result, waPhone);
    window.open(url, "_blank", "noopener,noreferrer");
    setWaPhone("");
    setShowWaInput(false);
  }

  const panelClasses = docked
    ? "fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-[#CBD5E1] bg-white shadow-2xl"
    : "mb-3 flex h-[480px] w-[340px] flex-col overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl sm:w-[400px]";

  return (
    <div
      className={
        docked && open
          ? "no-print"
          : "no-print fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
      }
    >
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ opacity: 0, x: docked ? 40 : 0, y: docked ? 0 : 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: docked ? 40 : 0, y: docked ? 0 : 10 }}
            transition={{ duration: 0.18 }}
            aria-label="Asistente IA Rumbo sobre tus rutas"
            className={panelClasses}
          >
            {/* Header del asistente con botón Acoplar a la derecha */}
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
                  <p className="text-sm font-bold">Asistente Rumbo</p>
                  <p className="text-xs text-[#CBD5E1]">
                    Catálogo oficial · Sin datos personales
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title={docked ? "Modo flotante" : "Acoplar a la derecha"}
                  aria-label={docked ? "Modo flotante" : "Acoplar a la derecha"}
                  onClick={() => setDocked((v) => !v)}
                  className="hidden cursor-pointer rounded-lg p-1.5 text-[#CBD5E1] hover:bg-white/15 hover:text-white sm:inline-flex"
                >
                  {docked ? (
                    <PanelRightClose className="h-4 w-4" />
                  ) : (
                    <PanelRight className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Cerrar asistente"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer rounded-lg p-1.5 text-[#CBD5E1] hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Barra de acciones rápidas dentro del chat: HTML + WhatsApp a número */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#475569]">
              <span className="tabular-nums">
                {Math.min(turnCount, MAX_TURNS)}/{MAX_TURNS} consultas
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadHtmlReport(result)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2 py-1 font-semibold text-[#0B1B3A] ring-1 ring-[#CBD5E1] hover:bg-[#EEF2F8]"
                >
                  <FileCode2 className="h-3 w-3" aria-hidden="true" />
                  <span>HTML</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowWaInput((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#F0FDF4] px-2 py-1 font-semibold text-[#15803D] ring-1 ring-[#16A34A]/30 hover:bg-[#DCFCE7]"
                >
                  <Share2 className="h-3 w-3" aria-hidden="true" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            {showWaInput && (
              <div className="border-b border-[#E2E8F0] bg-[#F0FDF4]/60 px-3.5 py-2.5">
                <label
                  htmlFor="assistant-wa-phone"
                  className="block text-xs font-semibold text-[#15803D]"
                >
                  Número de WhatsApp en Perú (opcional, nunca se guarda):
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="assistant-wa-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder="Ej. 987654321 (o deja vacío)"
                    className="h-8 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#16A34A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSendWhatsapp}
                    className="h-8 cursor-pointer rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-[#15803D]"
                  >
                    Abrir
                  </button>
                </div>
              </div>
            )}

            {/* Mensajes + Trace */}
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
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-sm bg-[#0B1B3A] font-medium text-white"
                        : "rounded-bl-sm border border-[#E2E8F0] bg-white text-[#0F172A]"
                    }`}
                  >
                    {m.role === "agent" && m.motor && (
                      <span
                        className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${
                          m.motor === "gemini" ||
                          m.motor === "openrouter"
                            ? "bg-[#EEF2F8] text-[#0B1B3A]"
                            : m.motor === "circuit_breaker"
                              ? "bg-[#FFF4EE] text-[#B83B0B]"
                              : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        {m.motor === "gemini"
                          ? "Respuesta con IA · Gemini"
                          : m.motor === "openrouter"
                            ? "Respuesta con IA · OpenRouter"
                            : m.motor === "circuit_breaker"
                              ? "Apoyo humano"
                              : "Datos del catálogo oficial"}
                      </span>
                    )}
                    <p>{m.text}</p>
                    {m.role === "agent" && m.trace && (
                      <Trace steps={m.trace.steps} sources={m.trace.sources} />
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#475569]">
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
                    className="cursor-pointer rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-medium text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8] disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {chatError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 border-t border-[#F25C1F]/25 bg-[#FFF4EE] px-3 py-2 text-xs font-semibold text-[#B83B0B]"
              >
                <span className="flex items-start gap-1.5">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{chatError}</span>
                </span>
                <button
                  type="button"
                  aria-label="Cerrar aviso de error"
                  onClick={() => setChatError(null)}
                  className="cursor-pointer rounded p-0.5 text-[#B83B0B] hover:bg-[#F25C1F]/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-2.5"
            >
              <label htmlFor="assistant-chat-input" className="sr-only">
                Pregunta sobre tus rutas o pide consejo
              </label>
              <input
                id="assistant-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading || turnCount >= MAX_TURNS}
                placeholder={
                  turnCount >= MAX_TURNS
                    ? "Límite de 12 consultas alcanzado"
                    : "Pregunta sobre tus rutas o pide consejo..."
                }
                maxLength={240}
                className="min-h-10 flex-1 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 text-sm text-[#0F172A] placeholder:text-[#475569] focus:border-[#0B1B3A] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label={loading ? "Enviando pregunta" : "Enviar pregunta"}
                aria-busy={loading}
                disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0B1B3A] text-white transition-colors hover:bg-[#162C59] disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>

      {!(docked && open) && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="Abrir asistente IA Rumbo"
          className="flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#0B1B3A] bg-[#0B1B3A] px-4 py-2.5 text-sm font-semibold text-white shadow-xl transition-transform hover:scale-105"
        >
          <img
            src="/images/noto/lightbulb.webp"
            alt=""
            aria-hidden="true"
            className="h-6 w-6 object-contain"
          />
          <span className="hidden sm:inline">Asistente · ¿Dudas?</span>
          <MessageCircle className="h-4 w-4 sm:hidden" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
