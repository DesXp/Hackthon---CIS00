"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, ShieldCheck } from "lucide-react";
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

export interface CatalogCareerRef {
  id: string;
  nombre: string;
  tipo?: "Carrera universitaria" | "Programa técnico";
  duracionAnios?: number;
  pensionMinSolesRef?: number;
  pensionMaxSolesRef?: number;
}

interface ChatMessageListProps {
  scrollRef: React.RefObject<HTMLDivElement | null>;
  greetingText: string;
  messages: ChatMessage[];
  loading: boolean;
  latestLiveAgentId?: string | null;
  catalogCareers?: CatalogCareerRef[];
  showCatalogLink?: boolean;
  onOpenCatalogCareer?: (careerId: string) => void;
  onOpenCatalog?: () => void;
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

function renderInlineFormatted(
  text: string,
  careerRegex: RegExp | null,
  careerLookup: Map<string, CatalogCareerRef>,
  onOpenCatalogCareer?: (careerId: string) => void
): { nodes: React.ReactNode[]; matchedAnyCareer: boolean } {
  let matchedAnyCareer = false;
  const boldParts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  const nodes: React.ReactNode[] = [];

  boldParts.forEach((part, bIdx) => {
    const isBold = part.startsWith("**") && part.endsWith("**") && part.length > 4;
    const isItalic = !isBold && part.startsWith("*") && part.endsWith("*") && part.length > 2;
    const clean = isBold ? part.slice(2, -2) : isItalic ? part.slice(1, -1) : part;

    if (!careerRegex || !onOpenCatalogCareer) {
      nodes.push(
        isBold ? (
          <strong key={`b-${bIdx}`} className="font-bold text-[#0B1B3A]">
            {clean}
          </strong>
        ) : (
          <React.Fragment key={`t-${bIdx}`}>{clean}</React.Fragment>
        )
      );
      return;
    }

    const segments = clean.split(careerRegex);
    segments.forEach((seg, sIdx) => {
      const hit = careerLookup.get(seg.toLowerCase());
      if (hit) {
        matchedAnyCareer = true;
        nodes.push(
          <button
            key={`c-${bIdx}-${sIdx}`}
            type="button"
            onClick={() => onOpenCatalogCareer(hit.id)}
            title={`Ver ${hit.nombre} en el catálogo`}
            className="inline cursor-pointer font-bold text-[#0F5E59] underline decoration-[#0F766E]/45 underline-offset-2 transition-colors hover:text-[#0F766E] hover:decoration-[#0F766E]"
          >
            {seg}
          </button>
        );
      } else if (seg) {
        nodes.push(
          isBold ? (
            <strong key={`b-${bIdx}-${sIdx}`} className="font-bold text-[#0B1B3A]">
              {seg}
            </strong>
          ) : (
            <React.Fragment key={`t-${bIdx}-${sIdx}`}>{seg}</React.Fragment>
          )
        );
      }
    });
  });

  return { nodes, matchedAnyCareer };
}

function renderCompactCareerDetails(
  text: string,
  careerRegex: RegExp | null,
  careerLookup: Map<string, CatalogCareerRef>,
  onOpenCatalogCareer?: (careerId: string) => void
): React.ReactNode | null {
  if (!careerRegex || !onOpenCatalogCareer) return null;
  const match = text.match(careerRegex);
  const career = match ? careerLookup.get(match[0].toLowerCase()) : undefined;
  if (!career) return null;

  const remainder = text
    .replace(careerRegex, "")
    .replace(/^[\s(–—-]+|[\s)]+$/g, "")
    .trim();
  const reasonStart = remainder.search(/\s+[—–-]\s+|\s+—\s+/);
  const explanation = reasonStart >= 0 ? remainder.slice(reasonStart).replace(/^\s*[—–-]\s*/, "") : "";
  const typeLabel = career.tipo === "Programa técnico" ? "Técnica" : career.tipo === "Carrera universitaria" ? "Universitaria" : null;
  const costLabel = career.pensionMinSolesRef === undefined || career.pensionMaxSolesRef === undefined
    ? null
    : career.pensionMinSolesRef === 0
      ? `Pública S/ 0 · privada hasta S/ ${career.pensionMaxSolesRef.toLocaleString("es-PE")}/mes`
      : `Pensión ref. S/ ${career.pensionMinSolesRef.toLocaleString("es-PE")}–${career.pensionMaxSolesRef.toLocaleString("es-PE")}/mes`;

  return (
    <div className="min-w-0 text-left">
      <button
        type="button"
        onClick={() => onOpenCatalogCareer(career.id)}
        title={`Ver ${career.nombre} en el catálogo`}
        className="block max-w-full cursor-pointer text-left font-bold leading-snug text-[#0F5E59] underline decoration-[#0F766E]/45 underline-offset-2 hover:text-[#0F766E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
      >
        {career.nombre}
      </button>
      <p className="mt-0.5 text-xs leading-snug text-[#475569]">
        {[typeLabel, career.duracionAnios ? `${career.duracionAnios} años` : null, costLabel].filter(Boolean).join(" · ")}
      </p>
      {explanation && (
        <details className="mt-1 text-xs text-[#334155]">
          <summary className="w-fit cursor-pointer font-semibold text-[#0F766E] underline underline-offset-2">Ver por qué podría encajar</summary>
          <p className="mt-1 leading-snug">{explanation}</p>
        </details>
      )}
    </div>
  );
}

function AgentMessageBubble({
  message,
  careerRegex,
  careerLookup,
  showCatalogLink,
  onOpenCatalogCareer,
  onOpenCatalog,
}: {
  message: ChatMessage;
  careerRegex: RegExp | null;
  careerLookup: Map<string, CatalogCareerRef>;
  showCatalogLink?: boolean;
  onOpenCatalogCareer?: (careerId: string) => void;
  onOpenCatalog?: () => void;
}) {
  const [traceOpen, setTraceOpen] = useState(false);
  const hasTrace = Boolean(
    message.trace &&
      (message.trace.steps.length > 0 || message.trace.sources.length > 0)
  );
  const sourcesCount = message.trace?.sources.length ?? 0;

  const lines = message.text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  let hasCareerLinks = false;
  const renderedBlocks = lines.map((line, idx) => {
    const bulletMatch = line.match(/^(?:[•\-*])\s+(.+)$/);
    const content = bulletMatch ? bulletMatch[1] : line;
    const compactCareer = bulletMatch
      ? renderCompactCareerDetails(
          content,
          careerRegex,
          careerLookup,
          onOpenCatalogCareer
        )
      : null;
    if (compactCareer) hasCareerLinks = true;
    if (compactCareer) {
      return (
        <div key={idx} className="flex min-w-0 items-start gap-2 text-left">
          {bulletMatch && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" aria-hidden="true" />}
          <div className="min-w-0 flex-1">{compactCareer}</div>
        </div>
      );
    }
    const { nodes, matchedAnyCareer } = renderInlineFormatted(
      content,
      careerRegex,
      careerLookup,
      onOpenCatalogCareer
    );
    if (matchedAnyCareer) hasCareerLinks = true;
    if (bulletMatch) {
      return (
        <div key={idx} className="flex items-start gap-2 leading-snug">
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" aria-hidden="true" />
          <span>{nodes}</span>
        </div>
      );
    }
    return (
      <p key={idx} className="leading-snug">
        {nodes}
      </p>
    );
  });

  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-[#B7E4DC] bg-white px-3.5 py-2.5 text-[13.5px] text-[#0F172A] shadow-[0_1px_2px_rgba(15,118,110,0.05)]">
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

      <div className="space-y-1.5">{renderedBlocks}</div>

      {hasCareerLinks && showCatalogLink && onOpenCatalog && (
        <div className="mt-2 border-t border-[#E6F5F2] pt-1.5">
          <button
            type="button"
            onClick={onOpenCatalog}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#0F766E] transition-colors hover:text-[#0F5E59] hover:underline"
          >
            <span>Explorar en catálogo (40)</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function ChatMessageList({
  scrollRef,
  greetingText,
  messages,
  loading,
  latestLiveAgentId = null,
  catalogCareers = [],
  showCatalogLink = false,
  onOpenCatalogCareer,
  onOpenCatalog,
}: ChatMessageListProps) {
  const reduceMotion = useReducedMotion();
  const contentRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);

  const { careerLookup, careerRegex } = useMemo(() => {
    const lookup = new Map<string, CatalogCareerRef>();
    if (catalogCareers.length === 0) {
      return { careerLookup: lookup, careerRegex: null };
    }
    const sorted = [...catalogCareers].sort((a, b) => b.nombre.length - a.nombre.length);
    for (const c of sorted) {
      lookup.set(c.nombre.toLowerCase(), c);
    }
    const escaped = sorted.map((c) =>
      c.nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    );
    return {
      careerLookup: lookup,
      careerRegex: new RegExp(`(${escaped.join("|")})`, "gi"),
    };
  }, [catalogCareers]);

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
                  <AgentMessageBubble
                    message={m}
                    careerRegex={careerRegex}
                    careerLookup={careerLookup}
                    showCatalogLink={showCatalogLink}
                    onOpenCatalogCareer={onOpenCatalogCareer}
                    onOpenCatalog={onOpenCatalog}
                  />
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
