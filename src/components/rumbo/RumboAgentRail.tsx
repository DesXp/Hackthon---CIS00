"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp, MessageCircle, Mic, MicOff, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { sanitizePii } from "@/lib/security";
import { buildStudentMemorySummary, interestIdToLabel } from "@/lib/student-memory";
import { useGuidanceContext } from "@/hooks/useGuidanceContext";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useChatCareerAsk } from "@/hooks/useChatCareerAsk";
import { ChatStarterPrompts, getProactiveGreeting, getSuggestedQuestions } from "@/components/rumbo/ChatStarterPrompts";
import { ChatMemoryStrip } from "@/components/rumbo/ChatMemoryStrip";
import { ChatQuickRouteCard } from "@/components/rumbo/ChatQuickRouteCard";
import { ChatPrivacyDialog } from "@/components/rumbo/ChatPrivacyDialog";
import { ChatMessageList, type ChatMessage } from "@/components/rumbo/ChatMessageList";

interface RumboAgentRailProps {
  viewMode: ViewMode;
  result: OrientarResponse | null;
  isOpen: boolean;
  hidePrimaryCta?: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (mode: ViewMode) => void;
  onJumpToFamily: () => void;
  onGenerateRoutes?: (payload: OrientarInput) => void;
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
        typeof item === "object" &&
        item !== null &&
        typeof (item as ChatMessage).id === "string" &&
        ((item as ChatMessage).role === "user" || (item as ChatMessage).role === "agent") &&
        typeof (item as ChatMessage).text === "string"
    )
    .map((item) => {
      const motor = ["gemini", "openrouter", "determinista_csv", "circuit_breaker"].includes(
        item.motor ?? ""
      )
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

export function RumboAgentRail({
  viewMode,
  result,
  isOpen,
  hidePrimaryCta = false,
  onOpenChange,
  onNavigate,
  onJumpToFamily,
  onGenerateRoutes,
}: RumboAgentRailProps) {
  const reduceMotion = useReducedMotion();
  const [pillVisible, setPillVisible] = useState(false);

  useEffect(() => {
    if (reduceMotion) {
      setPillVisible(true);
      return;
    }
    const timer = window.setTimeout(() => setPillVisible(true), 1600);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnCount, setTurnCount] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestLiveAgentId, setLatestLiveAgentId] = useState<string | null>(null);
  const [chatReady, setChatReady] = useState(false);
  const guidanceSnapshot = useGuidanceContext();
  const {
    memory: studentMemory,
    patchMemory,
    ingestChatText,
    removeChip,
    clearMemory,
  } = useStudentMemory();
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const lastAnimatedModeRef = useRef<string>("");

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
      clearMemory();
      try {
        window.localStorage.removeItem(CHAT_STORAGE_KEY);
      } catch {
        // El borrado del estado en memoria sigue funcionando.
      }
    };
    window.addEventListener("rumbo:clear-chat", clearChat);
    return () => window.removeEventListener("rumbo:clear-chat", clearChat);
  }, [clearMemory]);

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
    () => getProactiveGreeting(viewMode, result, guidanceSnapshot),
    [viewMode, result, guidanceSnapshot]
  );

  // Typewriter suave solo al abrir o cambiar de vista; dentro de los pasos actualiza al instante
  const [typedGreeting, setTypedGreeting] = useState("");
  const isTypingGreeting = isOpen && typedGreeting.length < greetingText.length;

  useEffect(() => {
    if (!isOpen) {
      lastAnimatedModeRef.current = "";
      return;
    }
    const modeSignature = `${viewMode}:${result ? "with-result" : "no-result"}`;
    if (reduceMotion || lastAnimatedModeRef.current === modeSignature) {
      setTypedGreeting(greetingText);
      lastAnimatedModeRef.current = modeSignature;
      return;
    }
    lastAnimatedModeRef.current = modeSignature;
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
    }, 22);
    return () => window.clearInterval(interval);
  }, [greetingText, isOpen, reduceMotion, viewMode, result]);

  const suggestedQuestions = useMemo(
    () => getSuggestedQuestions(viewMode, Boolean(result), guidanceSnapshot),
    [viewMode, result, guidanceSnapshot]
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
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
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

    const updatedMemory = ingestChatText(clean);
    const confirmedCiudad =
      updatedMemory.ciudad ??
      guidanceSnapshot?.ciudad ??
      result?.resumenPerfil.ciudad;
    const confirmedPresupuesto =
      updatedMemory.presupuestoMensual ??
      guidanceSnapshot?.presupuestoMensual ??
      result?.resumenPerfil.presupuestoMensual;
    const confirmedEjes =
      result?.resumenPerfil.ejesEtiquetas.slice(0, 4) ??
      Array.from(
        new Set([
          ...(guidanceSnapshot?.energyPoles ?? []),
          ...updatedMemory.interesesIds.map(interestIdToLabel),
        ])
      ).slice(0, 4);

    const startedAt = Date.now();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          viewMode,
          guidanceContext: guidanceSnapshot?.summary ?? "",
          studentMemorySummary: buildStudentMemorySummary(updatedMemory),
          exploredCareerIds: updatedMemory.carrerasExploradas.map((c) => c.id),
          careerIds: result ? result.rutas.map((r) => r.carreraId) : [],
          ...(confirmedCiudad ? { ciudad: confirmedCiudad } : {}),
          ...(confirmedPresupuesto !== undefined
            ? { presupuestoMensual: confirmedPresupuesto }
            : {}),
          turnCount: nextTurn,
          ejesEtiquetas: confirmedEjes,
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

      const elapsed = Date.now() - startedAt;
      if (!reduceMotion && elapsed < 380) {
        await new Promise((resolve) => window.setTimeout(resolve, 380 - elapsed));
      }

      const agentId = `a-${Date.now() + 1}`;
      setLatestLiveAgentId(agentId);
      setMessages((prev) => [
        ...prev,
        {
          id: agentId,
          role: "agent",
          text: replyText,
          motor: data.motor,
          trace: data.trace,
        },
      ]);
    } catch {
      const errId = `err-${Date.now()}`;
      setLatestLiveAgentId(errId);
      setMessages((prev) => [
        ...prev,
        {
          id: errId,
          role: "agent",
          text: "Hubo un problema momentáneo de conexión. Puedes revisar tus rutas o el catálogo oficial en el panel principal.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useChatCareerAsk((prompt) => {
    onOpenChange(true);
    void sendQuestion(prompt);
  });

  const primaryCta =
    viewMode === "results" && result
      ? { label: "Abrir Modo Familia", action: onJumpToFamily }
      : viewMode === "focus"
        ? { label: "Explorar 40 carreras", action: () => onNavigate("catalog") }
        : { label: "Iniciar exploración (4–5 min)", action: () => onNavigate("focus") };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={reduceMotion ? false : { x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%", opacity: 0.6 }}
            transition={{ duration: 0.28, ease: [0.19, 1, 0.22, 1] }}
            aria-label="Agente Orientador IA Rumbo"
            className="no-print fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-[356px] flex-col border-l-2 border-[#0F766E]/25 bg-[#F2F9F7] shadow-2xl xl:max-w-[368px]"
          >
            {/* Cabecera diferenciada Verde Petróleo: separa al instante el chat IA del lienzo principal */}
            <div className="flex items-center justify-between border-b border-[#0D4F4B] bg-[#0F5E59] px-5 py-3.5 text-white">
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
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label="Borrar historial del chat"
                    title="Borrar historial"
                    onClick={() => window.dispatchEvent(new Event("rumbo:clear-chat"))}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Cerrar asistente Rumbo"
                  title="Cerrar"
                  onClick={() => onOpenChange(false)}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Indicador vivo de seguimiento durante la orientación */}
            {viewMode === "focus" && guidanceSnapshot && (
              <div className="border-b border-[#B7E4DC] bg-[#E3F5F1] px-5 py-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#115E59]">
                  <span>
                    Siguiendo: {guidanceSnapshot.step}/6 · {guidanceSnapshot.stepTitle}
                  </span>
                  {guidanceSnapshot.triaje === "bloqueo" && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-[#15803D]">
                      Modo Calma
                    </span>
                  )}
                </div>
                {guidanceSnapshot.energyPoles.length > 0 && (
                  <p className="mt-0.5 truncate text-xs text-[#134E4A]">
                    Te energiza: {guidanceSnapshot.energyPoles.join(" · ")}
                  </p>
                )}
              </div>
            )}

            {/* Historial confirmado en vivo (solo muestra lo que el estudiante compartió) */}
            <ChatMemoryStrip memory={studentMemory} onRemoveChip={removeChip} />

            {/* Pill de voz centrada ("Hablar con Rumbo") */}
            <div className="flex justify-center px-5 pt-3.5 pb-1.5">
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-pressed={listening}
                className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-bold transition-all ${
                  listening
                    ? "border-[#0F766E] bg-[#CCFBF1] text-[#0F5E59] shadow-sm"
                    : "border-[#99E2D8] bg-white text-[#115E59] shadow-xs hover:border-[#0F766E] hover:bg-[#E6F5F2]"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${
                    listening ? "bg-[#0F766E] text-white" : "bg-[#E6F5F2] text-[#0F766E]"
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

            {/* Área de conversación limpia y diferenciada */}
            <ChatMessageList
              scrollRef={scrollRef}
              typedGreeting={typedGreeting}
              isTypingGreeting={isTypingGreeting}
              messages={messages}
              loading={loading}
              latestLiveAgentId={latestLiveAgentId}
            />

            {/* Bloque inferior con identidad Teal diferenciada del lienzo principal */}
            <div className="space-y-3 border-t border-[#CBEAE4] bg-[#E8F6F3] px-5 pt-3 pb-4">
              {showSuggestions && (
                <ChatStarterPrompts
                  questions={suggestedQuestions}
                  onDismiss={() => setShowSuggestions(false)}
                  onSelect={(question) => {
                    void sendQuestion(question);
                    if (
                      viewMode === "results" &&
                      (question.toLowerCase().includes("papás") ||
                        question.toLowerCase().includes("familia"))
                    ) {
                      onJumpToFamily();
                    }
                  }}
                />
              )}

              {onGenerateRoutes && (
                <ChatQuickRouteCard
                  userMessages={messages
                    .filter((m) => m.role === "user")
                    .map((m) => m.text)}
                  memory={studentMemory}
                  disabled={loading}
                  onUpdateContext={(patch) => patchMemory(patch)}
                  onGenerateRoutes={(payload) => {
                    onGenerateRoutes(payload);
                    if (typeof window !== "undefined" && window.innerWidth < 1024) {
                      onOpenChange(false);
                    }
                  }}
                />
              )}

              {!hidePrimaryCta && (
                <div>
                  <button
                    type="button"
                    onClick={primaryCta.action}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F766E]/45 bg-[#D4F0EA] px-3.5 py-1.5 text-xs font-bold text-[#0F5E59] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                  >
                    <span>{primaryCta.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(input);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-[#99E2D8] bg-white px-3 py-1.5 shadow-xs focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-[#0F766E]/20"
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
                  className="min-h-9 flex-1 bg-transparent text-sm text-[#0F172A] placeholder:text-[#475569] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-label={listening ? "Detener dictado" : "Dictar por voz"}
                  className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
                    listening
                      ? "bg-[#CCFBF1] text-[#0F5E59]"
                      : "text-[#0F766E] hover:bg-[#E6F5F2] hover:text-[#115E59]"
                  }`}
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  aria-label="Enviar pregunta"
                  disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0F766E] text-white transition-colors hover:bg-[#115E59] disabled:bg-[#E2E8F0] disabled:text-[#475569]"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <p className="text-center text-xs leading-snug text-[#475569]">
                Sin cuenta ni datos personales ·{" "}
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="cursor-pointer font-semibold text-[#0F5E59] underline decoration-[#99E2D8] underline-offset-2 transition-colors hover:text-[#115E59] hover:decoration-[#0F766E]"
                >
                  Privacidad y uso del chat
                </button>
              </p>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <ChatPrivacyDialog
        open={privacyOpen}
        onOpenChange={setPrivacyOpen}
        hasMessages={messages.length > 0}
        onClearHistory={() => window.dispatchEvent(new Event("rumbo:clear-chat"))}
      />

      {/* Estado cerrado: pill flotante verde petróleo diferenciada del resto de botones */}
      <AnimatePresence>
        {!isOpen && pillVisible && (
          <motion.button
            type="button"
            initial={reduceMotion ? false : { opacity: 0, x: 48, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 36, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.19, 1, 0.22, 1] }}
            onClick={() => onOpenChange(true)}
            aria-label="Abrir Agente IA Rumbo"
            className="no-print fixed right-5 bottom-5 z-40 flex cursor-pointer items-center gap-2.5 rounded-full border border-[#0D4F4B] bg-[#0F766E] px-4 py-3 text-sm font-bold text-white shadow-xl ring-2 ring-white/80 transition-transform hover:scale-[1.03] hover:bg-[#115E59]"
          >
            <MessageCircle className="h-4 w-4 text-[#99F6E4]" aria-hidden="true" />
            <span>Pregúntale a Rumbo</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
