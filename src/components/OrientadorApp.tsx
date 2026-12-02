"use client";

import React, { useEffect, useRef, useState } from "react";
import { Toaster } from "sonner";
import { useRumboSession } from "@/hooks/useRumboSession";
import type { AudienceMode } from "./LandingHero";
import type { CatalogExplorerItem } from "./CareerExplorerPanel";
import {
  SiteNavbar,
  type LandingSectionId,
  type ViewMode,
} from "./rumbo/SiteNavbar";
import { SiteFooter } from "./rumbo/SiteFooter";
import { RecoverSessionDialog } from "./rumbo/RecoverSessionDialog";
import { RumboAgentRail } from "./rumbo/RumboAgentRail";
import { GuidanceCoordinator } from "./GuidanceCoordinator";

interface OrientadorAppProps {
  catalogItems: CatalogExplorerItem[];
}

type TrackedLandingSection = Exclude<LandingSectionId, "preguntas-frecuentes">;

const TRACKED_SECTIONS: readonly TrackedLandingSection[] = [
  "inicio",
  "como-funciona",
  "para-familias",
  "evidencia",
];

export function OrientadorApp({ catalogItems }: OrientadorAppProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollLockUntilRef = useRef<number>(0);
  const [viewMode, setViewMode] = useState<ViewMode>("landing");
  const [activeSection, setActiveSection] =
    useState<TrackedLandingSection>("inicio");
  const [audience, setAudience] = useState<AudienceMode>("estudiante");
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [familyJumpSignal, setFamilyJumpSignal] = useState(0);
  const [pendingCatalogCareerId, setPendingCatalogCareerId] = useState<string | null>(null);
  const userToggledAgentRef = useRef(false);
  const autoOpenedForFocusRef = useRef(false);

  // En escritorio amplio (>= 1280px), Rumbo acompaña automáticamente durante la orientación
  // y respeta siempre si el estudiante decide cerrarlo o abrirlo manualmente.
  useEffect(() => {
    if (viewMode === "focus") {
      if (
        typeof window !== "undefined" &&
        window.innerWidth >= 1280 &&
        !userToggledAgentRef.current
      ) {
        autoOpenedForFocusRef.current = true;
        setAgentOpen(true);
      }
      return;
    }

    if (autoOpenedForFocusRef.current && !userToggledAgentRef.current) {
      autoOpenedForFocusRef.current = false;
      setAgentOpen(false);
    }
  }, [viewMode]);

  function handleAgentOpenChange(next: boolean) {
    userToggledAgentRef.current = true;
    autoOpenedForFocusRef.current = false;
    setAgentOpen(next);
  }

  useEffect(() => {
    if (viewMode !== "landing") return;

    function syncActiveSection() {
      if (Date.now() < scrollLockUntilRef.current) return;

      const offset = 180;
      const measured = TRACKED_SECTIONS.map((id) => {
        const el = document.getElementById(id);
        return el ? { id, top: el.getBoundingClientRect().top } : null;
      })
        .filter((item): item is { id: TrackedLandingSection; top: number } => Boolean(item))
        .sort((a, b) => a.top - b.top);

      let current: TrackedLandingSection = measured[0]?.id ?? "inicio";
      for (const item of measured) {
        if (item.top <= offset) {
          current = item.id;
        }
      }

      if (
        measured.length > 0 &&
        window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
      ) {
        current = measured[measured.length - 1].id;
      }

      setActiveSection(current);
    }

    syncActiveSection();
    window.addEventListener("scroll", syncActiveSection, { passive: true });
    window.addEventListener("resize", syncActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", syncActiveSection);
      window.removeEventListener("resize", syncActiveSection);
    };
  }, [viewMode, audience]);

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

  function handleNavigate(mode: ViewMode) {
    setViewMode(mode);
    if (mode === "landing") {
      scrollLockUntilRef.current = Date.now() + 700;
      setActiveSection("inicio");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function handleJumpToSection(sectionId: LandingSectionId) {
    if (sectionId === "para-familias" && viewMode === "results" && result) {
      setFamilyJumpSignal((n) => n + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const switchingToFamily = sectionId === "para-familias" && audience !== "familia";
    if (switchingToFamily) {
      setAudience("familia");
    }

    const tracked: TrackedLandingSection =
      sectionId === "preguntas-frecuentes" ? "evidencia" : sectionId;
    scrollLockUntilRef.current = Date.now() + 900;
    setActiveSection(tracked);

    const scrollTarget = () => {
      if (sectionId === "inicio") {
        window.history.replaceState(null, "", window.location.pathname);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      window.history.replaceState(null, "", `#${sectionId}`);
      document
        .getElementById(sectionId)
        ?.scrollIntoView({ behavior: "smooth" });
    };

    if (viewMode !== "landing") {
      setViewMode("landing");
      setTimeout(scrollTarget, 90);
    } else if (switchingToFamily) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollTarget);
      });
    } else {
      scrollTarget();
    }
  }

  function handleJumpToFamily() {
    handleJumpToSection("para-familias");
  }

  function handleClearSession() {
    clearSession();
    window.dispatchEvent(new Event("rumbo:clear-chat"));
    handleNavigate("landing");
  }

  function handleImportChange(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    importSessionJson(file, () => handleNavigate("results"));
    ev.target.value = "";
  }

  return (
    <div
      className={`flex min-h-screen flex-col bg-[#F8FAFC] transition-[padding] duration-300 ${
        agentOpen ? "xl:pr-[360px]" : ""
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
        activeSection={activeSection}
        totalCareers={totalOfficialCareers}
        hasResult={Boolean(result)}
        compact={agentOpen}
        onNavigate={handleNavigate}
        onJumpToSection={handleJumpToSection}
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
          handleNavigate("results");
        }}
      />

      <GuidanceCoordinator
        viewMode={viewMode}
        audience={audience}
        familyJumpSignal={familyJumpSignal}
        isAgentOpen={agentOpen}
        onAudienceChange={setAudience}
        catalogItems={catalogItems}
        initialCatalogCareerId={pendingCatalogCareerId}
        onClearInitialCatalogCareer={() => setPendingCatalogCareerId(null)}
        totalCareers={totalOfficialCareers}
        publicCareersCount={publicCareersCount}
        result={result}
        isLoading={isLoading}
        errorMsg={errorMsg}
        onClearError={clearError}
        onNavigate={handleNavigate}
        onSubmitGuidance={(payload) =>
          requestGuidance(payload, {
            onStart: () => handleNavigate("results"),
            onError: () => handleNavigate("landing"),
          })
        }
      />

      <SiteFooter
        totalCareers={totalOfficialCareers}
        onNavigate={handleNavigate}
        onJumpToFamily={handleJumpToFamily}
        onClearSession={handleClearSession}
      />

      <RumboAgentRail
        viewMode={viewMode}
        audience={audience}
        onAudienceChange={setAudience}
        result={result}
        isOpen={agentOpen}
        catalogCareers={catalogItems.map((i) => ({
          id: i.career.id,
          nombre: i.career.nombre,
          tipo: i.career.tipo,
          duracionAnios: i.career.duracion_anios,
          pensionMinSolesRef: i.career.pension_mensual_min_soles_ref,
          pensionMaxSolesRef: i.career.pension_mensual_max_soles_ref,
        }))}
        onOpenChange={handleAgentOpenChange}
        onNavigate={handleNavigate}
        onOpenCatalogCareer={(careerId) => {
          setPendingCatalogCareerId(careerId);
          handleNavigate("catalog");
        }}
        onJumpToFamily={handleJumpToFamily}
        onGenerateRoutes={(payload) =>
          requestGuidance(payload, {
            onStart: () => handleNavigate("results"),
            onError: () => handleNavigate("landing"),
          })
        }
      />
    </div>
  );
}
