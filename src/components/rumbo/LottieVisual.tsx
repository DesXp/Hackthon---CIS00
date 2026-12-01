"use client";

import React, { useEffect, useState } from "react";
import { DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";

// Cargar el motor WASM de forma 100% local (respeta CSP connect-src 'self' y funciona sin CDN externo)
if (typeof window !== "undefined") {
  setWasmUrl("/lottie/dotlottie-player.wasm");
}

interface LottieVisualProps {
  src: string;
  className?: string;
  loop?: boolean;
}

export function LottieVisual({
  src,
  className = "h-24 w-24",
  loop = true,
}: LottieVisualProps) {
  // Evita AbortError si un componente de carga se desmonta en <180ms (ej. respuesta instantánea)
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Respetar prefers-reduced-motion y evitar AbortError en montajes efímeros (<180ms)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 180);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className={className} aria-hidden="true">
      {ready && <DotLottieReact src={src} loop={loop} autoplay />}
    </div>
  );
}
