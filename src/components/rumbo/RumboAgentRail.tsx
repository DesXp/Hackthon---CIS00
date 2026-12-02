"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, ArrowUp, Loader2, MessageCircle, Mic, MicOff, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import type { AudienceMode } from "@/components/LandingHero";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import { sanitizePii } from "@/lib/security";
import { buildStudentMemorySummary, interestIdToLabel } from "@/lib/student-memory";
import { useGuidanceContext } from "@/hooks/useGuidanceContext";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import { useChatCareerAsk } from "@/hooks/useChatCareerAsk";
import { useSpeechDictation } from "@/hooks/useSpeechDictation";
import { ChatStarterPrompts, getProactiveGreeting, getSuggestedQuestions } from "@/components/rumbo/ChatStarterPrompts";
import { ChatMemoryStrip } from "@/components/rumbo/ChatMemoryStrip";
import { ChatQuickRouteCard } from "@/components/rumbo/ChatQuickRouteCard";
import { ChatPrivacyDialog } from "@/components/rumbo/ChatPrivacyDialog";
import { ChatMessageList, type ChatMessage } from "@/components/rumbo/ChatMessageList";

interface RumboAgentRailProps {
  viewMode: ViewMode;
  audience?: AudienceMode;
  result: OrientarResponse | null;
  isOpen: boolean;
  hidePrimaryCta?: boolean;
  catalogCareers?: { id: string; nombre: string }[];
  onOpenChange: (open: boolean) => void;
  onNavigate: (mode: ViewMode) => void;
  onOpenCatalogCareer?: (careerId: string) => void;
  onJumpToFamily: () => void;
  onGenerateRoutes?: (payload: OrientarInput) => void;
}

const MAX_TURNS = 15;
const CHAT_STORAGE_KEY = "rumbo_chat_local_v1";

function sanitizeSavedMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  const validMotors = ["gemini", "openrouter", "determinista_csv", "circuit_breaker"];
  return value
    .slice(-20)
    .filter((i): i is ChatMessage => Boolean(i && typeof i === "object" && typeof (i as ChatMessage).id === "string" && ((i as ChatMessage).role === "user" || (i as ChatMessage).role === "agent") && typeof (i as ChatMessage).text === "string"))
    .map((i) => ({
      id: i.id.slice(0, 80),
      role: i.role,
      text: sanitizePii(i.text).sanitizedText,
      motor: validMotors.includes(i.motor ?? "") ? i.motor : undefined,
    }));
}

export function RumboAgentRail({
  viewMode,
  audience = "estudiante",
  result,
  isOpen,
  hidePrimaryCta = false,
  catalogCareers = [],
  onOpenChange,
  onNavigate,
  onOpenCatalogCareer,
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
  const [chatError, setChatError] = useState<string | null>(null);
  const [turnCount, setTurnCount] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const { listening, toggleVoiceInput } = useSpeechDictation(setInput);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestLiveAgentId, setLatestLiveAgentId] = useState<string | null>(null);
  const [chatReady, setChatReady] = useState(false);
  const guidanceSnapshot = useGuidanceContext();
  const { memory: studentMemory, patchMemory, ingestChatText, recordExploredCareer, removeChip, clearMemory } = useStudentMemory();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const restored = sanitizeSavedMessages(JSON.parse(saved));
        setMessages(restored);
        setTurnCount(restored.filter((message) => message.role === "user").length);
        if (restored.length > 0) setShowSuggestions(false);
      }
    } catch {
      // La conversación sigue disponible durante esta visita si el almacenamiento falla.
    } finally {
      setChatReady(true);
    }

    const clearChat = () => {
      setMessages([]);
      setTurnCount(0);
      setShowSuggestions(true);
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
    () => getProactiveGreeting(viewMode, result, guidanceSnapshot, audience),
    [viewMode, result, guidanceSnapshot, audience]
  );

  const suggestedQuestions = useMemo(
    () => getSuggestedQuestions(viewMode, Boolean(result), guidanceSnapshot, audience),
    [viewMode, result, guidanceSnapshot, audience]
  );

  async function sendQuestion(text: string, focusCareerId?: string) {
    const sanitized = sanitizePii(text.trim());
    const clean = sanitized.sanitizedText;
    if (!clean || loading || turnCount >= MAX_TURNS) return;
    if (sanitized.piiDetected) {
      toast.info("Quité datos personales evidentes antes de procesar tu consulta.");
    }

    const nextTurn = turnCount + 1;
    setTurnCount(nextTurn);
    setInput("");
    setChatError(null);
    setLatestLiveAgentId(null);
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
      const exploredIds = Array.from(
        new Set([
          ...(focusCareerId ? [focusCareerId] : []),
          ...updatedMemory.carrerasExploradas.map((c) => c.id),
        ])
      ).slice(0, 6);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          viewMode,
          audience,
          guidanceContext: guidanceSnapshot?.summary ?? "",
          studentMemorySummary: buildStudentMemorySummary(updatedMemory),
          exploredCareerIds: exploredIds,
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
      if (!res.ok) {
        const apiErr =
          typeof data.error === "string"
            ? data.error
            : "No pude procesar tu consulta. Intenta nuevamente.";
        setChatError(apiErr);
        toast.error(apiErr);
        return;
      }

      const replyText =
        typeof data.reply === "string"
          ? data.reply
          : "No pude procesar tu consulta. Intenta nuevamente.";

      const elapsed = Date.now() - startedAt;
      if (!reduceMotion && elapsed < 750) {
        await new Promise((resolve) => window.setTimeout(resolve, 750 - elapsed));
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
      const connErr =
        "Hubo un problema momentáneo de conexión. Verifica tu red e inténtalo otra vez.";
      setChatError(connErr);
      toast.error(connErr);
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

  useChatCareerAsk((prompt, detail) => {
    if (detail.careerId && detail.careerArea) {
      recordExploredCareer({ id: detail.careerId, nombre: detail.careerName, area: detail.careerArea });
    }
    onOpenChange(true);
    void sendQuestion(prompt, detail.careerId);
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
          <>
            {/* Fondo atenuado en móvil, tablet y portátil compacto (< 1280px): nunca aplasta el contenido */}
            <motion.div
              key="rumbo-chat-scrim"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              onClick={() => onOpenChange(false)}
              className="no-print fixed inset-0 z-40 bg-[#0B1B3A]/45 backdrop-blur-[2px] xl:hidden"
            />
            <motion.aside
              key="rumbo-chat-drawer"
              initial={reduceMotion ? false : { opacity: 0.65, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.22, ease: [0.19, 1, 0.22, 1] }}
              aria-label="Agente Orientador IA Rumbo"
              className="no-print fixed inset-x-0 bottom-0 z-50 flex h-[84dvh] max-h-[700px] w-full flex-col overflow-hidden rounded-t-[24px] border-t-2 border-[#0F766E]/30 bg-[#F2F9F7] shadow-2xl md:inset-x-auto md:top-0 md:right-0 md:bottom-0 md:h-auto md:max-h-none md:max-w-[380px] md:rounded-none md:border-t-0 md:border-l-2 xl:max-w-[360px]"
            >
              {/* Indicador visual de bottom-sheet solo en smartphones (< 768px) */}
              <div className="flex justify-center bg-[#0F5E59] pt-2 pb-0.5 md:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-white/35" />
              </div>

              {/* Cabecera diferenciada Verde Petróleo */}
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

            {/* Pill de voz centrada solo antes de conversar o mientras dicta (libera altura al leer) */}
            {(messages.length === 0 || listening) && (
              <div className="flex justify-center px-4 pt-2.5 pb-1 lg:px-5 lg:pt-3">
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  aria-pressed={listening}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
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
            )}

            {/* Área de conversación limpia y diferenciada */}
            <ChatMessageList
              scrollRef={scrollRef}
              greetingText={greetingText}
              messages={messages}
              loading={loading}
              latestLiveAgentId={latestLiveAgentId}
              catalogCareers={catalogCareers}
              showCatalogLink={viewMode !== "catalog"}
              onOpenCatalogCareer={onOpenCatalogCareer}
              onOpenCatalog={() => onNavigate("catalog")}
            />

            {/* Bloque inferior con identidad Teal diferenciada del lienzo principal */}
            <div className="space-y-2.5 border-t border-[#CBEAE4] bg-[#E8F6F3] px-4 pt-2.5 pb-3 lg:space-y-3 lg:px-5 lg:pt-3 lg:pb-4">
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
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={primaryCta.action}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#0F766E]/45 bg-[#D4F0EA] px-3 py-1 text-xs font-bold text-[#0F5E59] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
                  >
                    <span>{primaryCta.label}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  {!showSuggestions && (
                    <button
                      type="button"
                      onClick={() => setShowSuggestions(true)}
                      className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#0F5E59] hover:bg-[#CCFBF1]/70"
                    >
                      Ver ideas
                    </button>
                  )}
                </div>
              )}

              {chatError && (
                <div
                  role="alert"
                  className="flex items-start justify-between gap-2 rounded-xl border border-[#F25C1F]/35 bg-[#FFF4EE] px-3 py-2 text-xs font-semibold text-[#B83B0B]"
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
                className="flex items-center gap-1.5 rounded-xl border border-[#99E2D8] bg-white px-3 py-1.5 shadow-xs focus-within:border-[#0F766E] focus-within:ring-2 focus-within:ring-[#0F766E]/20"
              >
                <label htmlFor="rumbo-agent-input" className="sr-only">
                  Pregúntale a Rumbo
                </label>
                <input
                  id="rumbo-agent-input"
                  type="text"
                  autoComplete="off"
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
                  disabled={loading}
                  aria-label={listening ? "Detener dictado" : "Dictar por voz"}
                  className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:opacity-40 ${
                    listening
                      ? "bg-[#CCFBF1] text-[#0F5E59]"
                      : "text-[#0F766E] hover:bg-[#E6F5F2] hover:text-[#115E59]"
                  }`}
                >
                  <Mic className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  aria-label={loading ? "Enviando pregunta" : "Enviar pregunta"}
                  aria-busy={loading}
                  disabled={!input.trim() || loading || turnCount >= MAX_TURNS}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0F766E] text-white transition-colors hover:bg-[#115E59] disabled:bg-[#E2E8F0] disabled:text-[#475569]"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  )}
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
          </>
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
            className="no-print fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border border-[#0D4F4B] bg-[#0F766E] px-3.5 py-2.5 text-xs font-bold text-white shadow-xl ring-2 ring-white/80 transition-transform hover:scale-[1.03] hover:bg-[#115E59] sm:right-5 sm:bottom-5 sm:gap-2.5 sm:px-4 sm:py-3 sm:text-sm"
          >
            <MessageCircle className="h-4 w-4 text-[#99F6E4]" aria-hidden="true" />
            <span>Pregúntale a Rumbo</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
