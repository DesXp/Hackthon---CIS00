"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Award, CheckCircle2, Compass, Cpu, Play } from "lucide-react";

interface MiniCaseOption {
  id: string;
  label: string;
  feedback: string;
  bestJudgment?: boolean;
}

interface MiniCaseScenario {
  badge: string;
  situation: string;
  options: MiniCaseOption[];
}

const STORAGE_KEY = "rumbo_tried_challenges_v1";

function getScenarioForArea(area: string, careerName: string): MiniCaseScenario {
  const norm = `${area} ${careerName}`.toLowerCase();

  if (/(software|sistema|comput|redes|datos|tecnolog|web|ciber)/i.test(norm)) {
    return {
      badge: "Prueba de criterio · Tecnología",
      situation:
        "Una IA genera el código para una app de notas del colegio en 10 segundos, pero al probarla en un celular básico se cierra sola.",
      options: [
        {
          id: "copy",
          label: "Subirla igual y esperar que nadie use celular antiguo",
          feedback:
            "Buen dato para notar: en tecnología en Perú, gran parte de usuarios entra desde celulares de gama media/baja. Validar en condiciones reales es clave.",
        },
        {
          id: "debug",
          label: "Reproducir el error, revisar memoria/datos y corregir la causa",
          feedback:
            "Exacto: la IA escribe rápido, pero el valor humano está en diagnosticar fallas reales, cuidar privacidad y asegurar que funcione para todos.",
          bestJudgment: true,
        },
        {
          id: "ask",
          label: "Preguntar primero a 3 estudiantes qué pantalla falló y cuándo",
          feedback:
            "Muy buen instinto técnico-humano: escuchar al usuario antes de tocar código evita arreglar el problema equivocado.",
          bestJudgment: true,
        },
      ],
    };
  }

  if (/(salud|medicin|enferm|psicolog|nutric|farmac|laborat)/i.test(norm)) {
    return {
      badge: "Prueba de criterio · Salud y Bienestar",
      situation:
        "Un paciente llega preocupado porque leyó un diagnóstico automático en internet que contradice sus análisis.",
      options: [
        {
          id: "listen",
          label: "Escuchar su miedo primero y explicarle sus resultados con palabras simples",
          feedback:
            "Justo ahí está tu ventaja humana: una IA resume síntomas, pero acompañar con empatía y ética clínica solo lo hace una persona formada.",
          bestJudgment: true,
        },
        {
          id: "tech",
          label: "Mostrarle un cuadro técnico con términos médicos sin traducir",
          feedback:
            "Buena pista sobre este rubro: dominar ciencia es indispensable, pero traducirla con claridad marca la diferencia en la confianza del paciente.",
        },
        {
          id: "verify",
          label: "Contrastar los análisis clínicos y derivar si hace falta una segunda prueba",
          feedback:
            "Gran criterio profesional: verificar evidencia clínica antes de concluir protege la salud real del paciente.",
          bestJudgment: true,
        },
      ],
    };
  }

  if (/(derech|trabajo social|educac)/i.test(norm)) {
    return {
      badge: "Prueba de criterio · Derecho y Sociedad",
      situation:
        "Un caso escolar o vecinal llega con un resumen automático de normas generado por IA, pero cita un artículo desactualizado y omite escuchar a una de las partes.",
      options: [
        {
          id: "verify",
          label: "Verificar la norma vigente en fuentes oficiales y escuchar a ambas partes antes de opinar",
          feedback:
            "Excelente criterio: la tecnología resume rápido, pero argumentar con fuentes vigentes y empatía humana es el corazón de esta carrera.",
          bestJudgment: true,
        },
        {
          id: "trust",
          label: "Presentar el resumen automático tal cual para ahorrar tiempo",
          feedback:
            "Ojo clave en este rubro: depender sin verificar de un borrador automático puede llevar a errores graves en normas o derechos de personas.",
        },
        {
          id: "clear",
          label: "Traducir los pasos legales a palabras simples para que la familia entienda sus opciones",
          feedback:
            "Gran fortaleza humana: acercar información compleja con claridad y respeto ayuda a resolver conflictos de verdad.",
          bestJudgment: true,
        },
      ],
    };
  }

  if (/(dise|arte|comunic|audiovis|arquitect|animac|publicid|m[uú]sic)/i.test(norm)) {
    return {
      badge: "Prueba de criterio · Creatividad y Diseño",
      situation:
        "Un emprendimiento de tu ciudad te pide una campaña visual; la IA te entrega 4 afiches bonitos pero todos se parecen a marcas extranjeras.",
      options: [
        {
          id: "adapt",
          label: "Usar la IA como boceto y rediseñar colores, historia y contexto local",
          feedback:
            "Acertaste al núcleo creativo: la IA produce plantillas, pero la dirección artística y la conexión cultural peruana son 100% humanas.",
          bestJudgment: true,
        },
        {
          id: "deliver",
          label: "Entregar el primer afiche generado sin preguntar al cliente",
          feedback:
            "Buen aprendizaje: en diseño profesional, el valor no está en generar rápido sino en resolver lo que el público real necesita sentir.",
        },
        {
          id: "test",
          label: "Probar 2 bocetos con clientes del barrio antes de definir el final",
          feedback:
            "Excelente enfoque de diseño centrado en personas: validar en campo transforma una idea bonita en un proyecto que funciona.",
          bestJudgment: true,
        },
      ],
    };
  }

  if (/(negoc|admin|contab|econom|finanz|market|comerc|turism)/i.test(norm)) {
    return {
      badge: "Prueba de criterio · Negocios y Gestión",
      situation:
        "Una herramienta automática recomienda bajar precios 25% en una bodega familiar para vender más, sin contar el costo de transporte.",
      options: [
        {
          id: "margin",
          label: "Revisar costos ocultos y margen real en soles antes de cambiar precios",
          feedback:
            "Criterio financiero sólido: los algoritmos no siempre ven costos locales; cuidar el flujo de caja en soles protege el negocio.",
          bestJudgment: true,
        },
        {
          id: "blind",
          label: "Aplicar el descuento de inmediato porque el gráfico se ve bien",
          feedback:
            "Ojo útil en gestión: vender más volumen con margen negativo puede quebrar un negocio rápido. Siempre se audita el supuesto.",
        },
        {
          id: "pilot",
          label: "Probar una promoción solo en 2 productos durante una semana y medir",
          feedback:
            "Muy buena estrategia: experimentar en pequeño reduce riesgo y genera datos propios antes de escalar.",
          bestJudgment: true,
        },
      ],
    };
  }

  return {
    badge: `Prueba de criterio · ${area}`,
    situation:
      `En un proyecto real de ${careerName}, una IA propone un plan rápido en 1 minuto, pero omite las condiciones reales del equipo y del lugar.`,
    options: [
      {
        id: "audit",
        label: "Usar el borrador como punto de partida y validarlo en terreno con datos reales",
        feedback:
          "Ese es el estándar profesional hoy: apoyarte en herramientas digitales sin perder el criterio práctico ni la verificación en campo.",
        bestJudgment: true,
      },
      {
        id: "copy",
        label: "Aplicar el plan tal cual sin revisar restricciones locales",
        feedback:
          "Buena señal para recordar: en casi toda carrera técnica o universitaria, el criterio humano brilla justo cuando la teoría choca con la realidad.",
      },
      {
        id: "team",
        label: "Consultar a alguien con experiencia del rubro antes de ejecutar",
        feedback:
          "Gran hábito profesional: combinar tu análisis con la experiencia del equipo ahorra tiempo y errores costosos.",
        bestJudgment: true,
      },
    ],
  };
}

interface InteractiveMicroChallengeProps {
  carreraId: string;
  careerName: string;
  area: string;
  titulo: string;
  duracionHoras: string;
  pasos: string;
  onChallengeTried?: (carreraId: string) => void;
}

export function InteractiveMicroChallenge({
  carreraId,
  careerName,
  area,
  titulo,
  duracionHoras,
  pasos,
  onChallengeTried,
}: InteractiveMicroChallengeProps) {
  const reduceMotion = useReducedMotion();
  const [openQuiz, setOpenQuiz] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [alreadyTried, setAlreadyTried] = useState(false);

  const scenario = getScenarioForArea(area, careerName);
  const selectedOption = scenario.options.find((o) => o.id === selectedId) ?? null;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.includes(carreraId)) {
          setAlreadyTried(true);
        }
      }
    } catch {
      // Ignorar en modo privado
    }
  }, [carreraId]);

  function handleSelectOption(optionId: string) {
    setSelectedId(optionId);
    setAlreadyTried(true);
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const current = Array.isArray(list) ? list : [];
      if (!current.includes(carreraId)) {
        window.localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify([...current, carreraId])
        );
      }
    } catch {
      // Ignorar en modo privado
    }
    onChallengeTried?.(carreraId);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
            Reto gratis ({duracionHoras})
          </p>
          <p className="mt-0.5 text-sm font-extrabold text-[#0B1B3A] sm:text-base">
            {titulo}
          </p>
        </div>

        {alreadyTried && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-xs font-extrabold text-[#15803D] ring-1 ring-[#16A34A]/30">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Probado</span>
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed text-[#0F172A]">{pasos}</p>

      {/* Mini-simulador práctico de 30 segundos */}
      <div className="rounded-xl border border-[#CBD5E1] bg-white p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF4EE] text-[#F25C1F]">
              <Cpu className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#0B1B3A]">
                {scenario.badge}
              </p>
              <p className="text-xs text-[#475569]">
                Prueba en 30 segundos cómo se siente decidir en esta carrera
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpenQuiz((v) => !v)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border-b-[3px] border-[#B83B0B] bg-[#F25C1F] px-3.5 py-2 text-xs font-extrabold text-white transition-all hover:bg-[#D94A12] active:translate-y-[1px]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{openQuiz ? "Ocultar prueba" : "Probar caso (30 s)"}</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {openQuiz && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3.5 space-y-3 border-t border-[#E2E8F0] pt-3.5">
                <p className="rounded-xl bg-[#EEF2F8] px-3.5 py-2.5 text-sm font-semibold leading-snug text-[#0B1B3A]">
                  {scenario.situation}
                </p>

                <div
                  role="radiogroup"
                  aria-label="Opciones del caso práctico"
                  className="space-y-2"
                >
                  {scenario.options.map((opt) => {
                    const active = selectedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectOption(opt.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition-all ${
                          active
                            ? "border-[#16A34A] bg-[#F0FDF4] text-[#0B1B3A]"
                            : "border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#0B1B3A]/40 hover:bg-[#F8FAFC]"
                        }`}
                      >
                        <span>{opt.label}</span>
                        {active && (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#16A34A]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption && (
                  <motion.div
                    key={selectedOption.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
                      selectedOption.bestJudgment
                        ? "border-[#16A34A]/35 bg-[#F0FDF4] text-[#0F172A]"
                        : "border-[#0B1B3A]/20 bg-[#EEF2F8] text-[#0F172A]"
                    }`}
                  >
                    <p className="flex items-center gap-1.5 font-extrabold text-[#0B1B3A]">
                      <Compass className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                      <span>Lo que revela esta situación:</span>
                    </p>
                    <p className="mt-1">{selectedOption.feedback}</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
