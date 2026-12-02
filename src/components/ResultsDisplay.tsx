"use client";

import React from "react";
import type { OrientarResponse } from "@/lib/schemas";
import { ResultsView } from "./ResultsView";
import type { AudienceMode } from "./LandingHero";

interface ResultsDisplayProps {
  result: OrientarResponse;
  audience: AudienceMode;
  familyJumpSignal?: number;
  onRestart: () => void;
}

export function ResultsDisplay({
  result,
  audience,
  familyJumpSignal = 0,
  onRestart,
}: ResultsDisplayProps) {
  return (
    <ResultsView
      result={result}
      audience={audience}
      defaultTab={audience === "familia" ? "familia" : "alivio"}
      familyJumpSignal={familyJumpSignal}
      onRestart={onRestart}
    />
  );
}
