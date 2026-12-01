import { useEffect, useState } from "react";

export type TriajeMode = "descubrir" | "comparar" | "bloqueo";
export type SondaMotivo = "no_gusto" | "falta_exposicion" | "dificultad";

export interface GuidanceFlowSnapshot {
  step: number;
  stepTitle: string;
  triaje?: TriajeMode;
  energyPoles: string[];
  delegatePoles: string[];
  delegatedLabel: string;
  sondaMotivo?: SondaMotivo;
  fortalezasSeleccionadas?: string[];
  interesesSeleccionados?: string[];
  valorOcupacional?: string;
  horizonte2Anios: string;
  ciudad?: string;
  presupuestoMensual?: number;
  preferencia?: string;
  preocupacion?: string;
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
  triaje?: TriajeMode;
  energyPoles: string[];
  delegatePoles: string[];
  delegatedLabel: string;
  sondaMotivo?: SondaMotivo;
  sondaMotivoLabel?: string;
  fortalezasSeleccionadas?: string[];
  interesesSeleccionados?: string[];
  valorOcupacional?: string;
  horizonte2Anios: string;
  ciudad?: string;
  presupuestoMensual?: number;
  preferencia?: string;
  preocupacion?: string;
  presionFamiliar: boolean;
}): GuidanceFlowSnapshot {
  const stepTitle = getGuidanceStepTitle(params.step);
  const triajeLabel =
    params.triaje === "bloqueo"
      ? "Modo Calma (presión/bloqueo)"
      : params.triaje === "comparar"
        ? "Contrastar ideas previas"
        : params.triaje === "descubrir"
          ? "Explorar opciones desde cero"
          : "";

  const confirmedContextParts = [
    params.ciudad ? `ciudad ${params.ciudad}` : "",
    params.presupuestoMensual !== undefined
      ? params.presupuestoMensual === 0
        ? "presupuesto pública S/ 0"
        : `presupuesto S/ ${params.presupuestoMensual}/mes`
      : "",
    params.preferencia ? `prioridad ${params.preferencia}` : "",
    params.preocupacion ? `preocupación ${params.preocupacion}` : "",
    params.presionFamiliar ? "presión familiar: sí" : "",
  ].filter(Boolean);

  const summaryParts = [
    `Paso ${params.step}/6 (${stepTitle})`,
    triajeLabel ? `Estado confirmado: ${triajeLabel}` : "",
    params.energyPoles.length
      ? `Le da energía: ${params.energyPoles.join(", ")}`
      : "",
    params.delegatePoles.length
      ? `Delegaría: ${params.delegatePoles.join(", ")}`
      : "",
    params.fortalezasSeleccionadas?.length
      ? `Fortalezas: ${params.fortalezasSeleccionadas.join(", ")}`
      : "",
    params.sondaMotivo && params.sondaMotivoLabel
      ? `Motivo al delegar ${params.delegatedLabel}: ${params.sondaMotivoLabel}`
      : "",
    params.interesesSeleccionados?.length
      ? `Intereses: ${params.interesesSeleccionados.join(", ")}`
      : "",
    params.horizonte2Anios.trim()
      ? `Horizonte 2 años: ${params.horizonte2Anios.trim().slice(0, 120)}`
      : "",
    params.valorOcupacional ? `Valor principal: ${params.valorOcupacional}` : "",
    confirmedContextParts.length > 0
      ? `Contexto confirmado: ${confirmedContextParts.join(", ")}`
      : "",
  ].filter(Boolean);

  const summary = (
    summaryParts.length > 1
      ? summaryParts.join(". ")
      : `${summaryParts[0]}. Aún sin respuestas confirmadas.`
  ).slice(0, 380);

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
 * Solo expone respuestas confirmadas por el estudiante (cero valores asumidos).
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
          summary: detail.summary.slice(0, 380),
        });
      }
    };
    window.addEventListener("rumbo:guidance-context", onContext);
    return () => window.removeEventListener("rumbo:guidance-context", onContext);
  }, []);

  return snapshot;
}
