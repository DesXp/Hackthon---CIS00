"use client";

import React, { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { useRumboSession } from "@/hooks/useRumboSession";
import type { AudienceMode } from "./LandingHero";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import { SiteNavbar, type ViewMode } from "./rumbo/SiteNavbar";
import { SiteFooter } from "./rumbo/SiteFooter";
import { RecoverSessionDialog } from "./rumbo/RecoverSessionDialog";
import { RumboAgentRail } from "./rumbo/RumboAgentRail";
import { GuidanceCoordinator } from "./GuidanceCoordinator";

interface OrientadorAppProps {
  catalogItems: CatalogExplorerItem[];
}

export function OrientadorApp({ catalogItems }: OrientadorAppProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("landing");
  const [audience, setAudience] = useState<AudienceMode>("estudiante");
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [familyJumpSignal, setFamilyJumpSignal] = useState(0);
  const userToggledAgentRef = useRef(false);

  // El agente inicia cerrado para no tapar navegación ni controles de resultados.

  function handleAgentOpenChange(next: boolean) {
    userToggledAgentRef.current = true;
    setAgentOpen(next);
  }

  const {
    result,
    isLoading,
    errorMsg,
    clearError,
    requestGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  } = useRumboSession();

  const totalOfficialCareers = catalogItems.length;
  const publicCareersCount = catalogItems.filter(
    (i) => i.career.pension_mensual_min_soles_ref === 0
  ).length;

  function handleJumpToFamily() {
    if (viewMode === "results" && result) {
      setFamilyJumpSignal((n) => n + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setAudience("familia");
    setViewMode("landing");
    setTimeout(() => {
      document
        .getElementById("para-familias")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }

  function handleClearSession() {
    clearSession();
    window.dispatchEvent(new Event("rumbo:clear-chat"));
    setViewMode("landing");
  }

  function handleImportChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    importSessionJson(file, () => setViewMode("results"));
    ev.target.value = "";
  }

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#F8FAFC] transition-[padding] duration-300 ${
        agentOpen ? "lg:pr-[376px]" : ""
      }`}
    >
      <Toaster position="bottom-left" richColors closeButton />
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleImportChange}
        aria-label="Importar archivo de avance guardado"
        className="hidden"
      />

      <SiteNavbar
        viewMode={viewMode}
        totalCareers={totalOfficialCareers}
        hasResult={Boolean(result)}
        onNavigate={setViewMode}
        onJumpToFamily={handleJumpToFamily}
        onOpenRecoverCode={() => setRecoverOpen(true)}
        onExportJson={exportSessionJson}
        onTriggerImport={() => fileInputRef.current?.click()}
        onClearSession={handleClearSession}
      />

      <RecoverSessionDialog
        open={recoverOpen}
        onOpenChange={setRecoverOpen}
        onRecovered={(recovered) => {
          restoreSessionResult(recovered);
          setViewMode("results");
        }}
      />

      <GuidanceCoordinator
        viewMode={viewMode}
        audience={audience}
        familyJumpSignal={familyJumpSignal}
        onAudienceChange={setAudience}
        catalogItems={catalogItems}
        totalCareers={totalOfficialCareers}
        publicCareersCount={publicCareersCount}
        result={result}
        isLoading={isLoading}
        errorMsg={errorMsg}
        onClearError={clearError}
        onNavigate={setViewMode}
        onSubmitGuidance={(payload) =>
          requestGuidance(payload, {
            onStart: () => setViewMode("results"),
            onError: () => setViewMode("landing"),
          })
        }
      />

      <SiteFooter
        totalCareers={totalOfficialCareers}
        onNavigate={setViewMode}
        onJumpToFamily={handleJumpToFamily}
        onClearSession={handleClearSession}
      />

      <RumboAgentRail
        viewMode={viewMode}
        result={result}
        isOpen={agentOpen}
        onOpenChange={handleAgentOpenChange}
        onNavigate={setViewMode}
        onJumpToFamily={handleJumpToFamily}
        onGenerateRoutes={(payload) =>
          requestGuidance(payload, {
            onStart: () => setViewMode("results"),
            onError: () => setViewMode("landing"),
          })
        }
      />
    </div>
  );
}
