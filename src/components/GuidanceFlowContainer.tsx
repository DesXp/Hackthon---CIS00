"use client";

import React from "react";
import type { OrientarInput } from "@/lib/schemas";
import { GuidedFlow } from "./GuidedFlow";
import { LoadingChecklist } from "./LoadingChecklist";

interface GuidanceFlowContainerProps {
  totalCareers: number;
  isLoading: boolean;
  onSubmit: (payload: OrientarInput) => void;
  onExitFocus: () => void;
}

export function GuidanceFlowContainer({
  totalCareers,
  isLoading,
  onSubmit,
  onExitFocus,
}: GuidanceFlowContainerProps) {
  if (isLoading) {
    return <LoadingChecklist totalCareers={totalCareers} />;
  }

  return (
    <GuidedFlow
      onSubmit={onSubmit}
      onExitFocus={onExitFocus}
      isLoading={isLoading}
    />
  );
}
