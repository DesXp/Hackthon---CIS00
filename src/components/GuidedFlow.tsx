"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  X,
} from "lucide-react";
import type {
  AutoeficaciaScct,
  MineduCourse,
  MineduGrade,
  OrientarInput,
  RiasecKey,
  ValorOcupacional,
} from "@/lib/schemas";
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
import { ScctSelfEfficacyMini } from "@/components/rumbo/ScctSelfEfficacyMini";
import {
  AgentTurnBubble,
  LiveCompassMini,
  TurnDots,
  type AgentDiscovery,
} from "@/components/rumbo/AgentTurnBubble";
import { buildGuidanceSnapshot } from "@/hooks/useGuidanceContext";

interface GuidedFlowProps {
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
  const [horizonte2Anios, setHorizonte2Anios] = useState<string>("");
  const [notas, setNotas] = useState<Partial<Record<MineduCourse, MineduGrade>>>({});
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

  function handleFinish(e: React.FormEvent) {
    e.preventDefault();
    const hasAutoeficacia = Object.keys(autoeficaciaScct).length > 0;
    onSubmit({
      modo: "conversacional",
      turno1Triaje,
      sjt1: sjt1Best && sjt1Worst ? { best: sjt1Best, worst: sjt1Worst } : undefined,
      sjt2: sjt2Best && sjt2Worst ? { best: sjt2Best, worst: sjt2Worst } : undefined,
      sondaScct: { polo: delegatedPole, motivo: sondaMotivo },
      autoeficaciaScct: hasAutoeficacia ? autoeficaciaScct : undefined,
      valorOcupacional,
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

  const agentMessage: Record<number, React.ReactNode> = {
    1: "Hola, soy tu guía. ¿Cómo te sientes hoy con elegir qué estudiar?",
    2: "Imagina la feria de tu colegio. Faltan manos: ¿qué agarras tú y qué le pasas a otro?",
    3: "Ahora un reto de agua en tu barrio. ¿Qué rol tomas y cuál delegas?",
    4: `Pasaste de ${RIASEC_LABELS[delegatedPole].nombre.split("/")[0].trim()}. ¿Nunca lo probaste o de verdad no te gusta?`,
    5: "Imagina un martes dentro de 2 años. ¿Qué estás haciendo?",
    6: "Última: ¿desde dónde estudiarías y cuánto pueden pagar al mes en casa?",
  };

  const discovery: AgentDiscovery | null =
    step === 3 && sjt1Best
      ? {
          notoSrc: "/images/noto/fire.webp",
          notoAlt: "Energía",
          text: `Te energiza: ${RIASEC_LABELS[sjt1Best].eje.toLowerCase()}`,
        }
      : step === 4 && sjt2Best
        ? {
            notoSrc: "/images/noto/lightbulb.webp",
            notoAlt: "Idea",
            text: `También te mueve: ${RIASEC_LABELS[sjt2Best].eje.toLowerCase()}`,
          }
        : step >= 5 && sondaMotivo === "falta_exposicion"
          ? {
              notoSrc: "/images/noto/plant.webp",
              notoAlt: "Mente abierta",
              text: "Dejamos un área abierta para explorar",
            }
          : null;

  const activeCompassPoles = useMemo(() => {
    const poles: RiasecKey[] = [];
    if (sjt1Best) poles.push(sjt1Best);
    if (sjt2Best) poles.push(sjt2Best);
    if (step >= 4 && sondaMotivo === "falta_exposicion" && !poles.includes(delegatedPole)) {
      poles.push(delegatedPole);
    }
    return poles;
  }, [sjt1Best, sjt2Best, step, sondaMotivo, delegatedPole]);

  useEffect(() => {
    const energyPoles = [sjt1Best, sjt2Best]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const delegatePoles = [sjt1Worst, sjt2Worst]
      .filter((pole): pole is RiasecKey => Boolean(pole))
      .map((pole) => RIASEC_LABELS[pole].nombre);
    const snapshot = buildGuidanceSnapshot({
      step,
      triaje: turno1Triaje,
      energyPoles,
      delegatePoles,
      delegatedLabel: RIASEC_LABELS[delegatedPole].nombre.split("/")[0].trim(),
      sondaMotivo,
      sondaMotivoLabel:
        SONDA_SCCT_OPCIONES.find((o) => o.id === sondaMotivo)?.etiqueta ?? "sin responder",
      valorOcupacional,
      horizonte2Anios,
      ciudad,
      presupuestoMensual,
      preferencia,
      preocupacion,
      presionFamiliar,
    });
    window.dispatchEvent(new CustomEvent("rumbo:guidance-context", { detail: snapshot }));
  }, [step, turno1Triaje, sjt1Best, sjt1Worst, sjt2Best, sjt2Worst, delegatedPole, sondaMotivo, valorOcupacional, horizonte2Anios, ciudad, presupuestoMensual, preferencia, preocupacion, presionFamiliar]);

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
            text: "No hay respuestas correctas ni malas. En 3 minutos cruzamos tus intereses con las 40 opciones reales de Perú.",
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
        <LiveCompassMini activePoles={activeCompassPoles} />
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
        <AgentTurnBubble turnKey={step} message={agentMessage[step]} discovery={discovery} />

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
                        onClick={() => setTurno1Triaje(op.id)}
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
              <div className="space-y-4">
                <p className="text-sm text-[#475569]">
                  A veces descartamos un área solo porque nunca tuvimos oportunidad de probarla.
                </p>

                <div
                  className="space-y-3"
                  role="radiogroup"
                  aria-label="Motivo de descarte"
                >
                  {SONDA_SCCT_OPCIONES.map((op) => {
                    const selected = sondaMotivo === op.id;
                    return (
                      <button
                        key={op.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSondaMotivo(op.id)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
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
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                            selected
                              ? "border-[#0B1B3A] bg-[#0B1B3A] text-white"
                              : "border-[#CBD5E1] bg-white"
                          }`}
                        >
                          {selected && <CheckCircle2 className="h-4 w-4" />}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {sondaMotivo === "falta_exposicion" && (
                  <div className="flex items-center gap-3 rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] px-4 py-3 text-sm font-bold text-[#15803D]">
                    <img
                      src="/images/noto/plant.webp"
                      alt="Opción abierta"
                      className="h-8 w-8 shrink-0 object-contain"
                    />
                    <span>
                      ¡Genial! No descartaremos esta área; la dejaremos abierta como opción exploratoria.
                    </span>
                  </div>
                )}

                <details className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <summary className="cursor-pointer text-sm font-extrabold text-[#0B1B3A]">
                    ¿Quieres afinar más tu perfil de habilidades? (Opcional)
                  </summary>
                  <div className="mt-4">
                    <ScctSelfEfficacyMini
                      values={autoeficaciaScct}
                      onChange={(key, value) =>
                        setAutoeficaciaScct((prev) => ({ ...prev, [key]: value }))
                      }
                    />
                  </div>
                </details>
              </div>
            )}

            {step === 5 && (
              <GuidedStep5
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
