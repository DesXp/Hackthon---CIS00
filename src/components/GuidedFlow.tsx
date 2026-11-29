"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { MineduCourse, MineduGrade, OrientarInput, RiasecKey } from "@/lib/schemas";
import {
  CIUDADES_PERU,
  EFT_INSPIRACION_CHIPS,
  MINEDU_COURSES,
  MINEDU_GRADES,
  PREFERENCIAS_CHIPS,
  PREOCUPACIONES_CHIPS,
  RIASEC_LABELS,
  SJT_1,
  SJT_2,
  SONDA_SCCT_OPCIONES,
  TURNO1_OPCIONES,
} from "@/lib/sjt-content";

interface GuidedFlowProps {
  onSubmit: (payload: OrientarInput) => void;
  isLoading: boolean;
}

export function GuidedFlow({ onSubmit, isLoading }: GuidedFlowProps) {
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
  const [lastStepChangeAt, setLastStepChangeAt] = useState<number>(() => Date.now());

  const delegatedPole: RiasecKey = useMemo(() => {
    return sjt1Worst ?? sjt2Worst ?? "C";
  }, [sjt1Worst, sjt2Worst]);

  const canAdvance = useMemo(() => {
    if (step === 2) return Boolean(sjt1Best && sjt1Worst && sjt1Best !== sjt1Worst);
    if (step === 3) return Boolean(sjt2Best && sjt2Worst && sjt2Best !== sjt2Worst);
    return true;
  }, [step, sjt1Best, sjt1Worst, sjt2Best, sjt2Worst]);

  function handleNext() {
    const now = Date.now();
    if (now - lastStepChangeAt < 1200) {
      setFastClickNotice(true);
    } else {
      setFastClickNotice(false);
    }
    setLastStepChangeAt(now);
    setStep((s) => Math.min(6, s + 1));
  }

  function handleEscapeAutoFill() {
    if (step === 2) {
      setSjt1Best("R");
      setSjt1Worst("C");
    } else if (step === 3) {
      setSjt2Best("I");
      setSjt2Worst("E");
    } else if (step === 5 && !horizonte2Anios.trim()) {
      setHorizonte2Anios(EFT_INSPIRACION_CHIPS[0]);
    }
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
    const payload: OrientarInput = {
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
    };
    onSubmit(payload);
  }

  const progressPct = Math.round((step / 6) * 100);

  return (
    <section
      aria-label="Diagnóstico conversacional guiado de 6 turnos"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      {/* Columna principal: Flujo guiado de 6 turnos */}
      <form
        onSubmit={handleFinish}
        className="rounded-2xl border border-[#E4DED4] bg-white p-5 shadow-xs sm:p-7 lg:col-span-8"
      >
        {/* Barra de progreso y turno */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#4A5A68]">
            <span>Paso {step} de 6 · Exploración guiada</span>
            <span>{progressPct}%</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[#F2EFE9]"
            role="progressbar"
            aria-valuenow={step}
            aria-valuemin={1}
            aria-valuemax={6}
            aria-label="Progreso de los 6 turnos de orientación"
          >
            <div
              className="h-full rounded-full bg-[#0F5C5C] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {fastClickNotice && (
          <div className="mb-4 rounded-xl border border-[#E4DED4] bg-[#FAF8F4] px-4 py-2.5 text-xs text-[#4A5A68]">
            Sin apuro: tómate unos segundos en cada escena para que las 3 rutas reflejen tus intereses reales.
          </div>
        )}

        {/* TURNO 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-[#16202A] sm:text-2xl">
                ¿Cómo te sientes hoy respecto a elegir qué estudiar?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">
                En 5 minutos exploraremos <strong>3 caminos reversibles</strong> usando datos oficiales de 40 carreras y programas técnicos en Perú. No tienes que decidir tu vida hoy.
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Estado inicial frente a la elección">
              {TURNO1_OPCIONES.map((op) => {
                const selected = turno1Triaje === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTurno1Triaje(op.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-[#0F5C5C] bg-[#E6F2F1]/70 shadow-xs"
                        : "border-[#E4DED4] bg-[#FAF8F4]/60 hover:border-[#0F5C5C]/50 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-[#16202A] sm:text-base">
                          {op.titulo}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#4A5A68] sm:text-sm">
                          {op.subtitulo}
                        </p>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? "border-[#0F5C5C] bg-[#0F5C5C] text-white"
                            : "border-[#C7C0B5] bg-white"
                        }`}
                      >
                        {selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {turno1Triaje === "bloqueo" && (
              <div className="rounded-xl border border-[#246B4C]/30 bg-[#E9F5EF] p-4 text-sm text-[#16202A]">
                <p className="font-semibold text-[#246B4C]">Modo Calma activado</p>
                <p className="mt-1 text-xs leading-relaxed text-[#2D4439]">
                  Casi 4 de cada 10 adolescentes (39%, OCDE) sienten lo mismo. Iremos paso a paso y, al final, recibirás opciones pequeñas y gratuitas para probar sin compromiso.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TURNO 2: SJT #1 */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                {SJT_1.titulo}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">
                ¿Qué actividad te daría energía y cuál delegarías?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">{SJT_1.contexto}</p>
            </div>

            <div className="space-y-3">
              {SJT_1.opciones.map((op) => {
                const isBest = sjt1Best === op.polo;
                const isWorst = sjt1Worst === op.polo;
                return (
                  <div
                    key={op.polo}
                    className={`rounded-xl border p-4 transition-all ${
                      isBest
                        ? "border-[#0F5C5C] bg-[#E6F2F1]/60"
                        : isWorst
                          ? "border-[#C86432]/60 bg-[#FDF1EA]/70"
                          : "border-[#E4DED4] bg-[#FAF8F4]/50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#16202A]">{op.etiqueta}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A5A68]">{op.descripcion}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectSjt1(op.polo, "best")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isBest
                            ? "bg-[#0F5C5C] text-white"
                            : "border border-[#D5CEC3] bg-white text-[#16202A] hover:border-[#0F5C5C]"
                        }`}
                      >
                        + Me daría más energía
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSjt1(op.polo, "worst")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isWorst
                            ? "bg-[#C86432] text-white"
                            : "border border-[#D5CEC3] bg-white text-[#4A5A68] hover:border-[#C86432]"
                        }`}
                      >
                        − Preferiría delegarla
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleEscapeAutoFill}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C5C] underline-offset-2 hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              No sé por dónde empezar (marcar una opción guía para editar)
            </button>
          </div>
        )}

        {/* TURNO 3: SJT #2 + Mini-síntesis */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                {SJT_2.titulo}
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">
                Segundo escenario: elige 1 rol para liderar y 1 para delegar
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">{SJT_2.contexto}</p>
            </div>

            <div className="space-y-3">
              {SJT_2.opciones.map((op) => {
                const isBest = sjt2Best === op.polo;
                const isWorst = sjt2Worst === op.polo;
                return (
                  <div
                    key={op.polo}
                    className={`rounded-xl border p-4 transition-all ${
                      isBest
                        ? "border-[#0F5C5C] bg-[#E6F2F1]/60"
                        : isWorst
                          ? "border-[#C86432]/60 bg-[#FDF1EA]/70"
                          : "border-[#E4DED4] bg-[#FAF8F4]/50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#16202A]">{op.etiqueta}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4A5A68]">{op.descripcion}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectSjt2(op.polo, "best")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isBest
                            ? "bg-[#0F5C5C] text-white"
                            : "border border-[#D5CEC3] bg-white text-[#16202A] hover:border-[#0F5C5C]"
                        }`}
                      >
                        + Me daría más energía
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectSjt2(op.polo, "worst")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          isWorst
                            ? "bg-[#C86432] text-white"
                            : "border border-[#D5CEC3] bg-white text-[#4A5A68] hover:border-[#C86432]"
                        }`}
                      >
                        − Preferiría delegarla
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {sjt1Best && sjt2Best && (
              <div className="rounded-xl border border-[#0F5C5C]/25 bg-[#E6F2F1]/55 p-4 text-sm text-[#16202A]">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                  Confirmación en vivo (sin caja negra)
                </p>
                <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                  Por tus 2 escenas, te energizan actividades de tipo{" "}
                  <strong>{RIASEC_LABELS[sjt1Best].nombre}</strong> y{" "}
                  <strong>{RIASEC_LABELS[sjt2Best].nombre}</strong>. ¿Te hace sentido? Si quieres cambiar algo, toca otra opción arriba antes de seguir.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleEscapeAutoFill}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F5C5C] underline-offset-2 hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              No sé por dónde empezar (marcar una opción guía para editar)
            </button>
          </div>
        )}

        {/* TURNO 4: Sonda SCCT */}
        {step === 4 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                Diferenciar desinterés real vs. falta de oportunidad
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">
                Sobre la tarea que delegaste ({RIASEC_LABELS[delegatedPole].nombre})…
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">
                A veces descartamos un área no porque no nos guste, sino porque nunca la probamos bien. Siendo sincero/a, ¿por qué preferiste delegarla?
              </p>
            </div>

            <div className="space-y-3" role="radiogroup" aria-label="Motivo de descarte SCCT">
              {SONDA_SCCT_OPCIONES.map((op) => {
                const selected = sondaMotivo === op.id;
                return (
                  <button
                    key={op.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setSondaMotivo(op.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-[#0F5C5C] bg-[#E6F2F1]/70"
                        : "border-[#E4DED4] bg-[#FAF8F4]/50 hover:border-[#0F5C5C]/50"
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#16202A]">{op.etiqueta}</p>
                    <p className="mt-1 text-xs text-[#4A5A68]">{op.efecto}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TURNO 5: Horizonte a 2 años (EFT) + Notas MINEDU */}
        {step === 5 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                Horizonte cercano (2 años) + Fortalezas escolares
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">
                Imagina una mañana concreta dentro de 2 años
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">
                En vez de preguntarte por los próximos 20 años: ¿qué problema real te gustaría estar resolviendo una mañana cualquiera? Toca un chip o escribe 1 frase corta.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {EFT_INSPIRACION_CHIPS.map((chip) => {
                const active = horizonte2Anios === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setHorizonte2Anios(chip)}
                    className={`rounded-lg border px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? "border-[#0F5C5C] bg-[#0F5C5C] text-white"
                        : "border-[#E4DED4] bg-[#FAF8F4] text-[#16202A] hover:border-[#0F5C5C]"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="horizonte-input"
                className="block text-xs font-semibold text-[#16202A]"
              >
                Tu idea o pasiones (opcional — no escribas tu nombre, DNI ni colegio)
              </label>
              <textarea
                id="horizonte-input"
                rows={2}
                maxLength={300}
                value={horizonte2Anios}
                onChange={(e) => setHorizonte2Anios(e.target.value)}
                placeholder="Ej. Me atraen los videojuegos, diseñar cosas digitales o investigar sobre naturaleza..."
                className="mt-1.5 w-full rounded-xl border border-[#D5CEC3] bg-[#FAF8F4]/50 px-3.5 py-2.5 text-sm text-[#16202A] placeholder:text-[#7A8894] focus:border-[#0F5C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F5C5C]/20"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                <span>Protegido con PII Shield Pre-LLM</span>
                <span>{horizonte2Anios.length}/300</span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#16202A]">
                Notas escolares referenciales (escala MINEDU AD / A / B / C)
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MINEDU_COURSES.map((course) => {
                  const current = notas[course] ?? "B";
                  const selectId = `nota-${course.replace(/\s+/g, "-").toLowerCase()}`;
                  return (
                    <div
                      key={course}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#E4DED4] bg-[#FAF8F4]/60 px-3 py-2"
                    >
                      <label htmlFor={selectId} className="text-xs font-medium text-[#16202A]">
                        {course}
                      </label>
                      <select
                        id={selectId}
                        value={current}
                        onChange={(e) =>
                          setNotas((prev) => ({
                            ...prev,
                            [course]: e.target.value as MineduGrade,
                          }))
                        }
                        className="rounded-lg border border-[#D5CEC3] bg-white px-2 py-1 text-xs font-semibold text-[#0F5C5C] focus:border-[#0F5C5C] focus:outline-none"
                      >
                        {MINEDU_GRADES.map((g) => (
                          <option key={g.valor} value={g.valor}>
                            {g.texto}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TURNO 6: Realidad económica, región y familia */}
        {step === 6 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0F5C5C]">
                Último paso · Realidad familiar y económica
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#16202A] sm:text-2xl">
                Ajustemos las 3 rutas a tu ciudad y bolsillo real
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">
                En el catálogo oficial, 33 de las 40 opciones tienen alternativa pública (S/ 0). Esto nos ayuda a mostrarte opciones viables y preparar tu Ficha Modo Familia.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ciudad-select" className="block text-xs font-semibold text-[#16202A]">
                  Ciudad o región
                </label>
                <select
                  id="ciudad-select"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D5CEC3] bg-white px-3 py-2.5 text-sm text-[#16202A] focus:border-[#0F5C5C] focus:outline-none"
                >
                  {CIUDADES_PERU.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="presupuesto-range"
                  className="flex items-center justify-between text-xs font-semibold text-[#16202A]"
                >
                  <span>Presupuesto mensual referencial</span>
                  <span className="font-bold text-[#0F5C5C]">S/ {presupuestoMensual}/mes</span>
                </label>
                <input
                  id="presupuesto-range"
                  type="range"
                  min={0}
                  max={2500}
                  step={100}
                  value={presupuestoMensual}
                  onChange={(e) => setPresupuestoMensual(Number(e.target.value))}
                  className="mt-3 w-full accent-[#0F5C5C]"
                />
                <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                  <span>S/ 0 (Pública)</span>
                  <span>S/ 900</span>
                  <span>S/ 2,500</span>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold text-[#16202A]">
                ¿Qué prioridad pesa más hoy?
              </p>
              <div className="flex flex-wrap gap-2">
                {PREFERENCIAS_CHIPS.map((chip) => {
                  const active = preferencia === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setPreferencia(chip)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? "border-[#0F5C5C] bg-[#0F5C5C] text-white"
                          : "border-[#E4DED4] bg-[#FAF8F4] text-[#16202A] hover:border-[#0F5C5C]"
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="preocupacion-select"
                className="block text-xs font-semibold text-[#16202A]"
              >
                ¿Cuál es tu mayor preocupación al elegir?
              </label>
              <select
                id="preocupacion-select"
                value={preocupacion}
                onChange={(e) => setPreocupacion(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D5CEC3] bg-white px-3 py-2.5 text-sm text-[#16202A] focus:border-[#0F5C5C] focus:outline-none"
              >
                {PREOCUPACIONES_CHIPS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-3.5">
              <input
                id="presion-familiar-check"
                type="checkbox"
                checked={presionFamiliar}
                onChange={(e) => setPresionFamiliar(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-[#0F5C5C]"
              />
              <label
                htmlFor="presion-familiar-check"
                className="text-xs leading-relaxed text-[#16202A]"
              >
                En casa esperan una carrera específica y quiero preparar una conversación respetuosa con datos (activa el puente <strong>Modo Familia</strong> reforzado).
              </label>
            </div>
          </div>
        )}

        {/* Controles inferiores */}
        <div className="mt-7 flex items-center justify-between border-t border-[#ECE7DF] pt-5">
          <button
            type="button"
            disabled={step === 1 || isLoading}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CEC3] bg-white px-4 py-2.5 text-sm font-semibold text-[#16202A] transition-colors hover:bg-[#FAF8F4] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </button>

          {step < 6 ? (
            <button
              type="button"
              disabled={!canAdvance}
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F5C5C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A4646] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F5C5C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A4646] disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {isLoading ? "Calculando tus 3 rutas..." : "Ver mis 3 caminos reversibles"}
            </button>
          )}
        </div>
      </form>

      {/* Panel lateral transparente (en tiempo real) */}
      <aside
        aria-label="Resumen transparente de tu exploración"
        className="space-y-4 lg:col-span-4"
      >
        <div className="rounded-2xl border border-[#E4DED4] bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#16202A]">
            <Compass className="h-4 w-4 text-[#0F5C5C]" />
            <span>Cómo construimos tus 3 rutas</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#4A5A68]">
            A diferencia de un test frío o un chatbot que inventa datos, nuestro motor auditable cruza tus elecciones con el <strong>catálogo oficial de 40 carreras y programas técnicos</strong>.
          </p>

          <dl className="mt-4 space-y-2.5 border-t border-[#ECE7DF] pt-3.5 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-[#4A5A68]">Escena 1 (Energía)</dt>
              <dd className="font-semibold text-[#16202A]">
                {sjt1Best ? RIASEC_LABELS[sjt1Best].nombre : "Pendiente"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#4A5A68]">Escena 2 (Energía)</dt>
              <dd className="font-semibold text-[#16202A]">
                {sjt2Best ? RIASEC_LABELS[sjt2Best].nombre : "Pendiente"}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#4A5A68]">Región / Presupuesto</dt>
              <dd className="font-semibold text-[#16202A]">
                {ciudad} · S/ {presupuestoMensual}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#E4DED4] bg-[#FAF8F4] p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
            <ShieldCheck className="h-4 w-4" />
            <span>Privacidad y ética por diseño</span>
          </div>
          <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#4A5A68]">
            <li>• <strong>0% registro ni base de datos:</strong> todo vive solo en tu navegador.</li>
            <li>• <strong>Paridad técnica y universitaria:</strong> siempre contrastamos al menos 1 programa técnico de 3 años.</li>
            <li>• <strong>Orienta sin decidir:</strong> tú y tu familia tienen siempre la última palabra.</li>
          </ul>
        </div>
      </aside>
    </section>
  );
}
