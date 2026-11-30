"use client";

import React from "react";
import type { OrientarResponse } from "@/lib/schemas";
import { ResultsView } from "./ResultsView";
import type { AudienceMode } from "./LandingHero";

interface ResultsDisplayProps {
  result: OrientarResponse;
  audience: AudienceMode;
  onRestart: () => void;
}

export function ResultsDisplay({
  result,
  audience,
  onRestart,
}: ResultsDisplayProps) {
  return (
    <ResultsView
      result={result}
      defaultTab={audience === "familia" ? "familia" : "alivio"}
      onRestart={onRestart}
    />
  );
}
