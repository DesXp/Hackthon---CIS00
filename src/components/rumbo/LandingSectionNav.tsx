"use client";

import { useEffect, useState } from "react";

const sections = [
  ["#inicio", "Inicio", "inicio"],
  ["#catalogo", "Carreras", "catalogo"],
  ["#como-funciona", "Cómo funciona", "como-funciona"],
  ["#para-familias", "Modo Familia", "para-familias"],
  ["#evidencia", "Estudios y FAQ", "evidencia"],
] as const;

export function LandingSectionNav() {
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    function updateActiveSection() {
      setVisible(window.scrollY > 420);
      const offset = 180;
      let current: string = "inicio";

      for (const [, , id] of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= offset) {
          current = id;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = sections[sections.length - 1][2];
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
  }, []);

  return (
    <nav
      aria-label="Secciones de esta página"
      aria-hidden={!visible}
      className={`fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 transition-opacity duration-200 min-[1720px]:block ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="w-40 rounded-2xl border border-[#E2E8F0] bg-white/95 p-2 shadow-lg backdrop-blur-md">
        <p className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#475569]">
          En esta página
        </p>
        <div className="flex flex-col gap-1">
          {sections.map(([href, label, id]) => {
            const active = activeSection === id;
            return (
              <a
                key={href}
                href={href}
                onClick={() => setActiveSection(id)}
                aria-current={active ? "location" : undefined}
                className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#1D4ED8] ${
                  active
                    ? "bg-[#0B1B3A] text-white"
                    : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0B1B3A]"
                }`}
              >
                {label}
              </a>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
