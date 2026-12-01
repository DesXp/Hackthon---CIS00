"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { Trace, type TraceStep } from "@/components/ui/trace";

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
  typedGreeting: string;
  isTypingGreeting: boolean;
  messages: ChatMessage[];
  loading: boolean;
  latestLiveAgentId?: string | null;
}

export function ChatMessageList({
  scrollRef,
  typedGreeting,
  isTypingGreeting,
  messages,
  loading,
  latestLiveAgentId = null,
}: ChatMessageListProps) {
  const reduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);
  const [streamState, setStreamState] = useState<{
    id: string | null;
    text: string;
    done: boolean;
  }>({ id: null, text: "", done: true });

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

  // Revelado progresivo natural palabra por palabra solo para la última respuesta en vivo
  useEffect(() => {
    if (!latestLiveAgentId) return;
    const target = messages.find(
      (m) => m.id === latestLiveAgentId && m.role === "agent"
    );
    if (!target) return;

    if (reduceMotion) {
      setStreamState({ id: target.id, text: target.text, done: true });
      return;
    }

    const chunks = target.text.match(/\S+\s*/g) ?? [target.text];
    if (chunks.length <= 2) {
      setStreamState({ id: target.id, text: target.text, done: true });
      return;
    }

    let index = 0;
    setStreamState({ id: target.id, text: "", done: false });

    const interval = window.setInterval(() => {
      index += 2;
      if (index >= chunks.length) {
        setStreamState({ id: target.id, text: target.text, done: true });
        window.clearInterval(interval);
      } else {
        setStreamState({
          id: target.id,
          text: chunks.slice(0, index).join(""),
          done: false,
        });
      }
    }, 30);

    return () => window.clearInterval(interval);
  }, [latestLiveAgentId, messages, reduceMotion]);

  // Al enviar un mensaje nuevo o empezar a escribir, volvemos a fijar el scroll abajo al instante
  useLayoutEffect(() => {
    stickToBottomRef.current = true;
    setShowJumpDown(false);
    scrollToBottom(false);
  }, [messages.length, loading, scrollToBottom]);

  // Mantiene el scroll pegado abajo sin retrasos mientras crece el texto (typing o resize)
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

  useLayoutEffect(() => {
    if (stickToBottomRef.current) {
      scrollToBottom(false);
    }
  }, [streamState.text, typedGreeting, scrollToBottom]);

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
          {/* Burbuja guía reactiva a la sección y paso actual */}
          <div className="rounded-2xl rounded-tl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#1E293B] shadow-[0_1px_2px_rgba(15,118,110,0.06)]">
            <p>
              {typedGreeting}
              {isTypingGreeting && (
                <span
                  className="ml-0.5 inline-block h-3.5 w-1.5 align-middle bg-[#0F766E]"
                  aria-hidden="true"
                />
              )}
            </p>
          </div>

          {messages.map((m) => {
            const isStreamingThis =
              m.role === "agent" &&
              m.id === latestLiveAgentId &&
              streamState.id === m.id &&
              !streamState.done;
            const visibleText =
              m.role === "agent" &&
              m.id === latestLiveAgentId &&
              streamState.id === m.id
                ? streamState.text
                : m.text;

            return (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[92%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-sm bg-[#115E59] font-medium text-white"
                      : "rounded-bl-sm border border-[#B7E4DC] bg-white text-[#0F172A] shadow-[0_1px_2px_rgba(15,118,110,0.05)]"
                  }`}
                >
                  {m.role === "agent" && m.motor && (
                    <span
                      className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${
                        m.motor === "gemini" || m.motor === "openrouter"
                          ? "bg-[#E6F5F2] text-[#115E59]"
                          : m.motor === "circuit_breaker"
                            ? "bg-[#FFF4EE] text-[#B83B0B]"
                            : "bg-[#F8FAFC] text-[#475569] ring-1 ring-[#CBD5E1]"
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
                  <p>
                    {visibleText}
                    {isStreamingThis && (
                      <span
                        className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse align-middle bg-[#0F766E]"
                        aria-hidden="true"
                      />
                    )}
                  </p>
                  {m.role === "agent" && m.trace && !isStreamingThis && (
                    <Trace steps={m.trace.steps} sources={m.trace.sources} />
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#115E59] shadow-[0_1px_2px_rgba(15,118,110,0.05)]">
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0F766E] [animation-delay:240ms]" />
              </span>
              <span>Rumbo está escribiendo…</span>
            </div>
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
