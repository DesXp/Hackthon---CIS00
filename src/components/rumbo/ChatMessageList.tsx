"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { TraceDetails, type TraceStep } from "@/components/ui/trace";

export interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  motor?: "gemini" | "openrouter" | "determinista_csv" | "circuit_breaker";
  trace?: {
    steps: TraceStep[];
    sources: string[];
  };
}

interface ChatMessageListProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  greetingText: string;
  messages: ChatMessage[];
  loading: boolean;
  latestLiveAgentId?: string | null;
}

function getMotorBadgeLabel(motor: NonNullable<ChatMessage["motor"]>): string {
  switch (motor) {
    case "gemini":
      return "Respuesta IA · Gemini";
    case "openrouter":
      return "Respuesta IA · OpenRouter";
    case "circuit_breaker":
      return "Apoyo humano";
    default:
      return "Catálogo oficial";
  }
}

function getMotorBadgeClass(motor: NonNullable<ChatMessage["motor"]>): string {
  if (motor === "gemini" || motor === "openrouter") {
    return "bg-[#E6F5F2] text-[#115E59]";
  }
  if (motor === "circuit_breaker") {
    return "bg-[#FFF4EE] text-[#B83B0B]";
  }
  return "bg-[#F8FAFC] text-[#475569] ring-1 ring-[#CBD5E1]";
}

function AgentMessageBubble({ message }: { message: ChatMessage }) {
  const [traceOpen, setTraceOpen] = useState(false);
  const hasTrace = Boolean(
    message.trace &&
      (message.trace.steps.length > 0 || message.trace.sources.length > 0)
  );
  const sourcesCount = message.trace?.sources.length ?? 0;

  return (
    <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-bl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#0F172A] shadow-[0_1px_2px_rgba(15,118,110,0.05)]">
      {(message.motor || hasTrace) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {message.motor ? (
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-bold tracking-wide ${getMotorBadgeClass(
                message.motor
              )}`}
            >
              {getMotorBadgeLabel(message.motor)}
            </span>
          ) : (
            <span />
          )}

          {hasTrace && (
            <button
              type="button"
              onClick={() => setTraceOpen((prev) => !prev)}
              aria-expanded={traceOpen}
              aria-label={`Ver fuentes y verificación (${sourcesCount})`}
              title={`Ver fuentes y verificación (${sourcesCount})`}
              className={`ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E] ${
                traceOpen
                  ? "border-[#16A34A] bg-[#DCFCE7] text-[#15803D]"
                  : "border-[#CBD5E1] bg-[#F8FAFC] text-[#475569] hover:border-[#16A34A]/60 hover:bg-[#F0FDF4] hover:text-[#15803D]"
              }`}
            >
              <ShieldCheck
                className="h-3.5 w-3.5 text-[#16A34A]"
                aria-hidden="true"
              />
              {sourcesCount > 0 && (
                <span className="tabular-nums">{sourcesCount}</span>
              )}
            </button>
          )}
        </div>
      )}

      {traceOpen && message.trace && (
        <div className="mb-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs">
          <p className="mb-1.5 text-xs font-extrabold text-[#0B1B3A]">
            Fuentes y verificación
          </p>
          <TraceDetails
            steps={message.trace.steps}
            sources={message.trace.sources}
          />
        </div>
      )}

      <p>{message.text}</p>
    </div>
  );
}

export function ChatMessageList({
  scrollRef,
  greetingText,
  messages,
  loading,
  latestLiveAgentId = null,
}: ChatMessageListProps) {
  const reduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);

  const scrollToBottom = useCallback(
    (smooth = false) => {
      const el = scrollRef.current;
      if (!el) return;
      if (smooth) {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      } else {
        el.scrollTop = el.scrollHeight;
      }
    },
    [scrollRef]
  );

  // Al enviar o recibir un mensaje nuevo, mantiene el scroll abajo suavemente
  useLayoutEffect(() => {
    stickToBottomRef.current = true;
    setShowJumpDown(false);
    scrollToBottom(false);
  }, [messages.length, loading, scrollToBottom]);

  // Acompaña cambios de altura (ej. abrir fuentes y verificación) sin saltos bruscos
  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) {
        scrollToBottom(false);
      }
    });
    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [scrollToBottom]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= 48;
    stickToBottomRef.current = nearBottom;
    setShowJumpDown(!nearBottom);
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        aria-live="polite"
        className="flex-1 overflow-y-auto px-5 py-3 text-sm"
      >
        <div ref={contentRef} className="space-y-3.5 pb-1">
          {/* Burbuja guía reactiva con entrada suave (sin efecto de letras rápido) */}
          <motion.div
            key={greetingText}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.19, 1, 0.22, 1] }}
            className="rounded-2xl rounded-tl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#1E293B] shadow-[0_1px_2px_rgba(15,118,110,0.06)]"
          >
            <p>{greetingText}</p>
          </motion.div>

          {messages.map((m) => {
            const animateEntrance =
              !reduceMotion && m.role === "agent" && m.id === latestLiveAgentId;

            return (
              <motion.div
                key={m.id}
                initial={
                  animateEntrance
                    ? { opacity: 0, y: 10, scale: 0.985 }
                    : false
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.26, ease: [0.19, 1, 0.22, 1] }}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                {m.role === "user" ? (
                  <div className="max-w-[92%] whitespace-pre-line rounded-2xl rounded-br-sm bg-[#115E59] px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-white">
                    <p>{m.text}</p>
                  </div>
                ) : (
                  <AgentMessageBubble message={m} />
                )}
              </motion.div>
            );
          })}

          {loading && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
              className="inline-flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#115E59] shadow-[0_1px_2px_rgba(15,118,110,0.05)]"
            >
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:140ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:280ms]" />
              </span>
              <span>Rumbo está escribiendo…</span>
            </motion.div>
          )}
        </div>
      </div>

      {showJumpDown && (
        <button
          type="button"
          onClick={() => {
            stickToBottomRef.current = true;
            setShowJumpDown(false);
            scrollToBottom(true);
          }}
          className="absolute right-4 bottom-2.5 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#0F766E]/35 bg-[#0F5E59] px-3 py-1 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.03]"
        >
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ir al final</span>
        </button>
      )}
    </div>
  );
}
