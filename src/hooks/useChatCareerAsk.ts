"use client";

import { useEffect, useRef } from "react";

export interface AskCareerDetail {
  careerName: string;
  prompt?: string;
}

const EVENT_NAME = "rumbo:ask-career";

export function dispatchAskCareer(detail: AskCareerDetail): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<AskCareerDetail>(EVENT_NAME, { detail }));
}

export function useChatCareerAsk(onAsk: (prompt: string) => void): void {
  const handlerRef = useRef(onAsk);
  handlerRef.current = onAsk;

  useEffect(() => {
    const listener = (event: Event) => {
      const custom = event as CustomEvent<AskCareerDetail>;
      const careerName = custom.detail?.careerName?.trim();
      if (!careerName) return;
      const prompt =
        custom.detail?.prompt?.trim() ||
        `Cuéntame en lenguaje simple lo bueno, los retos reales y qué alternativas parecidas en Perú existen a ${careerName}.`;
      handlerRef.current(prompt);
    };
    window.addEventListener(EVENT_NAME, listener);
    return () => window.removeEventListener(EVENT_NAME, listener);
  }, []);
}
