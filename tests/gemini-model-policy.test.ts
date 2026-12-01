import { describe, expect, it } from "vitest";
import { resolveGeminiFreeModelCandidates } from "@/lib/gemini-model-policy";

describe("Gemini free-tier model policy", () => {
  it("uses verified stable free-tier models by default", () => {
    expect(resolveGeminiFreeModelCandidates()).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
    expect(resolveGeminiFreeModelCandidates("  ")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
  });

  it("prioritizes a valid configured Gemini model and keeps a free fallback", () => {
    expect(resolveGeminiFreeModelCandidates(" gemini-3.6-flash ")).toEqual([
      "gemini-3.6-flash",
      "gemini-3.5-flash-lite",
    ]);
    expect(resolveGeminiFreeModelCandidates("gemini-3.5-flash-lite")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
  });

  it("rejects malformed, traversal, or non-gemini model IDs safely", () => {
    expect(resolveGeminiFreeModelCandidates("../models/evil")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
    expect(resolveGeminiFreeModelCandidates("https://evil.test/x")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
    expect(resolveGeminiFreeModelCandidates("gpt-4o")).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
    ]);
  });
});
