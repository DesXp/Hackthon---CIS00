/** Keep OpenRouter traffic on its free router or an explicit :free variant. */
export const DEFAULT_FREE_OPENROUTER_MODEL = "openrouter/free";

const FREE_MODEL_ID_PATTERN = /^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*:free$/i;

export function resolveFreeOpenRouterModel(configured?: string): string | null {
  const model = configured?.trim();
  if (!model) return DEFAULT_FREE_OPENROUTER_MODEL;
  if (model === DEFAULT_FREE_OPENROUTER_MODEL || FREE_MODEL_ID_PATTERN.test(model)) {
    return model;
  }
  return null;
}
