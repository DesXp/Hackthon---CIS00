import { useEffect, useState } from "react";

export type TriajeMode = "descubrir" | "comparar" | "bloqueo";
export type SondaMotivo = "no_gusto" | "falta_exposicion" | "dificultad";

export interface GuidanceFlowSnapshot {
  step: number;
  stepTitle: string;
  triaje: TriajeMode;
  energyPoles: string[];
  delegatePoles: string[];
  delegatedLabel: string;
  sondaMotivo: SondaMotivo;
  fortalezasSeleccionadas?: string[];
  interesesSeleccionados?: string[];
  valorOcupacional?: string;
  horizonte2Anios: string;
  ciudad: string;
  presupuestoMensual: number;
  preferencia: string;
  preocupacion: string;
  presionFamiliar: boolean;
  summary: string;
}

const STEP_TITLES: Record<number, string> = {
  1: "Punto de partida",
  2: "Feria escolar",
  3: "Reto de tu barrio",
  4: "Tus fortalezas",
  5: "Tus intereses y horizonte",
  6: "Ciudad y presupuesto",
};

export function getGuidanceStepTitle(step: number): string {
  return STEP_TITLES[step] ?? "Exploración guiada";
}

export function buildGuidanceSnapshot(params: {
  step: number;
  triaje: TriajeMode;
  energyPoles: string[];
  delegatePoles: string[];
  delegatedLabel: string;
  sondaMotivo: SondaMotivo;
  sondaMotivoLabel: string;
  fortalezasSeleccionadas?: string[];
  interesesSeleccionados?: string[];
  valorOcupacional?: string;
  horizonte2Anios: string;
  ciudad: string;
  presupuestoMensual: number;
  preferencia: string;
  preocupacion: string;
  presionFamiliar: boolean;
}): GuidanceFlowSnapshot {
  const stepTitle = getGuidanceStepTitle(params.step);
  const triajeLabel =
    params.triaje === "bloqueo"
      ? "Modo Calma (presión/bloqueo)"
      : params.triaje === "comparar"
        ? "Contrastar ideas previas"
        : "Explorar opciones desde cero";

  const summary = [
    `Paso ${params.step}/6 (${stepTitle})`,
    `Estado inicial: ${triajeLabel}`,
    params.energyPoles.length
      ? `Le da energía: ${params.energyPoles.join(", ")}`
      : "Aún sin rol de energía",
    params.delegatePoles.length ? `Delegaría: ${params.delegatePoles.join(", ")}` : "",
    params.step >= 4 && params.fortalezasSeleccionadas?.length
      ? `Fortalezas: ${params.fortalezasSeleccionadas.join(", ")}`
      : "",
    params.step >= 4
      ? `Motivo al delegar ${params.delegatedLabel}: ${params.sondaMotivoLabel}`
      : "",
    params.step >= 5 && params.interesesSeleccionados?.length
      ? `Intereses: ${params.interesesSeleccionados.join(", ")}`
      : "",
    params.step >= 5 && params.horizonte2Anios.trim()
      ? `Horizonte 2 años: ${params.horizonte2Anios.trim().slice(0, 120)}`
      : "",
    params.step >= 5 && params.valorOcupacional
      ? `Valor principal: ${params.valorOcupacional}`
      : "",
    params.step >= 6
      ? `Contexto: ${params.ciudad}, presupuesto S/ ${params.presupuestoMensual}/mes, prioridad ${params.preferencia}, preocupación ${params.preocupacion}${params.presionFamiliar ? ", presión familiar: sí" : ""}`
      : "",
  ]
    .filter(Boolean)
    .join(". ")
    .slice(0, 360);

  return {
    step: params.step,
    stepTitle,
    triaje: params.triaje,
    energyPoles: params.energyPoles,
    delegatePoles: params.delegatePoles,
    delegatedLabel: params.delegatedLabel,
    sondaMotivo: params.sondaMotivo,
    fortalezasSeleccionadas: params.fortalezasSeleccionadas,
    interesesSeleccionados: params.interesesSeleccionados,
    valorOcupacional: params.valorOcupacional,
    horizonte2Anios: params.horizonte2Anios,
    ciudad: params.ciudad,
    presupuestoMensual: params.presupuestoMensual,
    preferencia: params.preferencia,
    preocupacion: params.preocupacion,
    presionFamiliar: params.presionFamiliar,
    summary,
  };
}

function isSnapshot(value: unknown): value is GuidanceFlowSnapshot {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as GuidanceFlowSnapshot).step === "number" &&
    typeof (value as GuidanceFlowSnapshot).summary === "string"
  );
}

/**
 * Contexto vivo del cuestionario compartido en memoria con el panel conversacional.
 * Permite que Rumbo acompañe cada paso y considere las respuestas al responder.
 */
export function useGuidanceContext(): GuidanceFlowSnapshot | null {
  const [snapshot, setSnapshot] = useState<GuidanceFlowSnapshot | null>(null);

  useEffect(() => {
    const onContext = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      if (detail === null) {
        setSnapshot(null);
        return;
      }
      if (isSnapshot(detail)) {
        setSnapshot({
          ...detail,
          summary: detail.summary.slice(0, 360),
        });
      }
    };
    window.addEventListener("rumbo:guidance-context", onContext);
    return () => window.removeEventListener("rumbo:guidance-context", onContext);
  }, []);

  return snapshot;
}
