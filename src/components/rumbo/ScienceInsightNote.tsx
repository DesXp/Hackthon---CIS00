"use client";

import React from "react";
import { BookOpen, ChevronDown } from "lucide-react";

interface ScienceInsightNoteProps {
  badge: string;
  question: string;
  explanation: string;
  source: string;
}

export function ScienceInsightNote({
  badge,
  question,
  explanation,
  source,
}: ScienceInsightNoteProps) {
  return (
    <details className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm transition-colors open:border-[#0B1B3A]/20 open:bg-[#EEF2F8]/55">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-bold text-[#0B1B3A] [&::-webkit-details-marker]:hidden">
        <span className="inline-flex items-center gap-2">
          <BookOpen className="h-4 w-4 shrink-0 text-[#F25C1F]" aria-hidden="true" />
          <span>{question}</span>
          <span className="hidden rounded-full bg-white px-2 py-0.5 text-xs font-extrabold text-[#15803D] sm:inline-block">
            {badge}
          </span>
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-[#475569] transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="mt-2.5 space-y-1.5 border-t border-[#E2E8F0] pt-2.5 text-sm leading-relaxed text-[#475569]">
        <p>{explanation}</p>
        <p className="text-xs font-bold text-[#0B1B3A]">Respaldo: {source}</p>
      </div>
    </details>
  );
}
