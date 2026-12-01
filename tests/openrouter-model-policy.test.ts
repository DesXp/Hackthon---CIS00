import { describe, expect, it } from "vitest";
import { resolveFreeOpenRouterModel } from "@/lib/openrouter-model-policy";

describe("OpenRouter free-only model policy", () => {
  it("uses the dynamic free router when no model is configured", () => {
    expect(resolveFreeOpenRouterModel()).toBe("openrouter/free");
    expect(resolveFreeOpenRouterModel("  ")).toBe("openrouter/free");
  });

  it("accepts the dynamic router and explicit :free variants", () => {
    expect(resolveFreeOpenRouterModel("openrouter/free")).toBe("openrouter/free");
    expect(resolveFreeOpenRouterModel(" google/gemma-4-31b-it:free ")).toBe(
      "google/gemma-4-31b-it:free"
    );
  });

  it("rejects paid, unmarked, and malformed model IDs", () => {
    expect(resolveFreeOpenRouterModel("google/gemma-4-31b-it")).toBeNull();
    expect(resolveFreeOpenRouterModel("google/gemma-4-31b-it:paid")).toBeNull();
    expect(resolveFreeOpenRouterModel("openrouter/auto")).toBeNull();
    expect(resolveFreeOpenRouterModel("https://example.com/model:free")).toBeNull();
  });
});
