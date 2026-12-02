"use client";

import React from "react";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { LandingHero, type AudienceMode } from "./LandingHero";
import {
  CareerExplorerPanel,
  type CatalogExplorerItem,
} from "./CareerExplorerPanel";
import { GuidanceFlowContainer } from "./GuidanceFlowContainer";
import { ResultsDisplay } from "./ResultsDisplay";
import type { ViewMode } from "./rumbo/SiteNavbar";

interface GuidanceCoordinatorProps {
  viewMode: ViewMode;
  audience: AudienceMode;
  familyJumpSignal?: number;
  isAgentOpen?: boolean;
  onAudienceChange: (mode: AudienceMode) => void;
  catalogItems: CatalogExplorerItem[];
  initialCatalogCareerId?: string | null;
  onClearInitialCatalogCareer?: () => void;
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
  familyJumpSignal = 0,
  isAgentOpen = false,
  onAudienceChange,
  catalogItems,
  initialCatalogCareerId = null,
  onClearInitialCatalogCareer,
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
          isAgentOpen={isAgentOpen}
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
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-10">
      {viewMode === "catalog" && (
        <CareerExplorerPanel
          items={catalogItems}
          initialCareerId={initialCatalogCareerId}
          onClearInitialCareer={onClearInitialCatalogCareer}
          onStartGuided={() => onNavigate("focus")}
        />
      )}

      {(viewMode === "focus" || isLoading) && (
        <GuidanceFlowContainer
          audience={audience}
          totalCareers={totalCareers}
          isLoading={isLoading}
          isAgentOpen={isAgentOpen}
          onSubmit={onSubmitGuidance}
          onExitFocus={() => onNavigate("landing")}
        />
      )}

      {viewMode === "results" && !isLoading && result && (
        <ResultsDisplay
          result={result}
          audience={audience}
          familyJumpSignal={familyJumpSignal}
          onRestart={() => onNavigate("focus")}
        />
      )}
    </main>
  );
}
