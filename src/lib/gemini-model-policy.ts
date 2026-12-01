/**
 * Política de modelos Gemini en Free Tier (verificados activos y estables en Google AI Studio).
 * Evita IDs malformados o rutas inválidas y ofrece un 2.º modelo gratuito antes de saltar a OpenRouter.
 */
export const DEFAULT_GEMINI_FREE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
] as const;

const GEMINI_MODEL_ID_PATTERN = /^gemini-[a-z0-9][a-z0-9._-]{1,60}$/i;

export function resolveGeminiFreeModelCandidates(configured?: string): string[] {
  const model = configured?.trim();
  const isValid =
    Boolean(model) &&
    !model!.includes("..") &&
    GEMINI_MODEL_ID_PATTERN.test(model!);

  if (!isValid) {
    return [...DEFAULT_GEMINI_FREE_MODELS];
  }

  const fallback = DEFAULT_GEMINI_FREE_MODELS.find((m) => m !== model);
  return fallback ? [model!, fallback] : [model!];
}
