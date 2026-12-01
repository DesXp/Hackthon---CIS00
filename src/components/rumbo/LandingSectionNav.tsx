"use client";

import { useEffect, useMemo, useState } from "react";
import type { AudienceMode } from "@/components/LandingHero";

type SectionNavItem = readonly [href: string, label: string, id: string];

/**
 * Navegación de progreso no intrusiva:
 * 1) Línea superior de lectura (2.5px) visible en todos los viewports sin ocupar espacio.
 * 2) Rail vertical minimalista de puntos en pantallas amplias (solo 26px de ancho,
 *    con etiqueta flotante solo al pasar el cursor o enfocar: 0 colisiones con el contenido).
 */
export function LandingSectionNav({
  audience = "estudiante",
  isAgentOpen = false,
}: {
  audience?: AudienceMode;
  isAgentOpen?: boolean;
}) {
  const sections = useMemo<readonly SectionNavItem[]>(
    () =>
      audience === "familia"
        ? [
            ["#inicio", "Inicio", "inicio"],
            ["#para-familias", "Modo Familia", "para-familias"],
            ["#como-funciona", "Cómo funciona", "como-funciona"],
            ["#catalogo", "Carreras", "catalogo"],
            ["#evidencia", "Estudios y FAQ", "evidencia"],
          ]
        : [
            ["#inicio", "Inicio", "inicio"],
            ["#como-funciona", "Cómo funciona", "como-funciona"],
            ["#para-familias", "Modo Familia", "para-familias"],
            ["#catalogo", "Carreras", "catalogo"],
            ["#evidencia", "Estudios y FAQ", "evidencia"],
          ],
    [audience]
  );

  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [visible, setVisible] = useState<boolean>(false);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    function updateActiveSection() {
      const scrollY = window.scrollY;
      setVisible(scrollY > 420);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const offset = 180;
      const measured = sections
        .map(([, , id]) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.getBoundingClientRect().top } : null;
        })
        .filter((item): item is { id: string; top: number } => Boolean(item))
        .sort((a, b) => a.top - b.top);

      let current: string = measured[0]?.id ?? "inicio";
      for (const item of measured) {
        if (item.top <= offset) {
          current = item.id;
        }
      }

      if (
        measured.length > 0 &&
        window.innerHeight + scrollY >=
          document.documentElement.scrollHeight - 40
      ) {
        current = measured[measured.length - 1].id;
      }

      setActiveSection(current);
    }

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    window.addEventListener("hashchange", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [sections]);

  return (
    <>
      {/* Línea sutil de progreso de lectura arriba (0 colisiones en cualquier pantalla) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-40 h-[2.5px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-[#F25C1F] transition-transform duration-100 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Rail vertical compacto de puntos en el borde izquierdo (solo cuando hay margen real) */}
      <nav
        aria-label="Secciones de esta página"
        aria-hidden={!visible}
        className={`fixed top-1/2 left-3 z-20 hidden -translate-y-1/2 flex-col items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white/90 px-1.5 py-2.5 shadow-sm backdrop-blur-md transition-opacity duration-200 ${
          isAgentOpen ? "min-[1760px]:flex" : "min-[1440px]:flex"
        } ${
          visible
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        {sections.map(([href, label, id]) => {
          const active = activeSection === id;
          return (
            <a
              key={href}
              href={href}
              onClick={() => setActiveSection(id)}
              aria-label={label}
              aria-current={active ? "location" : undefined}
              className="group relative flex h-6 w-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
            >
              <span
                className={`block rounded-full transition-all duration-150 ${
                  active
                    ? "h-5 w-2 bg-[#F25C1F]"
                    : "h-2 w-2 bg-[#94A3B8] group-hover:scale-125 group-hover:bg-[#0B1B3A]"
                }`}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-7 whitespace-nowrap rounded-lg bg-[#0B1B3A] px-2.5 py-1 text-xs font-bold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {label}
              </span>
            </a>
          );
        })}
      </nav>
    </>
  );
}
