"use client";

import React from "react";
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
}

export function ChatMessageList({
  scrollRef,
  typedGreeting,
  isTypingGreeting,
  messages,
  loading,
}: ChatMessageListProps) {
  return (
    <div
      ref={scrollRef}
      aria-live="polite"
      className="flex-1 space-y-3.5 overflow-y-auto px-5 py-3 text-sm"
    >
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

      {messages.map((m) => (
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
            <p>{m.text}</p>
            {m.role === "agent" && m.trace && (
              <Trace steps={m.trace.steps} sources={m.trace.sources} />
            )}
          </div>
        </div>
      ))}

      {loading && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-xs font-medium text-[#115E59]">
          <span className="inline-flex gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0F766E]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0F766E] [animation-delay:120ms]" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0F766E] [animation-delay:240ms]" />
          </span>
          <span>Revisando tu pregunta y las fuentes disponibles…</span>
        </div>
      )}
    </div>
  );
}
