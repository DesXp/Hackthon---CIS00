"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, X } from "lucide-react";
import type {
  AutoeficaciaScct,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  RiasecKey,
  ValorOcupacional,
} from "@/lib/schemas";
import type { AudienceMode } from "./LandingHero";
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
import { GuidedStepStrengths } from "./GuidedStepStrengths";
import { GuidedStep5, GuidedStep6 } from "./GuidedStepContext";
import { FamilyJourneyLabel, FamilyJourneyNote } from "./FamilyJourneyLabel";
import {
  AgentTurnBubble,
  TurnDots,
} from "@/components/rumbo/AgentTurnBubble";
import { buildGuidanceSnapshot } from "@/hooks/useGuidanceContext";
import { useStudentMemory } from "@/hooks/useStudentMemory";
import {
  extractSafeFreeTokens,
  interestIdToLabel,
  interestLabelToId,
  skillIdToLabel,
  skillLabelToId,
} from "@/lib/student-memory";

interface GuidedFlowProps {
  audience: AudienceMode;
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus?: () => void;
  isLoading: boolean;
  isAgentOpen?: boolean;
}

const TRIAJE_NOTO: Record<"descubrir" | "comparar" | "bloqueo", { src: string; alt: string }> = {
  descubrir: { src: "/images/noto/globe.webp", alt: "Explorar caminos" },
  comparar: { src: "/images/noto/thinking.webp", alt: "Comparar ideas" },
  bloqueo: { src: "/images/noto/relieved.webp", alt: "Ir con calma" },
};

export function GuidedFlow({
  audience,
  onSubmit,
  onExitFocus,
  isLoading,
  isAgentOpen = false,
}: GuidedFlowProps) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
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
  const [autoeficaciaScct, setAutoeficaciaScct] = useState<AutoeficaciaScct>({});
  const [valorOcupacional, setValorOcupacional] = useState<ValorOcupacional | undefined>(
    undefined
  );
  const [fortalezasSeleccionadas, setFortalezasSeleccionadas] = useState<string[]>([]);
  const [interesesSeleccionados, setInteresesSeleccionados] = useState<string[]>([]);
  const [horizonte2Anios, setHorizonte2Anios] = useState<string>("");
  const [notas, setNotas] = useState<Partial<Record<MineduCourse, MineduGrade>>>({});
  const [ciudad, setCiudad] = useState<string>("Lima");
  const [presupuestoMensual, setPresupuestoMensual] = useState<number>(800);
  const [preferencia, setPreferencia] = useState<string>(PREFERENCIAS_CHIPS[6]);
  const [preocupacion, setPreocupacion] = useState<string>(PREOCUPACIONES_CHIPS[0]);
  const [presionFamiliar, setPresionFamiliar] = useState<boolean>(false);
  const [triajeConfirmed, setTriajeConfirmed] = useState<boolean>(false);
  const [sondaConfirmed, setSondaConfirmed] = useState<boolean>(false);
  const [ciudadConfirmed, setCiudadConfirmed] = useState<boolean>(false);
  const [presupuestoConfirmed, setPresupuestoConfirmed] = useState<boolean>(false);
  const [preferenciaConfirmed, setPreferenciaConfirmed] = useState<boolean>(false);
  const [preocupacionConfirmed, setPreocupacionConfirmed] = useState<boolean>(false);
  const [fastClickNotice, setFastClickNotice] = useState<boolean>(false);
  const lastStepChangeRef = React.useRef<number>(0);
  const { memory: studentMemory, patchMemory } = useStudentMemory();

  // Sincronización viva: si el estudiante contó ciudad, presupuesto, intereses o fortalezas
  // en el chatbot o en #evidencia, los pre-cargamos aquí como datos confirmados (siempre editables).
  useEffect(() => {
    if (studentMemory.ciudad && !ciudadConfirmed) {
      setCiudad(studentMemory.ciudad);
      setCiudadConfirmed(true);
    }
    if (studentMemory.presupuestoMensual !== undefined && !presupuestoConfirmed) {
      setPresupuestoMensual(studentMemory.presupuestoMensual);
      setPresupuestoConfirmed(true);
    }
    if (studentMemory.triaje && !triajeConfirmed) {
      setTurno1Triaje(studentMemory.triaje);
      setTriajeConfirmed(true);
    }
    if (studentMemory.presionFamiliar) {
      setPresionFamiliar(true);
    }
    if (studentMemory.interesesIds.length > 0 && interesesSeleccionados.length === 0) {
      setInteresesSeleccionados(
        studentMemory.interesesIds.map(interestIdToLabel).slice(0, 3)
      );
    }
    if (studentMemory.fortalezasIds.length > 0 && fortalezasSeleccionadas.length === 0) {
      setFortalezasSeleccionadas(
        studentMemory.fortalezasIds.map(skillIdToLabel).slice(0, 3)
      );
    }
  }, [
    studentMemory.updatedAt,
    studentMemory.ciudad,
    studentMemory.presupuestoMensual,
    studentMemory.triaje,
    studentMemory.presionFamiliar,
    studentMemory.interesesIds,
    studentMemory.fortalezasIds,
    ciudadConfirmed,
    presupuestoConfirmed,
    triajeConfirmed,
    interesesSeleccionados.length,
    fortalezasSeleccionadas.length,
  ]);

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
        if (option) {
          setTurno1Triaje(option.id);
          setTriajeConfirmed(true);
          patchMemory({ triaje: option.id });
        }
      } else if (step === 4 && ["1", "2", "3"].includes(ev.key)) {
        const option = SONDA_SCCT_OPCIONES[Number(ev.key) - 1];
        if (option) {
          setSondaMotivo(option.id);
          setSondaConfirmed(true);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step, patchMemory]);

  function handleNext() {
    const now = Date.now();
    setFastClickNotice(
      lastStepChangeRef.current > 0 && now - lastStepChangeRef.current < 900
    );
    lastStepChangeRef.current = now;
    if (step === 1) setTriajeConfirmed(true);
    if (step === 4) setSondaConfirmed(true);
    setDirection(1);
    setStep((s) => Math.min(6, s + 1));
  }

  function jumpToStep(target: number) {
    setDirection(target < step ? -1 : 1);
    setStep(target);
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

  function toggleSelection(
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setter((prev) => {
      if (prev.includes(item)) return prev.filter((x) => x !== item);
      if (prev.length >= 3) return prev;
      return [...prev, item];
    });
  }

  function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    const hasAutoeficacia = Object.keys(autoeficaciaScct).length > 0;
    const horizonteTokens = extractSafeFreeTokens(horizonte2Anios, { minLen: 3, maxLen: 60, maxItems: 7 });
    const interesesLibres = Array.from(new Set([...interesesSeleccionados, ...horizonteTokens]))
      .map((item) => item.slice(0, 60))
      .slice(0, 10);

    onSubmit({
      modo: "conversacional",
      turno1Triaje,
      sjt1: sjt1Best && sjt1Worst ? { best: sjt1Best, worst: sjt1Worst } : undefined,
      sjt2: sjt2Best && sjt2Worst ? { best: sjt2Best, worst: sjt2Worst } : undefined,
      sondaScct: { polo: delegatedPole, motivo: sondaMotivo },
      autoeficaciaScct: hasAutoeficacia ? autoeficaciaScct : undefined,
      valorOcupacional,
      horizonte2Anios: horizonte2Anios.trim().slice(0, 300),
      interesesLibres,
      fortalezasLibres: fortalezasSeleccionadas.map((item) => item.slice(0, 60)).slice(0, 10),
      notas,
      contexto: {
        ciudad: ciudad.slice(0, 60),
        presupuestoMensual: Math.min(10000, Math.max(0, Math.round(presupuestoMensual))),
        preferencia: preferencia.slice(0, 120),
        preocupacion: preocupacion.slice(0, 220),
        presionFamiliar,
      },
    });
  }

  const agentMessage: Record<number, React.ReactNode> = {
    1: "Hola, soy tu guía. ¿Cómo te sientes hoy con elegir qué estudiar?",
    2: "Imagina la feria de tu colegio. Faltan manos: ¿qué agarras tú y qué le pasas a otro?",
    3: "Ahora un reto de agua en tu barrio. ¿Qué rol tomas y cuál delegas?",
    4: `Pasaste de ${RIASEC_LABELS[delegatedPole].nombre.split("/")[0].trim()}. Cuéntame por qué y qué fortalezas sientes que ya tienes.`,
    5: "¿Qué temas te despiertan más curiosidad y cómo te imaginas en 2 años?",
    6: "Última: ¿desde dónde estudiarías y cuánto pueden pagar al mes en casa?",
  };

  useEffect(() => {
    const energyPoles = [sjt1Best, sjt2Best]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const delegatePoles = [sjt1Worst, sjt2Worst]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const snapshot = buildGuidanceSnapshot({
      step,
      triaje: triajeConfirmed ? turno1Triaje : undefined,
      energyPoles,
      delegatePoles,
      delegatedLabel: RIASEC_LABELS[delegatedPole].nombre.split("/")[0].trim(),
      sondaMotivo: sondaConfirmed ? sondaMotivo : undefined,
      sondaMotivoLabel: sondaConfirmed
        ? SONDA_SCCT_OPCIONES.find((o) => o.id === sondaMotivo)?.etiqueta
        : undefined,
      fortalezasSeleccionadas,
      interesesSeleccionados,
      valorOcupacional,
      horizonte2Anios,
      ciudad: ciudadConfirmed ? ciudad : undefined,
      presupuestoMensual: presupuestoConfirmed ? presupuestoMensual : undefined,
      preferencia: preferenciaConfirmed ? preferencia : undefined,
      preocupacion: preocupacionConfirmed ? preocupacion : undefined,
      presionFamiliar,
    });
    window.dispatchEvent(new CustomEvent("rumbo:guidance-context", { detail: snapshot }));
  }, [step, turno1Triaje, triajeConfirmed, sjt1Best, sjt1Worst, sjt2Best, sjt2Worst, delegatedPole, sondaMotivo, sondaConfirmed, fortalezasSeleccionadas, interesesSeleccionados, valorOcupacional, horizonte2Anios, ciudad, ciudadConfirmed, presupuestoMensual, presupuestoConfirmed, preferencia, preferenciaConfirmed, preocupacion, preocupacionConfirmed, presionFamiliar]);

  useEffect(() => {
    return () => {
      window.dispatchEvent(new CustomEvent("rumbo:guidance-context", { detail: null }));
    };
  }, []);

  const showSideBubble = step === 1 || step === 4;
  const sideBubbleAsideLayout = showSideBubble && !isAgentOpen;
  const sideBubble =
    step === 1 && turno1Triaje === "bloqueo"
      ? {
          notoSrc: "/images/noto/green-heart.webp",
          notoAlt: "Acompañamiento sin presión",
          eyebrow: "Sin presión",
          text: "No tienes que decidir hoy. Vamos a tu ritmo y verás 3 caminos reversibles sin compromisos.",
        }
      : step === 1
        ? {
            notoSrc: "/images/noto/green-heart.webp",
            notoAlt: "Exploración libre",
            eyebrow: "Sin compromisos",
            text: "No hay respuestas correctas ni malas. En 4–5 minutos cruzamos tus intereses y fortalezas con 40 opciones reales de Perú.",
          }
        : {
            notoSrc: "/images/noto/clap.webp",
            notoAlt: "Buen avance",
            eyebrow: "¡Vas por la mitad!",
            text: "Diferenciar entre lo que no te gusta y lo que nunca probaste evita descartar grandes carreras por error.",
          };

  return (
    <section
      aria-label="Conversación de orientación vocacional"
      className="mx-auto w-full max-w-7xl"
    >
      <div className="mb-4 flex items-center gap-3">
        {onExitFocus && (
          <button
            type="button"
            onClick={onExitFocus}
            aria-label="Salir y volver al inicio"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[#475569] transition-colors hover:bg-[#EEF2F8] hover:text-[#0B1B3A]"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <TurnDots step={step} onStepClick={jumpToStep} />
        <span className="shrink-0 text-xs font-semibold tabular-nums text-[#0B1B3A]">
          Paso {step} de 6
        </span>
        {audience === "familia" && (
          <FamilyJourneyLabel />
        )}
      </div>

      <div
        className={
          sideBubbleAsideLayout
            ? "grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center"
            : "space-y-4"
        }
      >
        <form
          onSubmit={handleFinish}
          className={`rounded-[20px] border border-[#E2E8F0] bg-white p-5 shadow-[0_6px_24px_-8px_rgba(11,27,58,0.08)] sm:p-6 ${
            sideBubbleAsideLayout ? "lg:col-span-8" : ""
          }`}
        >
        <AgentTurnBubble turnKey={step} message={agentMessage[step]} />

        {step === 1 && <FamilyJourneyNote audience={audience} />}

        {fastClickNotice && (
          <div className="mb-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#475569]">
            Sin apuro: tómate unos segundos en cada escena para que las 3 rutas reflejen tus intereses reales.
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduceMotion ? false : { opacity: 0, x: direction * 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: direction * -18 }}
            transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
          >
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-[#475569]">
                  No tienes que decidir tu vida hoy. Armaremos <strong>3 caminos reversibles</strong> con datos reales de Perú.
                </p>

                <div
                  className="space-y-3"
                  role="radiogroup"
                  aria-label="Estado inicial frente a la elección"
                >
                  {TURNO1_OPCIONES.map((op) => {
                    const selected = turno1Triaje === op.id;
                    const noto = TRIAJE_NOTO[op.id];
                    return (
                      <button
                        key={op.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setTurno1Triaje(op.id);
                          setTriajeConfirmed(true);
                          patchMemory({ triaje: op.id });
                        }}
                        className={`card-tactile flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left sm:p-5 ${
                          selected
                            ? "border-[#16A34A] bg-[#F0FDF4]/70"
                            : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]/50"
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={noto.src}
                            alt={noto.alt}
                            className="h-10 w-10 shrink-0 object-contain"
                          />
                          <div>
                            <p className="text-sm font-extrabold text-[#0F172A] sm:text-base">
                              {op.titulo}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#475569] sm:text-sm">
                              {op.subtitulo}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#16A34A] bg-[#16A34A] text-white"
                              : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {selected && <CheckCircle2 className="h-4 w-4" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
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
              <GuidedStepStrengths
                sondaMotivo={sondaMotivo}
                onChangeSondaMotivo={(m) => { setSondaMotivo(m); setSondaConfirmed(true); }}
                fortalezasSeleccionadas={fortalezasSeleccionadas}
                onToggleFortaleza={(fortaleza) => {
                  toggleSelection(fortaleza, setFortalezasSeleccionadas);
                  const id = skillLabelToId(fortaleza);
                  if (id && !fortalezasSeleccionadas.includes(fortaleza)) patchMemory({ fortalezasIds: [id] });
                }}
                autoeficaciaScct={autoeficaciaScct}
                onChangeAutoeficacia={(key, value) =>
                  setAutoeficaciaScct((prev) => ({ ...prev, [key]: value }))
                }
              />
            )}

            {step === 5 && (
              <GuidedStep5
                interesesSeleccionados={interesesSeleccionados}
                onToggleInteres={(interes) => {
                  toggleSelection(interes, setInteresesSeleccionados);
                  const id = interestLabelToId(interes);
                  if (id && !interesesSeleccionados.includes(interes)) patchMemory({ interesesIds: [id] });
                }}
                horizonte2Anios={horizonte2Anios}
                onChangeHorizonte={setHorizonte2Anios}
                valorOcupacional={valorOcupacional}
                onChangeValorOcupacional={setValorOcupacional}
                notas={notas}
                onChangeNota={(course, grade) =>
                  setNotas((prev) => ({ ...prev, [course]: grade }))
                }
              />
            )}

            {step === 6 && (
              <GuidedStep6
                ciudad={ciudad}
                onChangeCiudad={(c) => { setCiudad(c); setCiudadConfirmed(true); patchMemory({ ciudad: c }); }}
                presupuestoMensual={presupuestoMensual}
                onChangePresupuesto={(p) => { setPresupuestoMensual(p); setPresupuestoConfirmed(true); patchMemory({ presupuestoMensual: p }); }}
                preferencia={preferencia}
                onChangePreferencia={(pref) => { setPreferencia(pref); setPreferenciaConfirmed(true); }}
                preocupacion={preocupacion}
                onChangePreocupacion={(worry) => { setPreocupacion(worry); setPreocupacionConfirmed(true); }}
                presionFamiliar={presionFamiliar}
                onChangePresionFamiliar={(pf) => { setPresionFamiliar(pf); patchMemory({ presionFamiliar: pf || undefined }); }}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Barra inferior fija de navegación táctil */}
        <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#E2E8F0] pt-5">
          <button
            type="button"
            disabled={step === 1 || isLoading}
            onClick={() => jumpToStep(Math.max(1, step - 1))}
            className="btn-tactile-surface inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Anterior
          </button>

          {step < 6 ? (
            <button
              key="btn-next-step"
              type="button"
              disabled={!canAdvance}
              onClick={handleNext}
              className="btn-tactile-coral inline-flex min-h-11 items-center gap-1.5 rounded-xl px-6 py-2.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              key="btn-submit-guidance"
              type="submit"
              disabled={isLoading}
              className="btn-tactile-coral inline-flex min-h-11 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Ver mis 3 caminos reversibles
            </button>
          )}
        </div>
      </form>

      {/* Nota contextual: centrada al costado derecho cuando el chat está cerrado, o integrada debajo si el chat ocupa la derecha */}
      {showSideBubble && (
        <aside
          aria-live="polite"
          className={`relative rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4]/85 p-5 shadow-sm ${
            sideBubbleAsideLayout ? "min-h-[120px] lg:col-span-4 lg:self-center" : ""
          }`}
        >
          <div className="flex items-start gap-3.5">
            <img
              src={sideBubble.notoSrc}
              alt={sideBubble.notoAlt}
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                {sideBubble.eyebrow}
              </p>
              <p className="mt-1 text-sm font-normal leading-relaxed text-[#0B1B3A]">
                {sideBubble.text}
              </p>
            </div>
          </div>
        </aside>
      )}
      </div>
    </section>
  );
}
