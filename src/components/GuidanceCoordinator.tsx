"use client";

import React from "react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { LandingHero, type AudienceMode } from "./LandingHero";
import {
  CareerExplorerPanel,
  type CatalogExplorerItem,
} from "./CareerExplorerPanel";
import { GuidedFlow } from "./GuidedFlow";
import { LoadingChecklist } from "./LoadingChecklist";
import { ResultsView } from "./ResultsView";
import type { ViewMode } from "./rumbo/SiteNavbar";

interface GuidanceCoordinatorProps {
  viewMode: ViewMode;
  audience: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  catalogItems: CatalogExplorerItem[];
  totalCareers: number;
  publicCareersCount: number;
  result: OrientarResponse | null;
  isLoading: boolean;
  errorMsg: string | null;
  onClearError: () => void;
  onNavigate: (mode: ViewMode) => void;
  onSubmitGuidance: (payload: OrientarInput) => void;
}

export function GuidanceCoordinator({
  viewMode,
  audience,
  onAudienceChange,
  catalogItems,
  totalCareers,
  publicCareersCount,
  result,
  isLoading,
  errorMsg,
  onClearError,
  onNavigate,
  onSubmitGuidance,
}: GuidanceCoordinatorProps) {
  if (viewMode === "landing") {
    return (
      <main className="flex-1">
        {errorMsg && (
          <div role="alert" className="mx-auto mt-6 max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F25C1F]/30 bg-[#FFF4EE] px-5 py-4 text-base font-medium text-[#B83B0B]">
              <span>{errorMsg}</span>
              <Button variant="outline" size="sm" onClick={onClearError}>
                Cerrar
              </Button>
            </div>
          </div>
        )}

        <LandingHero
          audience={audience}
          onAudienceChange={onAudienceChange}
          totalCareers={totalCareers}
          publicCareersCount={publicCareersCount}
          catalogItems={catalogItems}
          onStartExploration={() => onNavigate("focus")}
          onOpenExplorer={() => onNavigate("catalog")}
        />
      </main>
    );
  }

  return (
    <main
      className={`mx-auto w-full flex-1 px-5 py-8 sm:px-8 sm:py-10 ${
        viewMode === "catalog" ? "max-w-7xl" : "max-w-6xl"
      }`}
    >
      {viewMode === "catalog" && (
        <CareerExplorerPanel
          items={catalogItems}
          onStartGuided={() => onNavigate("focus")}
        />
      )}

      {viewMode === "focus" && !isLoading && (
        <GuidedFlow
          onSubmit={onSubmitGuidance}
          onExitFocus={() => onNavigate("landing")}
          isLoading={isLoading}
        />
      )}

      {isLoading && <LoadingChecklist totalCareers={totalCareers} />}

      {viewMode === "results" && !isLoading && result && (
        <ResultsView
          result={result}
          defaultTab={audience === "familia" ? "familia" : "alivio"}
          onRestart={() => onNavigate("focus")}
        />
      )}
    </main>
  );
}
