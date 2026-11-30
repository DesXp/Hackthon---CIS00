"use client";

import React from "react";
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
  return (
    <div className={className} aria-hidden="true">
      <DotLottieReact src={src} loop={loop} autoplay />
    </div>
  );
}
