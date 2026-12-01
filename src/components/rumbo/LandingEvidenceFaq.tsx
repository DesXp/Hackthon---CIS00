"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookOpenCheck,
  ChevronDown,
  Compass,
  Scale,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import {
  buildAreaSummaries,
  buildModalityComparison,
  DEFAULT_EVIDENCE_FILTERS,
  type EvidenceFilterState,
  type EvidenceModalityFilter,
} from "@/lib/evidence-explorer";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CatalogCareerDetail } from "@/components/rumbo/CatalogCareerDetail";
import { CatalogComparatorDialog } from "@/components/rumbo/CatalogComparatorDialog";
import { EvidenceCareerExplorerTab } from "@/components/rumbo/EvidenceCareerExplorerTab";
import { EvidenceCompareMethodTab } from "@/components/rumbo/EvidenceCompareMethodTab";
import { EvidencePeruPanoramaTab } from "@/components/rumbo/EvidencePeruPanoramaTab";
import { MethodologyDialog } from "@/components/rumbo/MethodologyDialog";

interface LandingEvidenceFaqProps {
  catalogItems?: CatalogExplorerItem[];
  onStartExploration?: () => void;
  onOpenExplorer?: () => void;
}

type EvidenceTab = "explorar" | "panorama" | "comparativa";

const FAQ_ITEMS = [
  {
    tag: "Decisión",
    question: "¿Rumbo decide qué debo estudiar?",
    answer:
      "No. Presenta tres opciones para explorar y conversar. La decisión sigue siendo tuya y puedes contrastarla con orientadores, docentes y personas que trabajen en esas áreas.",
  },
  {
    tag: "Datos e IA",
    question: "¿La IA inventa carreras o costos?",
    answer:
      "Las 3 opciones se seleccionan siempre dentro del catálogo oficial del proyecto; la IA solo ayuda a redactar explicaciones claras. Verifica siempre costos y requisitos vigentes directamente con cada institución.",
  },
  {
    tag: "Privacidad",
    question: "¿Guardan mis datos personales?",
    answer:
      "No necesitas crear cuenta ni escribir tu nombre. Evita incluir datos personales en texto libre; la app oculta identificadores evidentes antes de consultar servicios de IA y puedes borrar tu sesión local en cualquier momento.",
  },
  {
    tag: "Costos y sueldos",
    question: "¿Las pensiones y sueldos son iguales en todas partes?",
    answer:
      "No. Son datos referenciales del catálogo y de portales públicos como Mi Carrera (MTPE), y pueden variar por institución, sede, año y experiencia laboral.",
  },
] as const;

export function LandingEvidenceFaq({
  catalogItems = [],
  onStartExploration,
  onOpenExplorer,
}: LandingEvidenceFaqProps) {
  const tabsAnchorRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<EvidenceTab>("explorar");
  const [filters, setFilters] = useState<EvidenceFilterState>(
    DEFAULT_EVIDENCE_FILTERS
  );
  const [detailItem, setDetailItem] = useState<CatalogExplorerItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [comparatorOpen, setComparatorOpen] = useState(false);
  const [methodologyOpen, setMethodologyOpen] = useState(false);

  const areaSummaries = useMemo(
    () => buildAreaSummaries(catalogItems),
    [catalogItems]
  );
  const modalityComparison = useMemo(
    () => buildModalityComparison(catalogItems),
    [catalogItems]
  );

  const totalPublic = useMemo(
    () =>
      catalogItems.filter(
        (item) => item.career.pension_mensual_min_soles_ref === 0
      ).length,
    [catalogItems]
  );

  const compareItems = useMemo(
    () =>
      compareIds
        .map((id) => catalogItems.find((i) => i.career.id === id))
        .filter((x): x is CatalogExplorerItem => Boolean(x)),
    [compareIds, catalogItems]
  );

  function toggleCompare(id: string) {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        toast.info("Máximo 3 carreras en el comparador. Quita una para agregar otra.");
        return prev;
      }
      return [...prev, id];
    });
  }

  function jumpToExplorerWith(partial: Partial<EvidenceFilterState>) {
    setFilters({
      ...DEFAULT_EVIDENCE_FILTERS,
      ...partial,
    });
    setActiveTab("explorar");
    tabsAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleSelectAreaFromPanorama(area: string) {
    jumpToExplorerWith({ areaFilter: area });
  }

  function handleFilterModalityFromCompare(
    modality: Exclude<EvidenceModalityFilter, "todas">
  ) {
    jumpToExplorerWith({ modality });
  }

  return (
    <section
      id="evidencia"
      aria-labelledby="evidencia-title"
      className="scroll-mt-24 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Cabecera de sección + indicadores en vivo */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0B1B3A]/15 bg-[#EEF2F8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              <BookOpenCheck className="h-3.5 w-3.5 text-[#F25C1F]" aria-hidden="true" />
              <span>Estudios, datos y explorador interactivo</span>
            </span>
            <h2
              id="evidencia-title"
              className="mt-3 text-3xl font-extrabold tracking-tight text-[#0B1B3A] sm:text-4xl"
            >
              ¿Cómo construimos estas rutas?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#475569]">
              Explora con datos reales del catálogo oficial de Perú, cruza
              intereses y habilidades, compara carreras lado a lado y revisa la
              evidencia educativa que respalda cada sugerencia.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMethodologyOpen(true)}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-4 py-2 text-sm font-bold text-[#0B1B3A] transition-[background-color,border-color,transform] duration-150 hover:border-[#0B1B3A] hover:bg-[#EEF2F8] active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
          >
            <BookOpenCheck className="h-4 w-4 text-[#F25C1F]" aria-hidden="true" />
            <span>Metodología y fuentes</span>
          </button>
        </div>

        {/* Banda rápida de pulso del catálogo */}
        {catalogItems.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                {catalogItems.length}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#475569]">
                Carreras oficiales comparables en Perú
              </p>
            </div>
            <div className="rounded-2xl border border-[#16A34A]/25 bg-[#F0FDF4]/60 p-4">
              <p className="text-2xl font-extrabold tabular-nums text-[#15803D]">
                {totalPublic} con S/ 0
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#475569]">
                Opciones con modalidad pública gratuita
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                {modalityComparison.tecnica.count} téc. ·{" "}
                {modalityComparison.universitaria.count} univ.
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#475569]">
                Paridad técnica (3 años) y universitaria
              </p>
            </div>
            <div className="rounded-2xl border border-[#F25C1F]/25 bg-[#FFF4EE]/70 p-4">
              <p className="text-2xl font-extrabold tabular-nums text-[#B83B0B]">
                {areaSummaries.length} áreas · 16 filtros
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#475569]">
                Cruza 8 intereses con 8 habilidades
              </p>
            </div>
          </div>
        )}

        {/* Hub interactivo por pestañas */}
        <div ref={tabsAnchorRef} className="mt-8 scroll-mt-24">
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as EvidenceTab)}
          >
            <TabsList aria-label="Secciones de evidencia y exploración">
              <TabsTrigger value="explorar">
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Explorar por interés y habilidades</span>
              </TabsTrigger>
              <TabsTrigger value="panorama">
                <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Panorama Perú y áreas</span>
              </TabsTrigger>
              <TabsTrigger value="comparativa">
                <Scale className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Técnica vs. Universitaria</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explorar">
              <EvidenceCareerExplorerTab
                items={catalogItems}
                filters={filters}
                compareIds={compareIds}
                onChangeFilters={setFilters}
                onResetFilters={() => setFilters(DEFAULT_EVIDENCE_FILTERS)}
                onOpenDetail={setDetailItem}
                onToggleCompare={toggleCompare}
                onOpenComparator={() => setComparatorOpen(true)}
                onClearCompare={() => setCompareIds([])}
                onOpenFullCatalog={onOpenExplorer}
                onStartExploration={onStartExploration}
              />
            </TabsContent>

            <TabsContent value="panorama">
              <EvidencePeruPanoramaTab
                areaSummaries={areaSummaries}
                onSelectArea={handleSelectAreaFromPanorama}
              />
            </TabsContent>

            <TabsContent value="comparativa">
              <EvidenceCompareMethodTab
                comparison={modalityComparison}
                onFilterModality={handleFilterModalityFromCompare}
                onOpenMethodology={() => setMethodologyOpen(true)}
                onStartExploration={onStartExploration}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Preguntas frecuentes (siempre visible y anclable desde el menú móvil) */}
        <div id="preguntas-frecuentes" className="mt-14 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0B1B3A]">
                Preguntas frecuentes
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Transparencia directa sobre alcance vocacional, privacidad y costos.
              </p>
            </div>
            {onStartExploration && (
              <button
                type="button"
                onClick={onStartExploration}
                className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#F25C1F]/30 bg-[#FFF4EE] px-3.5 py-2 text-xs font-extrabold text-[#B83B0B] transition-[background-color,transform] duration-150 hover:bg-[#F25C1F] hover:text-white active:scale-[0.97] active:duration-100 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C1F]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Probar mi orientación ahora</span>
              </button>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {FAQ_ITEMS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 open:border-[#0B1B3A]/25 open:bg-white"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 font-bold text-[#0B1B3A]">
                  <div>
                    <span className="mb-1 inline-block rounded-full border border-[#CBD5E1] bg-white px-2.5 py-0.5 text-xs font-bold text-[#475569]">
                      {faq.tag}
                    </span>
                    <span className="block text-base font-extrabold text-[#0B1B3A]">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className="mt-1 h-5 w-5 shrink-0 text-[#475569] transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-sm leading-relaxed text-[#475569]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          <p className="mt-4 text-xs text-[#475569]">
            Al abrir tus resultados también podrás revisar el detalle completo de
            fuentes y alcance en{" "}
            <button
              type="button"
              onClick={() => setMethodologyOpen(true)}
              className="cursor-pointer font-bold text-[#0B1B3A] underline underline-offset-4 hover:text-[#F25C1F]"
            >
              Metodología y fuentes
            </button>
            .
          </p>
        </div>
      </div>

      {/* Modal de ficha oficial de carrera */}
      <Dialog
        open={Boolean(detailItem)}
        onOpenChange={(open) => {
          if (!open) setDetailItem(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-0 sm:max-w-3xl">
          <DialogTitle className="sr-only">
            {detailItem?.career.nombre ?? "Detalle de carrera"}
          </DialogTitle>
          {detailItem && (
            <CatalogCareerDetail
              item={detailItem}
              isComparing={compareIds.includes(detailItem.career.id)}
              onToggleCompare={toggleCompare}
              onStartGuided={() => {
                setDetailItem(null);
                onStartExploration?.();
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Modal comparador lado a lado (hasta 3 carreras) */}
      <CatalogComparatorDialog
        items={compareItems}
        open={comparatorOpen && compareItems.length > 0}
        onOpenChange={setComparatorOpen}
        onRemove={toggleCompare}
      />

      {/* Modal de metodología y fuentes completas */}
      <MethodologyDialog
        open={methodologyOpen}
        onOpenChange={setMethodologyOpen}
      />
    </section>
  );
}
