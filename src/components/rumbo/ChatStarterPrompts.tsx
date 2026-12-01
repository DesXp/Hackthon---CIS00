"use client";

import React from "react";
import type { OrientarResponse } from "@/lib/schemas";
import type { AudienceMode } from "@/components/LandingHero";
import type { ViewMode } from "@/components/rumbo/SiteNavbar";
import type { GuidanceFlowSnapshot } from "@/hooks/useGuidanceContext";

function buildFocusGreeting(snapshot: GuidanceFlowSnapshot | null): string {
  if (!snapshot) {
    return "Te acompaño en tu exploración paso a paso. Si dudas entre dos caminos o prefieres contarme tus intereses con tus palabras, escríbeme o háblame aquí.";
  }

  switch (snapshot.step) {
    case 1:
      if (snapshot.triaje === "bloqueo") {
        return "Tranquilo, activamos Modo Calma. No tienes que decidir hoy ni hacerlo perfecto: vamos paso a paso y, si quieres desahogar una duda rápida, escríbeme aquí.";
      }
      if (snapshot.triaje === "comparar") {
        return "Buen punto de partida: si ya tienes 1 o más carreras en mente, cuéntame cuáles son y las contrastamos con costos reales en soles mientras avanzas.";
      }
      return "Te acompaño paso a paso. Elige cómo te sientes hoy y, si prefieres contarme qué temas te llaman la atención, puedes escribirme o dictarme aquí.";

    case 2:
      if (snapshot.energyPoles.length > 0 && snapshot.delegatePoles.length > 0) {
        return `Ya capté dos pistas clave: te energiza ${snapshot.energyPoles[0]} y delegarías ${snapshot.delegatePoles[0]}. ¿Seguimos a la siguiente escena o tienes alguna duda sobre estas áreas?`;
      }
      if (snapshot.energyPoles.length > 0) {
        return `Buen comienzo: veo que te da energía ${snapshot.energyPoles[0]}. Ahora marca qué rol preferirías delegar; si dudas entre dos, pregúntame qué carreras los conectan.`;
      }
      return "En esta escena elige 1 actividad que te dé energía y 1 que delegarías. No hay respuestas correctas: buscamos pistas reales de tu estilo.";

    case 3:
      if (snapshot.energyPoles.length >= 2) {
        return `Interesante combinación: te mueven ${snapshot.energyPoles[0]} y ${snapshot.energyPoles[1]}. Si quieres saber qué carreras en Perú unen ambos estilos, pregúntame aquí.`;
      }
      if (snapshot.energyPoles.length === 1) {
        return `Vienes con energía en ${snapshot.energyPoles[0]}. Ahora probemos otro ángulo en el reto del barrio: elige 1 rol para liderar y 1 para delegar.`;
      }
      return "Segundo escenario práctico: elige qué rol liderarías y cuál pasarías a otro compañero. Si dos te llaman la atención, puedo contarte cómo se combinan.";

    case 4:
      if (snapshot.fortalezasSeleccionadas && snapshot.fortalezasSeleccionadas.length > 0) {
        return `Buena pista: marcaste fortalezas en ${snapshot.fortalezasSeleccionadas.slice(0, 2).join(" y ")}. Si quieres saber qué carreras en Perú las aprovechan mejor, pregúntame aquí.`;
      }
      if (snapshot.sondaMotivo === "falta_exposicion") {
        return `Excelente criterio: dejar "${snapshot.delegatedLabel}" abierto por falta de exposición evita descartar carreras valiosas antes de probarlas. Elige arriba hasta 3 fortalezas que sientas más naturales.`;
      }
      if (snapshot.sondaMotivo === "dificultad") {
        return `Entendido: si "${snapshot.delegatedLabel}" te parece difícil hoy, podemos buscar rutas con acompañamiento gradual o programas técnicos de entrada.`;
      }
      return `Tomo nota de tus respuestas. Marca arriba hasta 3 habilidades que sientas más naturales para cruzarlas con tus intereses.`;

    case 5:
      if (snapshot.interesesSeleccionados && snapshot.interesesSeleccionados.length >= 2) {
        return `Interesante cruce: elegiste ${snapshot.interesesSeleccionados[0]} y ${snapshot.interesesSeleccionados[1]}. Puedo contarte qué rutas técnicas y universitarias unen esos mundos.`;
      }
      if (snapshot.interesesSeleccionados && snapshot.interesesSeleccionados.length === 1) {
        return `Veo interés en ${snapshot.interesesSeleccionados[0]}. Puedes sumar hasta 2 temas más o agregar tus cursos fuertes para afinar las 3 rutas.`;
      }
      if (snapshot.horizonte2Anios.trim().length >= 8) {
        return "Me ayuda mucho leer cómo te imaginas en 2 años. Puedes marcar arriba tus temas de interés o avanzar para cruzarlo con tu ciudad y presupuesto.";
      }
      return "Elige hasta 3 temas que despierten tu curiosidad. No necesitas un plan perfecto a 10 años: basta con lo que hoy te llama la atención.";

    case 6: {
      const cityText = snapshot.ciudad ? `en ${snapshot.ciudad}` : "en tu región";
      const budgetText =
        snapshot.presupuestoMensual !== undefined
          ? snapshot.presupuestoMensual === 0
            ? " (priorizando pública S/ 0)"
            : ` (presupuesto ref. S/ ${snapshot.presupuestoMensual}/mes)`
          : "";
      if (snapshot.presionFamiliar) {
        return `Tomo en cuenta tu realidad ${cityText}${budgetText} y que hay expectativas distintas en casa. Al terminar te daré argumentos claros en Modo Familia.`;
      }
      if (snapshot.ciudad && snapshot.ciudad !== "Lima") {
        return `Desde ${snapshot.ciudad}${budgetText} revisaremos opciones públicas S/ 0 y si conviene considerar traslado (~S/ 1,260/mes) o Beca 18.`;
      }
      if (snapshot.ciudad || snapshot.presupuestoMensual !== undefined) {
        return `Último paso: ajusto las 3 rutas ${cityText}${budgetText}. Si tienes dudas sobre pensiones o becas, pregúntame aquí.`;
      }
      return "Último paso: cuéntame desde qué ciudad estudiarías y tu presupuesto aproximado en casa para cruzarlo con las 40 opciones reales.";
    }

    default:
      return "Te acompaño en tu exploración paso a paso. Escríbeme si tienes dudas sobre alguna pregunta o carrera.";
  }
}

export function getProactiveGreeting(
  viewMode: ViewMode,
  result: OrientarResponse | null,
  guidanceSnapshot?: GuidanceFlowSnapshot | null,
  audience: AudienceMode = "estudiante"
): string {
  if (viewMode === "results" && result && result.rutas.length > 0) {
    const names = result.rutas.map((r) => r.datosOficialesCsv.nombre);
    const list =
      names.length >= 2
        ? `${names[0]} y ${names[1]}`
        : names[0] ?? "tus rutas sugeridas";
    if (audience === "familia") {
      return `Aquí están las 3 rutas sugeridas (${list}) desde ${result.resumenPerfil.ciudad} con presupuesto ref. S/ ${result.resumenPerfil.presupuestoMensual}/mes. Pregúntame por su proyección al 2030, costos reales en soles o cómo conversarlas en casa sin presión.`;
    }
    return `Veo tus 3 rutas sugeridas (incluyendo ${list}) desde ${result.resumenPerfil.ciudad} con presupuesto ref. S/ ${result.resumenPerfil.presupuestoMensual}/mes. ¿Quieres que te explique por qué encajan contigo, su proyección al 2030 o cómo conversarlo en casa?`;
  }
  if (viewMode === "catalog") {
    return audience === "familia"
      ? "Estás viendo el catálogo oficial de 40 carreras en Perú (33 con opción pública S/ 0). Pregúntame qué carreras crecen al 2030, cuáles permiten emprender o trabajar fuera, o cómo comparar técnica de 3 años vs universitaria."
      : "Veo que estás explorando el catálogo oficial de 40 carreras en Perú. Pregúntame qué opciones permiten trabajar pronto, emprender o proyectarse al exterior, cuáles tienen pública S/ 0 o cómo cambian al 2030 con la IA.";
  }
  if (viewMode === "focus") {
    return buildFocusGreeting(guidanceSnapshot ?? null);
  }
  if (audience === "familia") {
    return "Hola, soy Rumbo. Te ayudo a acompañar el futuro de tu hijo o hija con datos reales de 40 carreras en Perú, cambios del mercado al 2030 y planificación en soles (33 con opción pública S/ 0). ¿Qué duda quieres aclarar hoy?";
  }
  return "Hola, soy Rumbo, tu guía vocacional con 40 carreras reales en Perú y señales del mercado al 2030. Cuéntame qué te gusta, tu ciudad o presupuesto en soles, o elige una situación real para empezar.";
}

function buildFocusQuestions(snapshot: GuidanceFlowSnapshot | null): string[] {
  if (!snapshot) {
    return [
      "Me gustan dos áreas distintas, ¿cómo elijo sin cerrar puertas?",
      "¿Y si todavía no sé en qué soy bueno o buena?",
      "¿Cómo saber si una carrera es para mí antes de postular?",
    ];
  }

  switch (snapshot.step) {
    case 1:
      return [
        "¿Qué pasa si todavía no sé en qué soy bueno o buena?",
        "Tengo dos carreras en mente, ¿cómo las comparo con datos reales?",
        "Siento presión para elegir rápido, ¿cómo bajo el estrés?",
      ];
    case 2:
      return [
        "Me gustan dos actividades de esta feria, ¿cuál marco?",
        "¿Qué carreras combinan trabajo práctico con ayudar a personas?",
        "¿Cómo influye la actividad que decido delegar?",
      ];
    case 3:
      return [
        "Me gustan dos áreas distintas, ¿cómo elijo sin cerrar puertas?",
        "¿Qué carreras técnicas cortas existen en estas áreas?",
        "¿Qué carreras ganan más valor humano frente a la IA?",
      ];
    case 4: {
      const firstStrength = snapshot.fortalezasSeleccionadas?.[0];
      return [
        firstStrength
          ? `¿Qué carreras aprovechan mi fortaleza en ${firstStrength.toLowerCase()}?`
          : "¿Cómo sé cuáles son mis fortalezas si aún estoy en secundaria?",
        "¿Por qué importa distinguir 'no me gusta' de 'nunca lo probé'?",
        "¿Qué pasa si quiero empezar en un programa técnico y luego convalidar?",
      ];
    }
    case 5: {
      const chosenInterests = snapshot.interesesSeleccionados ?? [];
      const dynamicInterestQ =
        chosenInterests.length >= 2
          ? `¿Qué carreras unen ${chosenInterests[0]} y ${chosenInterests[1]}?`
          : chosenInterests.length === 1
            ? `¿Qué opciones técnicas y universitarias existen en ${chosenInterests[0]}?`
            : "Me gustan dos temas distintos, ¿cómo elijo sin cerrar puertas?";
      return [
        dynamicInterestQ,
        "¿Mis notas del colegio limitan qué carrera puedo estudiar?",
        "¿Qué carreras permiten empezar a trabajar en 3 años?",
      ];
    }
    case 6:
      return [
        snapshot.ciudad
          ? `¿Qué opciones públicas S/ 0 existen desde ${snapshot.ciudad}?`
          : "¿Qué opciones públicas S/ 0 existen según mi región?",
        "¿Qué costos considerar si estudio fuera de mi región o con Beca 18?",
        "¿Cómo converso estas opciones con mi familia sin discutir?",
      ];
    default:
      return [
        "Me gustan dos áreas distintas, ¿cómo elijo sin cerrar puertas?",
        "¿Y si todavía no sé en qué soy bueno o buena?",
        "¿Cómo saber si una carrera es para mí antes de postular?",
      ];
  }
}

export function getSuggestedQuestions(
  viewMode: ViewMode,
  hasResult: boolean,
  guidanceSnapshot?: GuidanceFlowSnapshot | null,
  audience: AudienceMode = "estudiante"
): string[] {
  if (viewMode === "results" && hasResult) {
    if (audience === "familia") {
      return [
        "¿Qué proyección al 2030 y demanda real tienen estas 3 rutas en Perú?",
        "¿Cuál conviene más por presupuesto en soles o alternativa pública S/ 0?",
        "¿Cómo conversamos estas 3 rutas en casa sin presionar a nuestro hijo?",
      ];
    }
    return [
      "¿Por qué estas 3 rutas encajan con mis respuestas y cómo cambian al 2030?",
      "¿Qué puedo probar gratis esta semana para validar el Plan A?",
      "¿Cómo converso estas opciones con mi familia con datos claros?",
    ];
  }
  if (viewMode === "catalog") {
    return [
      "¿Qué carreras de 3 años permiten trabajar pronto y luego convalidar?",
      "¿Qué carreras permiten trabajar independiente o con proyección al exterior?",
      "¿Qué carreras crecen al 2030 y tienen opción pública S/ 0?",
    ];
  }
  if (viewMode === "focus") {
    return buildFocusQuestions(guidanceSnapshot ?? null);
  }
  if (audience === "familia") {
    return [
      "¿Cómo cambia el mercado laboral al 2030 y qué carreras crecen en Perú?",
      "¿Conviene una carrera técnica de 3 años o una universitaria de 5 años?",
      "¿Cuánto cuesta estudiar en opción pública S/ 0 o fuera de nuestra ciudad?",
    ];
  }
  return [
    "No sé qué estudiar, pero me gusta resolver problemas y crear cosas",
    "En casa quieren universidad, pero yo prefiero una carrera técnica de 3 años",
    "Quiero estudiar con opción pública S/ 0 o trabajar pronto desde mi región",
  ];
}

interface ChatStarterPromptsProps {
  questions: string[];
  onSelect: (question: string) => void;
  onDismiss: () => void;
}

export function ChatStarterPrompts({
  questions,
  onSelect,
  onDismiss,
}: ChatStarterPromptsProps) {
  return (
    <section aria-label="Ideas para iniciar una consulta" className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-[#115E59]">
          Situaciones para empezar
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-[#475569] hover:bg-[#CCFBF1]/60 hover:text-[#115E59] focus-visible:outline-2 focus-visible:outline-[#0F766E]"
        >
          Ocultar
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        {questions.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            className="w-full cursor-pointer rounded-xl border border-[#99E2D8] bg-white px-3 py-2 text-left text-xs font-semibold leading-snug text-[#134E4A] shadow-[0_1px_2px_rgba(15,118,110,0.06)] transition-colors hover:border-[#0F766E] hover:bg-[#E6F5F2] hover:text-[#0F5E59] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0F766E] active:bg-[#CCFBF1]"
          >
            {question}
          </button>
        ))}
      </div>
    </section>
  );
}
