"use client";

import React from "react";

interface ChatStarterPromptsProps {
  questions: string[];
  onSelect: (question: string) => void;
  onDismiss: () => void;
}

export function ChatStarterPrompts({ questions, onSelect, onDismiss }: ChatStarterPromptsProps) {
  return (
    <section aria-label="Ideas para iniciar una consulta" className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#334155]">Puedes empezar por aquí</p>
        <button type="button" onClick={onDismiss} className="rounded-md px-2 py-1 text-xs font-semibold text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0B1B3A] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]">Ocultar ideas</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            className="max-w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-left text-xs font-semibold leading-snug text-[#334155] transition-colors hover:border-[#1D4ED8] hover:bg-[#EFF6FF] hover:text-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#1D4ED8] active:bg-[#DBEAFE]"
          >
            {question}
          </button>
        ))}
      </div>
    </section>
  );
}
