"use client";

import { useEffect, useState } from "react";

/**
 * Indicador de avance de lectura en el borde superior (2.5px):
 * acompaña el recorrido de la landing sin superponerse nunca con tarjetas,
 * encabezados ni el panel lateral de Rumbo en ningún ancho de pantalla.
 */
export function LandingSectionNav() {
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    function updateProgress() {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));
    }

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        className="h-full origin-left bg-[#F25C1F] transition-transform duration-100 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
    </div>
  );
}
