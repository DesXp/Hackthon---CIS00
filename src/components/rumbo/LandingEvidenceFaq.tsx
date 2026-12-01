"use client";

import React from "react";

export function LandingEvidenceFaq() {
  return (
    <section
      id="evidencia"
      aria-labelledby="evidencia-title"
      className="scroll-mt-24 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <h2
            id="evidencia-title"
            className="text-3xl font-extrabold tracking-tight text-[#0B1B3A]"
          >
            ¿Cómo construimos estas rutas?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">
            Combinamos el catálogo oficial de 40 carreras en Perú, situaciones
            breves de exploración y evidencia vocacional revisada por el equipo.
            El resultado es una hipótesis para conversar en casa, no un
            diagnóstico ni una decisión por ti.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <h3 className="font-bold text-[#0B1B3A]">Datos de carreras</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Duración y pensiones se consultan desde el catálogo oficial del
              proyecto. No se modifican esos datos al redactar explicaciones con
              IA.
            </p>
          </article>
          <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <h3 className="font-bold text-[#0B1B3A]">Método vocacional</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              La exploración usa situaciones reales de elección, confianza para
              aprender y un horizonte cercano. Cada ruta muestra qué respuestas
              contribuyeron a sugerirla.
            </p>
          </article>
          <article className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
            <h3 className="font-bold text-[#0B1B3A]">Límites claros</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              Las referencias educativas e indicadores de empleabilidad se
              presentan con su fuente y contexto; cada institución define sus
              pensiones y requisitos vigentes.
            </p>
          </article>
        </div>

        <div id="preguntas-frecuentes" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-extrabold text-[#0B1B3A]">
            Preguntas frecuentes
          </h2>
          <div className="mt-4 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            <details className="py-4">
              <summary className="cursor-pointer font-bold text-[#0B1B3A]">
                ¿Rumbo decide qué debo estudiar?
              </summary>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
                No. Presenta tres opciones para explorar y conversar. La decisión
                sigue siendo tuya y puedes contrastarla con orientadores,
                docentes y personas que trabajen en esas áreas.
              </p>
            </details>
            <details className="py-4">
              <summary className="cursor-pointer font-bold text-[#0B1B3A]">
                ¿La IA inventa carreras o costos?
              </summary>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
                Las 3 opciones se seleccionan siempre dentro del catálogo oficial
                del proyecto; la IA solo ayuda a redactar explicaciones claras.
                Verifica siempre costos y requisitos vigentes directamente con
                cada institución.
              </p>
            </details>
            <details className="py-4">
              <summary className="cursor-pointer font-bold text-[#0B1B3A]">
                ¿Guardan mis datos personales?
              </summary>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
                No necesitas crear cuenta ni escribir tu nombre. Evita incluir
                datos personales en texto libre; la app oculta identificadores
                evidentes antes de consultar servicios de IA y puedes borrar tu
                sesión local en cualquier momento.
              </p>
            </details>
            <details className="py-4">
              <summary className="cursor-pointer font-bold text-[#0B1B3A]">
                ¿Las pensiones y sueldos son iguales en todas partes?
              </summary>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#475569]">
                No. Son datos referenciales del catálogo y de portales públicos
                como Mi Carrera (MTPE), y pueden variar por institución, sede,
                año y experiencia laboral.
              </p>
            </details>
          </div>
          <p className="mt-4 text-xs text-[#475569]">
            Al abrir tus resultados podrás revisar el detalle completo de fuentes
            y metodología en la sección &ldquo;Metodología y fuentes&rdquo;.
          </p>
        </div>
      </div>
    </section>
  );
}
