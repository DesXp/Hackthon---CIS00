import type { CareerId } from "./schemas";

/**
 * Rangos referenciales de ingreso mensual inicial de jóvenes egresados en Perú
 * (referencia MTPE / Mi Carrera 2024–2025). Capa separada del CSV oficial.
 */
const SALARY_REF_PERU: Record<CareerId, { min: number; max: number }> = {
  C01: { min: 2800, max: 5200 },
  C02: { min: 3200, max: 6000 },
  C03: { min: 3000, max: 5500 },
  C04: { min: 3000, max: 5600 },
  C05: { min: 2600, max: 4800 },
  C06: { min: 2600, max: 4800 },
  C07: { min: 2700, max: 5000 },
  C08: { min: 2600, max: 4700 },
  C09: { min: 2200, max: 4000 },
  C10: { min: 3400, max: 6200 },
  C11: { min: 4200, max: 7500 },
  C12: { min: 2100, max: 3600 },
  C13: { min: 1800, max: 3400 },
  C14: { min: 2200, max: 4200 },
  C15: { min: 1900, max: 3500 },
  C16: { min: 2100, max: 4000 },
  C17: { min: 2100, max: 3900 },
  C18: { min: 2700, max: 5200 },
  C19: { min: 2100, max: 4100 },
  C20: { min: 2300, max: 4300 },
  C21: { min: 2200, max: 4200 },
  C22: { min: 1900, max: 3600 },
  C23: { min: 2300, max: 4400 },
  C24: { min: 1700, max: 3200 },
  C25: { min: 1800, max: 3300 },
  C26: { min: 1900, max: 3700 },
  C27: { min: 2400, max: 4500 },
  C28: { min: 2300, max: 4200 },
  C29: { min: 2200, max: 4000 },
  C30: { min: 1800, max: 3400 },
  C31: { min: 2200, max: 4100 },
  C32: { min: 2100, max: 3900 },
  C33: { min: 1900, max: 3500 },
  C34: { min: 2000, max: 3800 },
  C35: { min: 1700, max: 3000 },
  C36: { min: 1800, max: 3200 },
  C37: { min: 1800, max: 3500 },
  C38: { min: 1800, max: 3300 },
  C39: { min: 1900, max: 3600 },
  C40: { min: 1700, max: 3200 },
};

export function getCareerSalaryRange(id: CareerId): {
  min: number;
  max: number;
  label: string;
} {
  const ref = SALARY_REF_PERU[id] ?? { min: 1800, max: 3500 };
  return {
    ...ref,
    label: `S/ ${ref.min.toLocaleString("es-PE")} – S/ ${ref.max.toLocaleString("es-PE")}/mes`,
  };
}

export interface CostDisplayInfo {
  hasPublic: boolean;
  publicBadge: string;
  privateDetail: string;
  chipText: string;
  tableText: string;
}

/**
 * Formateador sin ambigüedad que resuelve el problema de mostrar
 * "Pública S/ 0 disponible" idéntico en las 3 rutas.
 */
export function getCareerCostInfo(min: number, max: number): CostDisplayInfo {
  const hasPublic = min === 0;
  const maxStr = max.toLocaleString("es-PE");
  const minStr = min.toLocaleString("es-PE");

  if (hasPublic) {
    return {
      hasPublic: true,
      publicBadge: "Opción pública gratuita disponible",
      privateDetail: `En privada: hasta S/ ${maxStr}/mes`,
      chipText: `Pública S/ 0 · Priv. hasta S/ ${maxStr}`,
      tableText: `Opción pública gratuita (S/ 0) · Privada hasta S/ ${maxStr}/mes`,
    };
  }

  return {
    hasPublic: false,
    publicBadge: "Sin opción pública",
    privateDetail: `Pensión: S/ ${minStr} – S/ ${maxStr}/mes`,
    chipText: `Sin pública · S/ ${minStr} – S/ ${maxStr}`,
    tableText: `Sin opción pública · S/ ${minStr} – S/ ${maxStr}/mes`,
  };
}

export type PlanKey = "A" | "B" | "C";

export interface PlanVisualTheme {
  key: PlanKey;
  shortTitle: string;
  subtitle: string;
  solidBg: string;
  softBg: string;
  textColor: string;
  borderColor: string;
  iconBg: string;
}

/**
 * Color fijo y consistente para Plan A, B y C en toda la aplicación.
 * Plan A -> Primario (#0B1B3A), Plan B -> Éxito (#16A34A), Plan C -> Acento (#F25C1F)
 */
export function cleanUiCopy(text: string): string {
  return text
    .replace(/\s*\(C\d{2}\)/g, "")
    .replace(/\bC\d{2}\s*\(/g, "(")
    .replace(/la Ficha Modo Familia de abajo/gi, "la pestaña Modo Familia")
    .replace(/del CSV oficial/gi, "del catálogo oficial")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function getPlanTheme(rol: string): PlanVisualTheme {
  if (rol.includes("Plan B")) {
    return {
      key: "B",
      shortTitle: "Plan B",
      subtitle: "Alternativa ágil",
      solidBg: "bg-[#16A34A]",
      softBg: "bg-[#F0FDF4]",
      textColor: "text-[#15803D]",
      borderColor: "border-[#16A34A]/25",
      iconBg: "bg-[#F0FDF4] text-[#15803D]",
    };
  }
  if (rol.includes("Plan C")) {
    return {
      key: "C",
      shortTitle: "Plan C",
      subtitle: "Para ampliar tu mirada",
      solidBg: "bg-[#F25C1F]",
      softBg: "bg-[#FFF4EE]",
      textColor: "text-[#B83B0B]",
      borderColor: "border-[#F25C1F]/25",
      iconBg: "bg-[#FFF4EE] text-[#B83B0B]",
    };
  }
  return {
    key: "A",
    shortTitle: "Plan A",
    subtitle: "Mayor afinidad",
    solidBg: "bg-[#0B1B3A]",
    softBg: "bg-[#EEF2F8]",
    textColor: "text-[#0B1B3A]",
    borderColor: "border-[#0B1B3A]/20",
    iconBg: "bg-[#EEF2F8] text-[#0B1B3A]",
  };
}
