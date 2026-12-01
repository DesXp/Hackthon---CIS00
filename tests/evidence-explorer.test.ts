import { describe, expect, it } from "vitest";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { loadCareerEnrichment, loadOfficialCareers } from "@/lib/data-loader";
import {
  buildAreaSummaries,
  buildModalityComparison,
  DEFAULT_EVIDENCE_FILTERS,
  filterEvidenceCareers,
} from "@/lib/evidence-explorer";
import { SCCT_APPLIED_STRENGTHS, SETPOINT_INTERESTS } from "@/lib/sjt-content";

function buildOfficialCatalogItems(): CatalogExplorerItem[] {
  const careers = loadOfficialCareers();
  const enrichment = loadCareerEnrichment();
  return careers.map((career) => {
    const extra = enrichment.carreras[career.id];
    return {
      career,
      diaReal: extra.diaReal,
      nivelTransformacion: extra.radarIa.nivelTransformacion,
      automatiza: extra.radarIa.automatiza,
      habilidadesHumanas: extra.radarIa.habilidadesHumanas,
      microRetoTitulo: extra.radarIa.microReto7Dias.titulo,
      microRetoDuracion: extra.radarIa.microReto7Dias.duracionHoras,
    };
  });
}

describe("evidence-explorer (lógica de exploración e indicadores sobre 40 carreras oficiales)", () => {
  const items = buildOfficialCatalogItems();

  it("cubre los 8 intereses y las 8 habilidades sin devolver listas vacías", () => {
    expect(items).toHaveLength(40);

    for (const interest of SETPOINT_INTERESTS) {
      const result = filterEvidenceCareers(items, {
        ...DEFAULT_EVIDENCE_FILTERS,
        interestId: interest.id,
      });
      expect(result.length, `Interés sin resultados: ${interest.id}`).toBeGreaterThan(0);
    }

    for (const skill of SCCT_APPLIED_STRENGTHS) {
      const result = filterEvidenceCareers(items, {
        ...DEFAULT_EVIDENCE_FILTERS,
        skillId: skill.id,
      });
      expect(result.length, `Habilidad sin resultados: ${skill.id}`).toBeGreaterThan(0);
    }
  });

  it("combina búsqueda semántica, modalidad técnica y costo público S/ 0 correctamente", () => {
    const progResults = filterEvidenceCareers(items, {
      ...DEFAULT_EVIDENCE_FILTERS,
      query: "programacion",
    });
    expect(progResults.length).toBeGreaterThanOrEqual(3);
    expect(progResults.some((r) => r.item.career.area === "Tecnología")).toBe(true);

    const techPublic = filterEvidenceCareers(items, {
      ...DEFAULT_EVIDENCE_FILTERS,
      modality: "tecnica",
      costMode: "publica",
    });
    expect(techPublic.length).toBeGreaterThan(0);
    for (const m of techPublic) {
      expect(m.item.career.tipo).toBe("Programa técnico");
      expect(m.item.career.pension_mensual_min_soles_ref).toBe(0);
    }
  });

  it("resume las 8 áreas oficiales y compara 14 técnicas vs. 26 universitarias con precisión", () => {
    const areas = buildAreaSummaries(items);
    expect(areas).toHaveLength(8);
    expect(areas.reduce((sum, a) => sum + a.total, 0)).toBe(40);

    const comparison = buildModalityComparison(items);
    expect(comparison.tecnica.count).toBe(14);
    expect(comparison.universitaria.count).toBe(26);
    expect(comparison.tecnica.durationLabel).toBe("3 años");
    expect(comparison.modularExamples.length).toBeGreaterThanOrEqual(3);
  });
});
