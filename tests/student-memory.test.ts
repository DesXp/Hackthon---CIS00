import { describe, expect, it } from "vitest";
import {
  buildDeterministicChatReply,
  buildGroundedChatPrompts,
  selectRelevantCatalogCareers,
} from "@/lib/chat-grounding";
import {
  loadCareerEnrichment,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "@/lib/data-loader";
import {
  buildStudentMemorySummary,
  EMPTY_STUDENT_MEMORY,
  extractStudentSignalsFromText,
  getStudentMemoryChips,
  mergeStudentMemory,
  removeStudentMemoryChip,
} from "@/lib/student-memory";

describe("student-memory (cero suposiciones + memoria compartida Zero-PII)", () => {
  it("no extrae ni asume ciudad, presupuesto ni intereses cuando el estudiante solo saluda ('hola')", () => {
    const signals = extractStudentSignalsFromText("hola");
    expect(signals).toEqual({});

    const merged = mergeStudentMemory(EMPTY_STUDENT_MEMORY, signals);
    expect(merged.ciudad).toBeUndefined();
    expect(merged.presupuestoMensual).toBeUndefined();
    expect(merged.interesesIds).toEqual([]);
    expect(getStudentMemoryChips(merged)).toEqual([]);
    expect(buildStudentMemorySummary(merged)).toBe("");
  });

  it("extrae señales explícitas reales (ciudad, presupuesto, intereses, habilidades, familia) sin filtrar PII", () => {
    const signals = extractStudentSignalsFromText(
      "Hola, soy de Arequipa, mi DNI es 71234567, podemos pagar hasta S/ 450 y me gusta programar apps y resolver problemas pero mis papás quieren otra cosa"
    );

    expect(signals.ciudad).toBe("Arequipa");
    expect(signals.presupuestoMensual).toBe(450);
    expect(signals.interesesIds).toContain("technology");
    expect(signals.fortalezasIds).toContain("problem_solving");
    expect(signals.presionFamiliar).toBe(true);

    const merged = mergeStudentMemory(EMPTY_STUDENT_MEMORY, signals);
    const summary = buildStudentMemorySummary(merged);
    expect(summary).toContain("Arequipa");
    expect(summary).toContain("S/ 450");
    expect(summary).not.toContain("71234567");
    expect(merged.notasLibres.join(" ")).not.toContain("71234567");
  });

  it("detecta presupuesto S/ 0 cuando el estudiante menciona opción pública o gratuita", () => {
    const signals = extractStudentSignalsFromText(
      "Busco una carrera técnica gratis en Cusco"
    );
    expect(signals.ciudad).toBe("Cusco");
    expect(signals.presupuestoMensual).toBe(0);
    expect(signals.preferenciaModalidad).toBe("tecnica");
  });

  it("permite al estudiante eliminar chips individuales de su historial local", () => {
    let mem = mergeStudentMemory(
      EMPTY_STUDENT_MEMORY,
      extractStudentSignalsFromText("Soy de Piura, hasta S/ 600, me interesa diseño")
    );
    expect(mem.ciudad).toBe("Piura");
    expect(mem.presupuestoMensual).toBe(600);

    mem = removeStudentMemoryChip(mem, "ciudad", "Piura");
    expect(mem.ciudad).toBeUndefined();

    mem = removeStudentMemoryChip(mem, "presupuesto", "600");
    expect(mem.presupuestoMensual).toBeUndefined();

    expect(mem.interesesIds).toContain("creative_expression");
  });

  it("chat-grounding nunca asume Lima ni S/ 800 cuando el estudiante solo dice 'hola'", () => {
    const careers = loadOfficialCareers();
    const enrichment = loadCareerEnrichment();
    const routes = selectRelevantCatalogCareers("hola", careers);

    const { systemPrompt, userPrompt } = buildGroundedChatPrompts({
      sanitizedQuestion: "hola",
      viewMode: "focus",
      guidanceContext: "Paso 1/6 (Punto de partida). Aún sin respuestas confirmadas.",
      studentMemorySummary: "",
      history: [],
      routes,
      enrichmentMap: enrichment.carreras,
      ejesEtiquetas: [],
      routeReasons: [],
    });

    expect(systemPrompt).toContain("PROHIBIDO ASUMIR DATOS NO CONFIRMADOS");
    expect(userPrompt).toContain("ninguno todavía");
    expect(userPrompt).not.toContain("ciudad Lima");
    expect(userPrompt).not.toContain("S/ 800/mes");

    const reply = buildDeterministicChatReply({
      question: "hola",
      viewMode: "focus",
      selectedRoutes: routes,
      ejesEtiquetas: [],
      routeReasons: [],
      studentMemorySummary: "",
      sources: new Set(),
      steps: [],
    });

    expect(reply).not.toMatch(/\bLima\b/i);
    expect(reply).not.toContain("800");
  });

  it("chat-grounding prioriza carreras exploradas en la web (#evidencia / Catálogo)", () => {
    const careers = loadOfficialCareers();
    const careerMap = loadOfficialCareerMap();
    const routes = selectRelevantCatalogCareers("¿cuánto dura esa carrera?", careers, {
      exploredCareerIds: ["C27"],
      studentMemorySummary: "Carreras revisadas en la web: Desarrollo de Software",
      careerMap,
    });
    expect(routes[0]?.id).toBe("C27");
  });

  it("detecta presupuesto 0 aunque el estudiante escriba solo '0', 'presupuesto 0' o '0 soles', sin confundir edad", () => {
    expect(extractStudentSignalsFromText("0").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("0").preferenciaModalidad).toBe("publica");
    expect(extractStudentSignalsFromText("mi presupuesto es 0").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("tengo 0 soles").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("no tengo plata").presupuestoMensual).toBe(0);
    expect(extractStudentSignalsFromText("tengo 16 años y estoy en 5to").presupuestoMensual).toBeUndefined();
  });
});
