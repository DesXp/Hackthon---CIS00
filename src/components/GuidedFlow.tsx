"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
  X,
} from "lucide-react";
import type { MineduCourse, MineduGrade, OrientarInput, RiasecKey } from "@/lib/schemas";
import {
  PREFERENCIAS_CHIPS,
  PREOCUPACIONES_CHIPS,
  RIASEC_LABELS,
  SJT_1,
  SJT_2,
  SONDA_SCCT_OPCIONES,
  TURNO1_OPCIONES,
} from "@/lib/sjt-content";
import { SjtScenarioStep } from "./SjtScenarioStep";
import { GuidedStep5, GuidedStep6 } from "./GuidedStepContext";
import { ScienceInsightNote } from "@/components/rumbo/ScienceInsightNote";
import {
  RumboGuideCompanion,
  type CompanionMood,
} from "@/components/rumbo/RumboGuideCompanion";

interface GuidedFlowProps {
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus?: () => void;
  isLoading: boolean;
}

const MACRO_SEGMENTS = [
  { id: 1, label: "1. Tu punto de partida", steps: [1, 2] },
  { id: 2, label: "2. Escenarios y oportunidades", steps: [3, 4] },
  { id: 3, label: "3. Horizonte y realidad S/", steps: [5, 6] },
];

const REMAINING_MINS: Record<number, string> = {
  1: "~3 min",
  2: "~2.5 min",
  3: "~2 min",
  4: "~1.5 min",
  5: "~1 min",
  6: "Último paso",
};

function SignalBars({ level }: { level: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-5 items-end gap-[2px] rounded-md bg-[#F1F5F9] px-1.5 py-1"
    >
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          style={{ height: `${bar * 3 + 3}px` }}
          className={`w-[3px] rounded-xs ${
            bar <= level ? "bg-[#059669]" : "bg-[#CBD5E1]"
          }`}
        />
      ))}
    </span>
  );
}

export function GuidedFlow({
  onSubmit,
  onExitFocus,
  isLoading,
}: GuidedFlowProps) {
  const [step, setStep] = useState<number>(1);
  const [turno1Triaje, setTurno1Triaje] = useState<"descubrir" | "comparar" | "bloqueo">(
    "descubrir"
  );
  const [sjt1Best, setSjt1Best] = useState<"R" | "C" | "S" | null>(null);
  const [sjt1Worst, setSjt1Worst] = useState<"R" | "C" | "S" | null>(null);
  const [sjt2Best, setSjt2Best] = useState<"I" | "A" | "E" | null>(null);
  const [sjt2Worst, setSjt2Worst] = useState<"I" | "A" | "E" | null>(null);
  const [sondaMotivo, setSondaMotivo] = useState<"no_gusto" | "falta_exposicion" | "dificultad">(
    "falta_exposicion"
  );
  const [horizonte2Anios, setHorizonte2Anios] = useState<string>("");
  const [notas, setNotas] = useState<Partial<Record<MineduCourse, MineduGrade>>>({
    Matemática: "A",
    Comunicación: "A",
    "Ciencia y Tecnología": "A",
    "Ciencias Sociales": "B",
    Inglés: "B",
    "Arte y Cultura": "B",
    "Educación para el Trabajo": "A",
  });
  const [ciudad, setCiudad] = useState<string>("Lima");
  const [presupuestoMensual, setPresupuestoMensual] = useState<number>(800);
  const [preferencia, setPreferencia] = useState<string>(PREFERENCIAS_CHIPS[6]);
  const [preocupacion, setPreocupacion] = useState<string>(PREOCUPACIONES_CHIPS[0]);
  const [presionFamiliar, setPresionFamiliar] = useState<boolean>(false);
  const [fastClickNotice, setFastClickNotice] = useState<boolean>(false);
  const lastStepChangeRef = React.useRef<number>(0);

  useEffect(() => {
    lastStepChangeRef.current = Date.now();
  }, []);

  const delegatedPole: RiasecKey = useMemo(
    () => sjt1Worst ?? sjt2Worst ?? "C",
    [sjt1Worst, sjt2Worst]
  );

  const canAdvance = useMemo(() => {
    if (step === 2) return Boolean(sjt1Best && sjt1Worst && sjt1Best !== sjt1Worst);
    if (step === 3) return Boolean(sjt2Best && sjt2Worst && sjt2Best !== sjt2Worst);
    return true;
  }, [step, sjt1Best, sjt1Worst, sjt2Best, sjt2Worst]);

  // Atajos de teclado [1]-[3] en pasos de opción única (patrón CareerExplorer)
  useEffect(() => {
    function onKeyDown(ev: KeyboardEvent) {
      const target = ev.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      if (step === 1 && ["1", "2", "3"].includes(ev.key)) {
        const option = TURNO1_OPCIONES[Number(ev.key) - 1];
        if (option) setTurno1Triaje(option.id);
      } else if (step === 4 && ["1", "2", "3"].includes(ev.key)) {
        const option = SONDA_SCCT_OPCIONES[Number(ev.key) - 1];
        if (option) setSondaMotivo(option.id);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  function handleNext() {
    const now = Date.now();
    setFastClickNotice(
      lastStepChangeRef.current > 0 && now - lastStepChangeRef.current < 900
    );
    lastStepChangeRef.current = now;
    setStep((s) => Math.min(6, s + 1));
  }

  function handleSelectSjt1(polo: "R" | "C" | "S", role: "best" | "worst") {
    if (role === "best") {
      setSjt1Best(polo);
      if (sjt1Worst === polo) setSjt1Worst(null);
    } else {
      setSjt1Worst(polo);
      if (sjt1Best === polo) setSjt1Best(null);
    }
  }

  function handleSelectSjt2(polo: "I" | "A" | "E", role: "best" | "worst") {
    if (role === "best") {
      setSjt2Best(polo);
      if (sjt2Worst === polo) setSjt2Worst(null);
    } else {
      setSjt2Worst(polo);
      if (sjt2Best === polo) setSjt2Best(null);
    }
  }

  function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      modo: "conversacional",
      turno1Triaje,
      sjt1: sjt1Best && sjt1Worst ? { best: sjt1Best, worst: sjt1Worst } : undefined,
      sjt2: sjt2Best && sjt2Worst ? { best: sjt2Best, worst: sjt2Worst } : undefined,
      sondaScct: { polo: delegatedPole, motivo: sondaMotivo },
      horizonte2Anios: horizonte2Anios.trim(),
      interesesLibres: horizonte2Anios
        .split(/[,.;]+/)
        .map((x) => x.trim())
        .filter((x) => x.length >= 3)
        .slice(0, 8),
      fortalezasLibres: [],
      notas,
      contexto: {
        ciudad,
        presupuestoMensual,
        preferencia,
        preocupacion,
        presionFamiliar,
      },
    });
  }

  return (
    <section
      aria-label="Exploración vocacional guiada de 6 pasos"
      className="mx-auto max-w-4xl"
    >
      {/* Cabecera limpia estilo Duolingo + 3 macro-segmentos */}
      <div className="mb-5 flex items-center gap-3 sm:gap-4">
        {onExitFocus && (
          <button
            type="button"
            onClick={onExitFocus}
            aria-label="Salir y volver al inicio"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-[#475569] transition-colors hover:border-[#0B1B3A] hover:text-[#0B1B3A]"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        <div
          className="grid flex-1 grid-cols-3 gap-2.5"
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={6}
          aria-label="Progreso en 3 bloques de la exploración vocacional"
        >
          {MACRO_SEGMENTS.map((seg) => {
            const fillPct =
              step >= seg.steps[1]
                ? 100
                : step === seg.steps[0]
                  ? 55
                  : 0;
            return (
              <div key={seg.id} className="space-y-1">
                <div className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#16A34A] transition-all duration-200"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
                <p className="hidden truncate text-xs font-bold text-[#475569] sm:block">
                  {seg.label}
                </p>
              </div>
            );
          })}
        </div>

        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${
            turno1Triaje === "bloqueo"
              ? "bg-[#F0FDF4] text-[#15803D]"
              : "bg-[#EEF2F8] text-[#0B1B3A]"
          }`}
        >
          {turno1Triaje === "bloqueo" ? "Modo Calma · Sin prisa" : REMAINING_MINS[step]}
        </span>
      </div>

      {/* Lienzo de enfoque centrado (cero distracciones) */}
      <form
        onSubmit={handleFinish}
        className="rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4 text-sm">
          <span className="inline-flex items-center gap-2 font-extrabold text-[#0B1B3A]">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1B3A] text-white">
              <Compass className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
            </span>
            Paso {step} de 6
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-[#15803D]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Sin registro · Tus datos no se guardan
          </span>
        </div>

        {step > 1 && (
          <RumboGuideCompanion
            compact
            mood={
              (turno1Triaje === "bloqueo"
                ? "calm"
                : step === 4
                  ? "celebrating"
                  : step === 6
                    ? "encouraging"
                    : "curious") as CompanionMood
            }
            message={
              step === 2
                ? "Imagina que estás en esta feria escolar. Primero toca la opción que más energía te daría."
                : step === 3
                  ? "¡Buen ritmo! Ahora probemos otra situación práctica para afinar tus intereses."
                  : step === 4
                    ? "¡Ya vas por la mitad! Dime con total sinceridad si delegaste esa tarea porque no te gusta o porque nunca la probaste."
                    : step === 5
                      ? "No pensemos en 20 años: solo imagina una mañana bonita dentro de 2 años."
                      : "¡Último paso! Ajustemos tu ciudad y presupuesto para armar tus 3 caminos reales en soles."
            }
          />
        )}

        {fastClickNotice && (
          <div className="mb-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#475569]">
            Sin apuro: tómate unos segundos en cada escena para que las 3 rutas reflejen tus intereses reales.
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.14, ease: [0.19, 1, 0.22, 1] }}
          >
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                    Paso 1 · Punto de partida
                  </p>
                  <h2 className="mt-1.5 text-2xl font-extrabold leading-tight text-[#0F172A] sm:text-[26px]">
                    ¿Cómo te sientes hoy respecto a elegir qué estudiar?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    No tienes que decidir tu vida hoy. Exploraremos <strong>3 caminos reversibles</strong> con datos oficiales de Perú.
                  </p>
                </div>

                <div
                  className="space-y-3"
                  role="radiogroup"
                  aria-label="Estado inicial frente a la elección"
                >
                  {TURNO1_OPCIONES.map((op, idx) => {
                    const selected = turno1Triaje === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setTurno1Triaje(op.id)}
                        className={`card-tactile flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-left sm:p-5 ${
                          selected
                            ? "border-[#059669] bg-[#ECFDF5]/65"
                            : "border-[#E2E8F0] bg-white hover:border-[#1D4ED8]/60"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <SignalBars level={idx + 1} />
                          <div>
                            <p className="text-sm font-bold text-[#0F172A] sm:text-base">
                              {op.titulo}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                              {op.subtitulo}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <kbd className="hidden rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-1.5 py-0.5 text-[11px] font-bold text-[#64748B] sm:inline-block">
                            {idx + 1}
                          </kbd>
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              selected
                                ? "border-[#059669] bg-[#059669] text-white"
                                : "border-[#CBD5E1] bg-white"
                            }`}
                          >
                            {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {turno1Triaje === "bloqueo" && <RumboGuideCompanion />}

                <ScienceInsightNote
                  badge="Psicología Adolescente"
                  question="¿Por qué empezamos preguntando cómo te sientes?"
                  explanation="La investigación distingue entre 'indecisión por falta de información' y 'bloqueo por presión o ansiedad'. Detectar esto al inicio nos permite adaptar el tono, evitar sobrecarga y proponerte 3 caminos reversibles en vez de un veredicto único."
                  source="Indecisión Vocacional Evolutiva vs. Crónica (IVE/IVC · OCDE PISA 2022)"
                />
              </div>
            )}

            {step === 2 && (
              <SjtScenarioStep
                eyebrow={SJT_1.titulo}
                heading="¿Qué actividad te daría energía y cuál delegarías?"
                contexto={SJT_1.contexto}
                opciones={SJT_1.opciones}
                best={sjt1Best}
                worst={sjt1Worst}
                onSelect={handleSelectSjt1}
                onResetSelection={(role) => {
                  if (role === "best") setSjt1Best(null);
                  else setSjt1Worst(null);
                }}
                onEscapeAutoFill={() => {
                  setSjt1Best("R");
                  setSjt1Worst("C");
                }}
              />
            )}

            {step === 3 && (
              <SjtScenarioStep
                eyebrow={SJT_2.titulo}
                heading="Segundo escenario: 1 rol para liderar y 1 para delegar"
                contexto={SJT_2.contexto}
                opciones={SJT_2.opciones}
                best={sjt2Best}
                worst={sjt2Worst}
                onSelect={handleSelectSjt2}
                onResetSelection={(role) => {
                  if (role === "best") setSjt2Best(null);
                  else setSjt2Worst(null);
                }}
                onEscapeAutoFill={() => {
                  setSjt2Best("I");
                  setSjt2Worst("E");
                }}
                liveConfirmationText={
                  sjt1Best && sjt2Best ? (
                    <>
                      Por tus 2 escenas, te energizan actividades de tipo{" "}
                      <strong>{RIASEC_LABELS[sjt1Best].nombre}</strong> y{" "}
                      <strong>{RIASEC_LABELS[sjt2Best].nombre}</strong>. ¿Te hace sentido? Puedes ajustar cualquier elección arriba antes de seguir.
                    </>
                  ) : undefined
                }
              />
            )}

            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <span className="inline-block rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                    Desinterés real vs. falta de oportunidad
                  </span>
                  <h2 className="mt-2.5 text-2xl font-extrabold leading-tight text-[#0B1B3A] sm:text-[28px]">
                    Sobre la tarea que delegaste ({RIASEC_LABELS[delegatedPole].nombre})…
                  </h2>
                  <p className="mt-2 text-base leading-relaxed text-[#475569]">
                    A veces descartamos un área solo porque nunca tuvimos oportunidad de probarla. Siendo sincero/a, ¿por qué preferiste delegarla?
                  </p>
                </div>

                <div
                  className="space-y-3"
                  role="radiogroup"
                  aria-label="Motivo de descarte"
                >
                  {SONDA_SCCT_OPCIONES.map((op, idx) => {
                    const selected = sondaMotivo === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSondaMotivo(op.id)}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                          selected
                            ? "border-[#0B1B3A] bg-[#EEF2F8]/75"
                            : "border-[#E2E8F0] bg-white hover:border-[#94A3B8]"
                        }`}
                      >
                        <div>
                          <p className="text-base font-extrabold text-[#0B1B3A]">
                            {op.etiqueta}
                          </p>
                          <p className="mt-1 text-sm text-[#475569]">{op.efecto}</p>
                        </div>
                        <kbd className="hidden shrink-0 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 text-xs font-bold text-[#475569] sm:inline-block">
                          {idx + 1}
                        </kbd>
                      </button>
                    );
                  })}
                </div>

                {sondaMotivo === "falta_exposicion" && (
                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-4 text-sm text-[#0F172A]">
                    <img
                      src="/images/noto/plant.webp"
                      alt="Planta creciendo, representando una nueva opción abierta"
                      className="h-10 w-10 shrink-0 object-contain"
                    />
                    <div>
                      <p className="font-extrabold text-[#15803D]">
                        ¡Excelente señal! Sembramos esta opción abierta
                      </p>
                      <p className="mt-1 text-sm text-[#475569]">
                        Al indicar falta de exposición, Rumbo neutraliza la penalización y mantiene abierta la puerta para mostrarte una ruta exploratoria (Plan C).
                      </p>
                    </div>
                  </div>
                )}

                <ScienceInsightNote
                  badge="Teoría SCCT"
                  question="¿Por qué diferenciamos 'no me gusta' de 'nunca lo probé'?"
                  explanation="Según la Teoría Social Cognitiva de Carrera (SCCT), muchos jóvenes en Perú descartan carreras de tecnología, ciencias o industria solo por falta de acceso en el colegio, no por falta de talento. Neutralizar ese sesgo amplía tus horizontes reales."
                  source="Teoría Social Cognitiva de Carrera (SCCT · Lent, Brown & Hackett)"
                />
              </div>
            )}

            {step === 5 && (
              <GuidedStep5
                horizonte2Anios={horizonte2Anios}
                onChangeHorizonte={setHorizonte2Anios}
                notas={notas}
                onChangeNota={(course, grade) =>
                  setNotas((prev) => ({ ...prev, [course]: grade }))
                }
              />
            )}

            {step === 6 && (
              <GuidedStep6
                ciudad={ciudad}
                onChangeCiudad={setCiudad}
                presupuestoMensual={presupuestoMensual}
                onChangePresupuesto={setPresupuestoMensual}
                preferencia={preferencia}
                onChangePreferencia={setPreferencia}
                preocupacion={preocupacion}
                onChangePreocupacion={setPreocupacion}
                presionFamiliar={presionFamiliar}
                onChangePresionFamiliar={setPresionFamiliar}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Barra inferior fija de navegación táctil */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            disabled={step === 1 || isLoading}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="btn-tactile-surface inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </button>

          {step < 6 ? (
            <button
              type="button"
              disabled={!canAdvance}
              onClick={handleNext}
              className="btn-tactile-coral inline-flex items-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
              className="btn-tactile-coral inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Ver mis 3 caminos reversibles
            </button>
          )}
        </div>
      </form>

      {/* Pie contextual ultra-compacto: muestra tus señales acumuladas sin ocupar una columna lateral */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#475569]">
        <span>
          Señales detectadas:{" "}
          <strong className="text-[#0F172A]">
            {[
              sjt1Best ? RIASEC_LABELS[sjt1Best].nombre : null,
              sjt2Best ? RIASEC_LABELS[sjt2Best].nombre : null,
            ]
              .filter(Boolean)
              .join(" + ") || "En exploración"}
          </strong>
        </span>
        <span className="tabular-nums">
          {ciudad} · S/ {presupuestoMensual.toLocaleString("es-PE")}/mes
        </span>
      </div>
    </section>
  );
}
