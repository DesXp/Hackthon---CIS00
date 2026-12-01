"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  MessageCircle,
  Mic,
  MicOff,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse } from "@/lib/schemas";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { Trace, type TraceStep } from "@/components/ui/trace";
import { sanitizePii } from "@/lib/security";
import { useGuidanceContext } from "@/hooks/useGuidanceContext";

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

interface RumboAgentRailProps {
  viewMode: ViewMode;
  result: OrientarResponse | null;
  isOpen: boolean;
  hidePrimaryCta?: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const MAX_TURNS = 15;
const CHAT_STORAGE_KEY = "rumbo_chat_local_v1";

function sanitizeSavedMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-20)
    .filter(
      (item): item is ChatMessage =>
        typeof item === "object" && item !== null &&
        typeof (item as ChatMessage).id === "string" &&
        ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "agent") &&
        typeof (item as ChatMessage).text === "string"
    )
    .map((item) => {
      const motor = ["gemini", "openrouter", "determinista_csv", "circuit_breaker"].includes(item.motor ?? "")
        ? item.motor
        : undefined;
      return {
        id: item.id.slice(0, 80),
        role: item.role,
        text: sanitizePii(item.text).sanitizedText,
        motor,
      };
    });
}

function getProactiveGreeting(viewMode: ViewMode, result: OrientarResponse | null): string {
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
  return "Hola, soy Rumbo, tu Agente Orientador IA anclado a 40 carreras reales en Perú. ¿Qué duda sobre carreras, costos en soles o cómo hablarlo con tu familia quieres resolver hoy?";
}

function getSuggestedQuestions(viewMode: ViewMode, hasResult: boolean): string[] {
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
  return [
    "¿Cómo evita Rumbo inventar carreras o costos en soles?",
    "¿Qué opciones públicas S/ 0 o carreras cortas de 3 años existen en Perú?",
  ];
}

export function RumboAgentRail({
  viewMode,
  result,
  isOpen,
  hidePrimaryCta = false,
  onOpenChange,
  onNavigate,
  onJumpToFamily,
}: RumboAgentRailProps) {
  const reduceMotion = useReducedMotion();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatReady, setChatReady] = useState(false);
  const guidanceContext = useGuidanceContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const restored = sanitizeSavedMessages(JSON.parse(saved));
        setMessages(restored);
        setTurnCount(restored.filter((message) => message.role === "user").length);
      }
    } catch {
      // La conversación sigue disponible durante esta visita si el almacenamiento falla.
    } finally {
      setChatReady(true);
    }

    const clearChat = () => {
      setMessages([]);
      setTurnCount(0);
      try {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } catch {
        // El borrado del estado en memoria sigue funcionando.
      }
    };
    window.addEventListener("rumbo:clear-chat", clearChat);
    return () => window.removeEventListener("rumbo:clear-chat", clearChat);
  }, []);

  useEffect(() => {
    if (!chatReady) return;
    try {
      if (messages.length === 0) {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } else {
        window.localStorage.setItem(
          CHAT_STORAGE_KEY,
          JSON.stringify(sanitizeSavedMessages(messages))
        );
      }
    } catch {
      // Sin almacenamiento disponible, el chat permanece solo en memoria.
    }
  }, [chatReady, messages]);

  const greetingText = useMemo(
    () => getProactiveGreeting(viewMode, result),
    [viewMode, result]
  );

  // Efecto typewriter progresivo para el mensaje de apertura (relevancia y curiosidad)
  const [typedGreeting, setTypedGreeting] = useState("");
  const isTypingGreeting = isOpen && typedGreeting.length < greetingText.length;

  useEffect(() => {
    if (!isOpen) return;
    if (reduceMotion) {
      setTypedGreeting(greetingText);
      return;
    }
    setTypedGreeting("");
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 2;
      if (idx >= greetingText.length) {
        setTypedGreeting(greetingText);
        window.clearInterval(interval);
      } else {
        setTypedGreeting(greetingText.slice(0, idx));
      }
    }, 24);
    return () => window.clearInterval(interval);
  }, [greetingText, isOpen, reduceMotion]);

  const suggestedQuestions = useMemo(
    () => getSuggestedQuestions(viewMode, Boolean(result)),
    [viewMode, result]
  );

  function toggleVoiceInput() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      toast.info("Tu navegador no soporta dictado por voz. Escribe tu pregunta abajo.");
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = "es-PE";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput(transcript);
        }
      };
      recognition.onerror = () => {
        setListening(false);
      };
      recognition.onend = () => {
        setListening(false);
      };
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  async function sendQuestion(text: string) {
    const sanitized = sanitizePii(text.trim());
    const clean = sanitized.sanitizedText;
    if (!clean || loading || turnCount >= MAX_TURNS) return;
    if (sanitized.piiDetected) {
      toast.info("Quité datos personales evidentes antes de procesar tu consulta.");
    }

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setInput("");
    setLoading(true);
    setShowSuggestions(false);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    setMessages((prev) => [...prev.slice(-10), userMsg]);

    const recentHistory = messages
      .slice(-3)
      .map((m) => ({ role: m.role, text: sanitizePii(m.text).sanitizedText.slice(0, 300) }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          viewMode,
          guidanceContext,
          careerIds: result ? result.rutas.map((r) => r.carreraId) : [],
          ciudad: result?.resumenPerfil.ciudad ?? "Lima",
          presupuestoMensual: result?.resumenPerfil.presupuestoMensual ?? 800,
          turnCount: nextTurn,
          ejesEtiquetas: result?.resumenPerfil.ejesEtiquetas.slice(0, 4) ?? [],
          routeReasons: result
            ? result.rutas.map((r) => ({
                id: r.carreraId,
                reasons: r.trazabilidad.slice(0, 3),
              }))
            : [],
          history: recentHistory,
        }),
      });

      const data = await res.json();
      const replyText =
        typeof data.reply === "string"
          ? data.reply
          : data.error ?? "No pude procesar tu consulta. Intenta nuevamente.";

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now() + 1}`,
          role: "agent",
          text: replyText,
          motor: data.motor,
          trace: data.trace,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "agent",
          text: "Hubo un problema momentáneo de conexión. Puedes revisar tus rutas o el catálogo oficial en el panel principal.",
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

  const primaryCta =
    viewMode === "results" && result
      ? { label: "Abrir Modo Familia", action: onJumpToFamily }
      : viewMode === "focus"
        ? { label: "Explorar 40 carreras", action: () => onNavigate("catalog") }
        : { label: "Iniciar exploración (3 min)", action: () => onNavigate("focus") };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={reduceMotion ? false : { x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%", opacity: 0.6 }}
            transition={{ duration: 0.32, ease: [0.19, 1, 0.22, 1] }}
            aria-label="Agente Orientador IA Rumbo"
            className="no-print fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-[376px] flex-col border-l border-[#E2E8F0] bg-white shadow-2xl"
          >
            {/* Header limpio estilo panel agente de referencia */}
            <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 py-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-[#0F172A]">
                  <span>Rumbo</span>
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                </p>
                <p className="text-xs text-[#64748B]">
                  Agente IA · historial local en este dispositivo
                </p>
              </div>

              <div className="flex items-center gap-2">
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label="Borrar historial del chat"
                    title="Borrar historial"
                    onClick={() => window.dispatchEvent(new Event("rumbo:clear-chat"))}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Cerrar asistente Rumbo"
                  title="Cerrar"
                  onClick={() => onOpenChange(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Pill de voz centrada ("Hablar con Rumbo") */}
            <div className="flex justify-center px-5 pt-4 pb-2">
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-pressed={listening}
                className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                  listening
                    ? "border-[#16A34A] bg-[#F0FDF4] text-[#15803D] shadow-sm"
                    : "border-[#E2E8F0] bg-white text-[#0F172A] shadow-xs hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                    listening ? "bg-[#16A34A] text-white" : "bg-[#16A34A]/15 text-[#15803D]"
                  }`}
                >
                  {listening ? (
                    <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
                <span>{listening ? "Escuchando tu consulta..." : "Hablar con Rumbo"}</span>
              </button>
            </div>

            {/* Área de conversación limpia y espaciosa */}
            <div
              ref={scrollRef}
              aria-live="polite"
              className="flex-1 space-y-4 overflow-y-auto px-5 py-3 text-sm"
            >
              {/* Mensaje proactivo con efecto typewriter */}
              <div className="text-[13.5px] leading-relaxed text-[#334155]">
                <p>
                  {typedGreeting}
                  {isTypingGreeting && (
                    <span
                      className="ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-[#16A34A]"
                      aria-hidden="true"
                    />
                  )}
                </p>
              </div>

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-sm bg-[#0B1B3A] font-medium text-white"
                        : "rounded-bl-sm border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
                    }`}
                  >
                    {m.role === "agent" && m.motor && (
                      <span
                        className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          m.motor === "gemini" || m.motor === "openrouter"
                            ? "bg-[#EEF2F8] text-[#0B1B3A]"
                            : m.motor === "circuit_breaker"
                              ? "bg-[#FFF4EE] text-[#B83B0B]"
                              : "bg-white text-[#475569] ring-1 ring-[#E2E8F0]"
                        }`}
                      >
                        {m.motor === "gemini"
                          ? "Respuesta con IA · Gemini"
                          : m.motor === "openrouter"
                            ? "Respuesta con IA · OpenRouter"
                            : m.motor === "circuit_breaker"
                              ? "Apoyo humano"
                              : "Respaldo · Catálogo CSV"}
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
                <div className="flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-medium text-[#475569]">
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16A34A]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16A34A] [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#16A34A] [animation-delay:240ms]" />
                  </span>
                  <span>Consultando catálogo oficial con IA…</span>
                </div>
              )}
            </div>

            {/* Bloque inferior estilo referencia: Preguntas sugeridas + CTA contextual + Input */}
            <div className="space-y-3 border-t border-[#F1F5F9] bg-white px-5 pt-3 pb-4">
              <p className="text-[11px] leading-relaxed text-[#64748B]">
                El chat se guarda solo en este dispositivo. El código de recuperación conserva tus rutas, no la conversación.
              </p>
              {showSuggestions && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#94A3B8]">
                    <span>Pregúntame cosas como:</span>
                    <button
                      type="button"
                      aria-label="Ocultar sugerencias"
                      onClick={() => setShowSuggestions(false)}
                      className="cursor-pointer p-0.5 text-[#94A3B8] hover:text-[#475569]"
                    >
                      <X className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          void sendQuestion(q);
                          if (q.toLowerCase().includes("papás")) onJumpToFamily();
                        }}
                        className="block w-full cursor-pointer rounded-lg py-1 text-left text-xs leading-snug text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0B1B3A] disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!hidePrimaryCta && (
                <div>
                  <button
                    type="button"
                    onClick={primaryCta.action}
                    className="inline-flex cursor-pointer items-center rounded-full bg-[#0B1B3A] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#162C59]"
                  >
                    {primaryCta.label}
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(input);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 focus-within:border-[#0B1B3A]"
              >
                <label htmlFor="rumbo-agent-input" className="sr-only">
                  Pregúntale a Rumbo
                </label>
                <input
                  id="rumbo-agent-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading || turnCount >= MAX_TURNS}
                  placeholder={
                    turnCount >= MAX_TURNS
                      ? "Límite de consultas alcanzado"
                      : "Pregúntale a Rumbo..."
                  }
                  maxLength={240}
                  className="min-h-9 flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={listening ? "Detener dictado" : "Dictar por voz"}
                  className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    listening
                      ? "bg-[#F0FDF4] text-[#15803D]"
                      : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0B1B3A]"
                  }`}
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  aria-label="Enviar pregunta"
                  disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0B1B3A] text-white transition-colors hover:bg-[#162C59] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <p className="text-center text-[10px] leading-snug text-[#94A3B8]">
                Sin cuenta ni datos personales · CSV oficial Manantial · IA Gemini con respaldo OpenRouter.
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Estado cerrado: pill flotante limpia abajo a la derecha (estilo referencia) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            onClick={() => onOpenChange(true)}
            aria-label="Abrir Agente IA Rumbo"
            className="no-print fixed right-5 bottom-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0B1B3A] px-4 py-3 text-sm font-bold text-white shadow-xl transition-transform hover:scale-[1.03] hover:bg-[#162C59]"
          >
            <MessageCircle className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
            <span>Pregúntale a Rumbo</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
