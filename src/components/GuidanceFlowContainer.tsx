"use client";

import React from "react";
import type { OrientarInput } from "@/lib/schemas";
import type { AudienceMode } from "./LandingHero";
import { GuidedFlow } from "./GuidedFlow";
import { LoadingChecklist } from "./LoadingChecklist";

interface GuidanceFlowContainerProps {
  audience: AudienceMode;
  totalCareers: number;
  isLoading: boolean;
  isAgentOpen?: boolean;
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus: () => void;
}

export function GuidanceFlowContainer({
  audience,
  totalCareers,
  isLoading,
  isAgentOpen = false,
  onSubmit,
  onExitFocus,
}: GuidanceFlowContainerProps) {
  if (isLoading) {
    return <LoadingChecklist totalCareers={totalCareers} />;
  }

  return (
    <GuidedFlow
      audience={audience}
      onSubmit={onSubmit}
      onExitFocus={onExitFocus}
      isLoading={isLoading}
      isAgentOpen={isAgentOpen}
    />
  );
}
