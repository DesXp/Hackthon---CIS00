import {
  loadCareerEnrichment,
  loadDemoProfiles,
  loadOfficialCareerMap,
  loadOfficialCareers,
} from "./data-loader";
import type {
  AlivioPreocupacion,
  CareerCsvRow,
  CareerEnrichment,
  CareerId,
  DemoProfileCsvRow,
  MineduCourse,
  MineduGrade,
  ModoFamiliaPayload,
  OrientarInput,
  OrientarResponse,
  RiasecKey,
  RutaRecomendada,
  ScoreBreakdown,
  ValorOcupacional,
} from "./schemas";
import { getComplementaryRecommendations } from "./complementary-careers";
import { buildPeruCrisisCard, detectEmotionalCrisis, sanitizePii, stripAccents } from "./security";
import {
  RIASEC_LABELS,
  RIASEC_SIMPLE_PHRASE,
  SCCT_APPLIED_STRENGTHS,
  SETPOINT_INTERESTS,
} from "./sjt-content";

const RIASEC_KEYS: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

const KEYWORD_TO_RIASEC: { terms: string[]; boost: Partial<Record<RiasecKey, number>> }[] = [
  { terms: ["programar", "codigo", "software", "videojuegos", "apps", "tecnologia", "datos", "computadora"], boost: { I: 1.4, R: 0.6, C: 0.5 } },
  { terms: ["maquinas", "autos", "reparar", "trabajo manual", "circuitos", "robotica", "electricidad", "armar", "construccion", "obra"], boost: { R: 1.8, I: 0.5 } },
  { terms: ["salud", "ayudar", "empatia", "personas", "cuidar", "ensenar", "comunidad", "escuchar", "atender", "deporte"], boost: { S: 1.7, I: 0.4 } },
  { terms: ["dibujar", "diseno", "creatividad", "arte", "musica", "videos", "redes sociales", "contar historias", "medios", "comunicacion visual"], boost: { A: 1.8, E: 0.4 } },
  { terms: ["negocios", "emprender", "liderar", "organizar", "iniciativa", "ventas", "viajar", "idiomas", "negociar"], boost: { E: 1.6, C: 0.5, S: 0.4 } },
  { terms: ["numeros", "orden", "calculo", "contabilidad", "responsabilidad", "finanzas", "logistica", "almacen"], boost: { C: 1.8, I: 0.7 } },
  { terms: ["medio ambiente", "naturaleza", "investigar", "curiosidad", "observacion", "ciencia", "biologia", "quimica"], boost: { I: 1.7, R: 0.8 } },
  { terms: ["debatir", "leer", "sociedad", "justicia", "argumentacion", "redaccion", "politica", "leyes"], boost: { E: 1.2, S: 1.1, I: 0.9, A: 0.4 } },
  { terms: ["cocinar", "gastronomia", "pasteleria"], boost: { R: 1.2, A: 1.2, E: 0.7 } },
];

const COURSE_GRADE_POINTS: Record<MineduGrade, number> = {
  AD: 1.0,
  A: 0.75,
  B: 0.45,
  C: 0.15,
};

interface NormalizedStudentProfile {
  perfilDemoCargado: string | null;
  turno1Triaje: "descubrir" | "comparar" | "bloqueo";
  riasecVector: Record<RiasecKey, number>;
  brechaExposicion: RiasecKey[];
  autoeficaciaBajaConInteres: RiasecKey[];
  valorOcupacional: ValorOcupacional | null;
  interesesTokens: string[];
  fortalezasTokens: string[];
  setpointMatchedIds: string[];
  interesesDeclarados: string[];
  fortalezasDeclaradas: string[];
  horizonteSanitizado: string;
  notas: Partial<Record<MineduCourse, MineduGrade>>;
  ciudad: string;
  presupuestoMensual: number;
  preferencia: string;
  preocupacion: string;
  presionFamiliar: boolean;
  senialVocacionPrestada: boolean;
  trazabilidadBase: string[];
}

function tokenizeList(items: string[]): string[] {
  const tokens: string[] = [];
  for (const item of items) {
    const clean = stripAccents(item).trim();
    if (!clean) continue;
    tokens.push(clean);
    for (const part of clean.split(/[^a-z0-9]+/)) {
      if (part.length >= 4) tokens.push(part);
    }
  }
  return Array.from(new Set(tokens));
}

function buildDemoProfileVector(profile: DemoProfileCsvRow): Record<RiasecKey, number> {
  const vec: Record<RiasecKey, number> = { R: 0.5, I: 0.5, A: 0.5, S: 0.5, E: 0.5, C: 0.5 };
  const corpus = stripAccents(
    [...profile.intereses, ...profile.fortalezas, profile.preferencia].join(" ")
  );

  for (const mapping of KEYWORD_TO_RIASEC) {
    if (mapping.terms.some((t) => corpus.includes(t))) {
      for (const [k, v] of Object.entries(mapping.boost)) {
        vec[k as RiasecKey] += v ?? 0;
      }
    }
  }

  // Ligero refuerzo por notas AD para perfiles ficticios cargados sin SJT previo
  if (profile.notas["Matemática"] === "AD") {
    vec.I += 0.6;
    vec.C += 0.6;
  }
  if (profile.notas["Ciencia y Tecnología"] === "AD") {
    vec.I += 0.7;
    vec.R += 0.3;
  }
  if (profile.notas["Arte y Cultura"] === "AD") vec.A += 0.9;
  if (profile.notas["Comunicación"] === "AD" || profile.notas["Ciencias Sociales"] === "AD") {
    vec.S += 0.6;
    vec.E += 0.5;
  }
  if (profile.notas["Educación para el Trabajo"] === "AD") {
    vec.R += 0.6;
    vec.E += 0.5;
  }
  if (profile.notas["Inglés"] === "AD") {
    vec.E += 0.4;
    vec.S += 0.3;
  }

  return vec;
}

function detectBorrowedVocation(
  preocupacion: string,
  presionFamiliar: boolean,
  notas: Partial<Record<MineduCourse, MineduGrade>>
): boolean {
  const clean = stripAccents(preocupacion);
  if (
    presionFamiliar ||
    clean.includes("presion familiar") ||
    clean.includes("en casa quieren") ||
    clean.includes("mi papa quiere") ||
    clean.includes("mi mama quiere") ||
    clean.includes("estudiar medicina") ||
    clean.includes("piensen que el arte")
  ) {
    return true;
  }
  // Señal suave adicional: destaca mucho en Comunicación/CCSS o Arte pero duda por presión externa
  const strongHum =
    notas["Comunicación"] === "AD" ||
    notas["Ciencias Sociales"] === "AD" ||
    notas["Arte y Cultura"] === "AD";
  return strongHum && clean.includes("familia");
}

function normalizeStudentInput(input: OrientarInput): {
  profile: NormalizedStudentProfile;
  piiDetected: boolean;
  redactedTypes: string[];
  rawTextsForCrisis: string[];
} {
  const demoProfiles = loadDemoProfiles();
  const demo =
    input.modo === "perfil_demo" && input.perfilDemoId
      ? demoProfiles.find((p) => p.id === input.perfilDemoId) ?? null
      : null;

  const rawFreeTexts = [
    input.horizonte2Anios ?? "",
    ...(input.interesesLibres ?? []),
    ...(input.fortalezasLibres ?? []),
    input.contexto?.preocupacion ?? "",
    input.contexto?.preferencia ?? "",
  ];

  // PII Shield Pre-LLM sobre todos los campos de texto libre
  const piiResults = rawFreeTexts.map((t) => sanitizePii(t));
  const piiDetected = piiResults.some((r) => r.piiDetected);
  const redactedTypes = Array.from(new Set(piiResults.flatMap((r) => r.redactedTypes)));

  const horizonteSanitizado = piiResults[0]?.sanitizedText ?? "";

  if (demo) {
    const riasecVector = buildDemoProfileVector(demo);
    const senialVocacionPrestada = detectBorrowedVocation(demo.preocupacion, false, demo.notas);
    return {
      profile: {
        perfilDemoCargado: demo.id,
        turno1Triaje:
          stripAccents(demo.preferencia).includes("todavia no sabe") ? "bloqueo" : "comparar",
        riasecVector,
        brechaExposicion: [],
        autoeficaciaBajaConInteres: [],
        valorOcupacional: null,
        interesesTokens: tokenizeList([...demo.intereses, ...demo.fortalezas]),
        fortalezasTokens: tokenizeList(demo.fortalezas),
        setpointMatchedIds: [],
        interesesDeclarados: demo.intereses,
        fortalezasDeclaradas: demo.fortalezas,
        horizonteSanitizado: demo.intereses.join(", "),
        notas: demo.notas,
        ciudad: demo.ciudad,
        presupuestoMensual: demo.presupuesto_mensual_soles,
        preferencia: demo.preferencia,
        preocupacion: demo.preocupacion,
        presionFamiliar: senialVocacionPrestada,
        senialVocacionPrestada,
        trazabilidadBase: [
          `Perfil ficticio oficial ${demo.id} (${demo.ciudad}, presupuesto S/ ${demo.presupuesto_mensual_soles}/mes).`,
          `Intereses declarados: ${demo.intereses.join(", ")}.`,
          `Fortalezas: ${demo.fortalezas.join(", ")}.`,
        ],
      },
      piiDetected,
      redactedTypes,
      rawTextsForCrisis: rawFreeTexts,
    };
  }

  // Modo conversacional de 6 turnos (neuro-simbólico con SJT + SCCT + EFT + Valores)
  const vec: Record<RiasecKey, number> = { R: 0.6, I: 0.6, A: 0.6, S: 0.6, E: 0.6, C: 0.6 };
  const trazabilidadBase: string[] = [];
  const brechaExposicion: RiasecKey[] = [];
  const autoeficaciaBajaConInteres: RiasecKey[] = [];

  if (input.sjt1) {
    vec[input.sjt1.best] += 2.2;
    const neutral1 = (["R", "C", "S"] as const).find(
      (k) => k !== input.sjt1!.best && k !== input.sjt1!.worst
    );
    if (neutral1) vec[neutral1] += 0.6;
    vec[input.sjt1.worst] -= 0.8;
    trazabilidadBase.push(
      `En el Escenario 1 elegiste energía en "${RIASEC_LABELS[input.sjt1.best].nombre}".`
    );
  }

  if (input.sjt2) {
    vec[input.sjt2.best] += 2.2;
    const neutral2 = (["I", "A", "E"] as const).find(
      (k) => k !== input.sjt2!.best && k !== input.sjt2!.worst
    );
    if (neutral2) vec[neutral2] += 0.6;
    vec[input.sjt2.worst] -= 0.8;
    trazabilidadBase.push(
      `En el Escenario 2 elegiste liderar "${RIASEC_LABELS[input.sjt2.best].nombre}".`
    );
  }

  // Sonda SCCT: si descartó una tarea por falta de exposición o duda de capacidad,
  // neutralizamos la penalización (-0.8 -> 0) en lugar de tratarlo como desinterés real.
  if (input.sondaScct) {
    if (input.sondaScct.motivo === "falta_exposicion" || input.sondaScct.motivo === "dificultad") {
      vec[input.sondaScct.polo] = Math.max(vec[input.sondaScct.polo] + 0.9, 0.7);
      brechaExposicion.push(input.sondaScct.polo);
      trazabilidadBase.push(
        `Sonda SCCT: no penalizamos "${RIASEC_LABELS[input.sondaScct.polo].nombre}" porque aún no lo probaste a fondo.`
      );
    }
  }

  // Autoeficacia SCCT (escala opcional 1-4): refuerza confianza alta sin castigar intereses con duda de capacidad
  if (input.autoeficaciaScct) {
    const scctMap: {
      key: keyof NonNullable<OrientarInput["autoeficaciaScct"]>;
      poles: RiasecKey[];
    }[] = [
      { key: "analitica", poles: ["I", "C"] },
      { key: "practica", poles: ["R"] },
      { key: "creativa", poles: ["A", "E"] },
      { key: "social", poles: ["S"] },
    ];
    const pickedBest = new Set<RiasecKey>(
      [input.sjt1?.best, input.sjt2?.best].filter((x): x is RiasecKey => Boolean(x))
    );

    for (const item of scctMap) {
      const score = input.autoeficaciaScct[item.key];
      if (!score) continue;
      for (const pole of item.poles) {
        if (score >= 3) {
          vec[pole] += score === 4 ? 0.55 : 0.25;
        } else if (score <= 2 && pickedBest.has(pole)) {
          // Patrón SCCT clave: alto interés + baja autoeficacia -> NO penalizamos, marcamos para micro-retos
          if (!autoeficaciaBajaConInteres.includes(pole)) {
            autoeficaciaBajaConInteres.push(pole);
          }
          trazabilidadBase.push(
            `Autoeficacia SCCT: mostraste interés en "${RIASEC_LABELS[pole].nombre}" aunque hoy dudas de tu nivel; no lo descartamos porque es una habilidad entrenable.`
          );
        }
      }
    }
  }

  // Valores ocupacionales (Dawis & Lofquist, opcional): alimenta el ajuste de intereses y viabilidad
  const valorOcupacional = input.valorOcupacional ?? null;
  if (valorOcupacional === "autonomia_creativa") {
    vec.A += 0.45;
    vec.E += 0.35;
    trazabilidadBase.push("Valor ocupacional priorizado: autonomía creativa y proyectos propios.");
  } else if (valorOcupacional === "impacto_social") {
    vec.S += 0.55;
    trazabilidadBase.push("Valor ocupacional priorizado: impacto directo en personas y comunidad.");
  } else if (valorOcupacional === "profundidad_tecnica") {
    vec.I += 0.45;
    trazabilidadBase.push("Valor ocupacional priorizado: profundidad técnica o científica.");
  } else if (valorOcupacional === "estabilidad_rapida") {
    trazabilidadBase.push("Valor ocupacional priorizado: ingreso y estabilidad temprana.");
  }

  // Refuerzo estructurado SETPOINT (intereses) + SCCT (fortalezas aplicadas) + horizonte 2 años
  const cleanInteresesLibres = (input.interesesLibres ?? [])
    .map((t) => sanitizePii(t).sanitizedText.trim())
    .filter(Boolean);
  const cleanFortalezasLibres = (input.fortalezasLibres ?? [])
    .map((t) => sanitizePii(t).sanitizedText.trim())
    .filter(Boolean);

  const normalizedIntereses = cleanInteresesLibres.map((x) => stripAccents(x));
  const normalizedFortalezas = cleanFortalezasLibres.map((x) => stripAccents(x));

  const matchedSetpoint = SETPOINT_INTERESTS.filter((sp) => {
    const labelNorm = stripAccents(sp.etiqueta);
    return normalizedIntereses.some((item) => item === labelNorm || item.includes(labelNorm));
  });

  const matchedStrengths = SCCT_APPLIED_STRENGTHS.filter((st) => {
    const labelNorm = stripAccents(st.etiqueta);
    return normalizedFortalezas.some((item) => item === labelNorm || item.includes(labelNorm));
  });

  for (const sp of matchedSetpoint) {
    for (const [k, v] of Object.entries(sp.riasecBoost)) {
      vec[k as RiasecKey] += (v ?? 0) * 0.55;
    }
  }
  for (const st of matchedStrengths) {
    for (const [k, v] of Object.entries(st.riasecBoost)) {
      vec[k as RiasecKey] += (v ?? 0) * 0.45;
    }
  }

  if (matchedSetpoint.length > 0) {
    trazabilidadBase.push(
      `Intereses elegidos: ${matchedSetpoint.map((s) => s.etiqueta).join(", ")}.`
    );
  }
  if (cleanFortalezasLibres.length > 0) {
    trazabilidadBase.push(`Fortalezas reconocidas: ${cleanFortalezasLibres.join(", ")}.`);
  }

  const extraTokens = tokenizeList([
    horizonteSanitizado,
    ...cleanInteresesLibres,
    ...matchedSetpoint.flatMap((s) => s.keywords),
    ...cleanFortalezasLibres,
    ...matchedStrengths.flatMap((s) => s.keywords),
  ]);
  const fortalezasTokens = tokenizeList([
    ...cleanFortalezasLibres,
    ...matchedStrengths.flatMap((s) => s.keywords),
  ]);
  const corpus = stripAccents(extraTokens.join(" "));

  for (const mapping of KEYWORD_TO_RIASEC) {
    if (mapping.terms.some((t) => corpus.includes(t))) {
      for (const [k, v] of Object.entries(mapping.boost)) {
        vec[k as RiasecKey] += (v ?? 0) * 0.65;
      }
    }
  }

  for (const key of RIASEC_KEYS) {
    vec[key] = Math.max(0.1, Number(vec[key].toFixed(2)));
  }

  const notas = input.notas ?? {};
  const ciudad = sanitizePii(input.contexto?.ciudad ?? "Lima").sanitizedText || "Lima";
  const presupuestoMensual = input.contexto?.presupuestoMensual ?? 800;
  const preferencia = sanitizePii(input.contexto?.preferencia ?? "comparar opciones").sanitizedText;
  const preocupacion = sanitizePii(input.contexto?.preocupacion ?? "").sanitizedText;
  const presionFamiliar = Boolean(input.contexto?.presionFamiliar);
  const senialVocacionPrestada = detectBorrowedVocation(preocupacion, presionFamiliar, notas);

  if (horizonteSanitizado) {
    trazabilidadBase.push(`En tu horizonte a 2 años destacaste: "${horizonteSanitizado.slice(0, 90)}".`);
  }
  trazabilidadBase.push(`Contexto real: ${ciudad}, presupuesto referencial S/ ${presupuestoMensual}/mes.`);

  return {
    profile: {
      perfilDemoCargado: null,
      turno1Triaje: input.turno1Triaje,
      riasecVector: vec,
      brechaExposicion,
      autoeficaciaBajaConInteres,
      valorOcupacional,
      interesesTokens: extraTokens,
      fortalezasTokens,
      setpointMatchedIds: matchedSetpoint.map((s) => s.id),
      interesesDeclarados: cleanInteresesLibres,
      fortalezasDeclaradas: cleanFortalezasLibres,
      horizonteSanitizado,
      notas,
      ciudad,
      presupuestoMensual,
      preferencia,
      preocupacion,
      presionFamiliar,
      senialVocacionPrestada,
      trazabilidadBase,
    },
    piiDetected,
    redactedTypes,
    rawTextsForCrisis: rawFreeTexts,
  };
}

function cosineSimilarity(
  a: Record<RiasecKey, number>,
  b: Record<RiasecKey, number>
): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of RIASEC_KEYS) {
    dot += a[k] * b[k];
    magA += a[k] * a[k];
    magB += b[k] * b[k];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function scoreCareer(
  career: CareerCsvRow,
  enrichment: CareerEnrichment,
  student: NormalizedStudentProfile
): { breakdown: ScoreBreakdown; matchedReasons: string[] } {
  const matchedReasons: string[] = [];

  // 1. Afinidad RIASEC (0 - 40 pts)
  const sim = cosineSimilarity(student.riasecVector, enrichment.riasec);
  const riasecScore = Number((Math.max(0, sim) * 40).toFixed(1));

  // 2. Coincidencia de Cursos MINEDU (0 - 25 pts)
  let notasScore = 12.5;
  const studentNotesEntries = Object.entries(student.notas) as [MineduCourse, MineduGrade][];
  if (studentNotesEntries.length > 0 && career.cursos_relacionados.length > 0) {
    let sum = 0;
    let count = 0;
    const strongCourses: string[] = [];
    for (const courseName of career.cursos_relacionados) {
      const grade = student.notas[courseName as MineduCourse];
      if (grade) {
        sum += COURSE_GRADE_POINTS[grade];
        count += 1;
        if (grade === "AD" || grade === "A") {
          strongCourses.push(`${courseName} (${grade})`);
        }
      }
    }
    if (count > 0) {
      notasScore = Number(((sum / count) * 25).toFixed(1));
      if (strongCourses.length > 0) {
        matchedReasons.push(`Tus notas fuertes en ${strongCourses.join(" y ")} respaldan esta opción.`);
      }
    }
  }

  // 3. Intereses directos del CSV + SETPOINT + Intereses Puente + Fortalezas SCCT (0 - 20 pts)
  const careerDirect = career.intereses_afines.map((x) => stripAccents(x));
  const careerBridge = enrichment.interesesPuente.map((x) => stripAccents(x));
  const careerTitleArea = stripAccents(`${career.nombre} ${career.area} ${career.salidas_laborales.join(" ")}`);
  const careerSkillsText = stripAccents(
    `${career.nombre} ${career.area} ${career.intereses_afines.join(" ")} ${enrichment.interesesPuente.join(" ")} ${enrichment.radarIa.habilidadesHumanas.join(" ")}`
  );

  let interestHits = 0;
  const hitLabels: string[] = [];

  // 3a. Cruce estructurado SETPOINT (modo conversacional)
  const matchedSetpointForCareer = SETPOINT_INTERESTS.filter(
    (sp) => student.setpointMatchedIds.includes(sp.id) && sp.areasCsv.includes(career.area)
  );
  if (matchedSetpointForCareer.length > 0) {
    interestHits += 2.4 * matchedSetpointForCareer.length;
    matchedReasons.push(
      `Encaja con tu interés en ${matchedSetpointForCareer.map((s) => s.etiqueta).join(" y ")}.`
    );
  }

  for (const token of student.interesesTokens) {
    if (token.length < 4) continue;
    const directMatch = careerDirect.some((c) => c.includes(token) || token.includes(c));
    const bridgeMatch = careerBridge.some((c) => c.includes(token) || token.includes(c));
    const titleMatch = careerTitleArea.includes(token);

    if (directMatch) {
      interestHits += 2.2;
      if (hitLabels.length < 3 && !hitLabels.includes(token)) hitLabels.push(token);
    } else if (bridgeMatch) {
      interestHits += 1.6;
      if (hitLabels.length < 3 && !hitLabels.includes(token)) hitLabels.push(token);
    } else if (titleMatch) {
      interestHits += 0.9;
    }
  }
  if (matchedSetpointForCareer.length === 0 && hitLabels.length > 0) {
    matchedReasons.push(`Conecta directo con lo que te interesa (${hitLabels.join(", ")}).`);
  }

  // 3b. Cruce explícito de Fortalezas aplicadas (SCCT / O*NET)
  const matchedStrengthOptions = SCCT_APPLIED_STRENGTHS.filter((st) => {
    const isDeclared = student.fortalezasDeclaradas.some(
      (f) => stripAccents(f) === stripAccents(st.etiqueta)
    );
    if (!isDeclared) return false;
    const keywordMatch = st.keywords.some((kw) => careerSkillsText.includes(kw));
    const poleMatch = Object.keys(st.riasecBoost).some(
      (k) => enrichment.riasec[k as RiasecKey] >= 0.72
    );
    return keywordMatch || poleMatch;
  });

  if (matchedStrengthOptions.length > 0) {
    interestHits += 1.2;
    matchedReasons.push(
      `Aprovecha tu fortaleza en ${matchedStrengthOptions
        .slice(0, 2)
        .map((s) => s.etiqueta.toLowerCase())
        .join(" y ")}.`
    );
  } else {
    const strengthHits: string[] = [];
    for (const token of student.fortalezasTokens) {
      if (token.length < 4) continue;
      if (careerSkillsText.includes(token) && strengthHits.length < 3 && !strengthHits.includes(token)) {
        strengthHits.push(token);
      }
    }
    if (strengthHits.length > 0) {
      matchedReasons.push(`Aprovecha tus fortalezas en ${strengthHits.join(", ")}.`);
    }
  }

  const interesesScore = Number(Math.min(20, interestHits * 4.2).toFixed(1));

  // 4. Factibilidad Económica y Preferencia (0 - 15 pts)
  let viabilidad = 6;
  const pref = stripAccents(student.preferencia);
  const preoc = stripAccents(student.preocupacion);
  const isTech = career.tipo === "Programa técnico";
  const hasPublic = career.pension_mensual_min_soles_ref === 0;

  if (hasPublic) {
    viabilidad += 4;
    if (student.presupuestoMensual <= 600 || pref.includes("publica") || pref.includes("beca")) {
      viabilidad += 2;
      matchedReasons.push("Incluye oferta pública (pensión referencial S/ 0 en el catálogo oficial).");
    }
  } else if (career.pension_mensual_min_soles_ref <= student.presupuestoMensual) {
    viabilidad += 3;
    matchedReasons.push(
      `Su pensión mínima referencial (S/ ${career.pension_mensual_min_soles_ref}/mes) encaja en tu presupuesto.`
    );
  } else {
    viabilidad -= 3.5;
  }

  const explicitlyWantsUni = pref.includes("universidad");
  const wantsShort =
    pref.includes("corta") ||
    pref.includes("tecnico") ||
    pref.includes("pronto") ||
    pref.includes("trabajar y estudiar") ||
    preoc.includes("mudarse") ||
    (!explicitlyWantsUni && preoc.includes("carrera larga"));

  if (wantsShort && isTech) {
    viabilidad += pref.includes("trabajar y estudiar") ? 2.2 : 3.5;
    matchedReasons.push("Duración corta de 3 años alineada a tu meta de inserción laboral temprana.");
  } else if (explicitlyWantsUni && !isTech) {
    viabilidad += 2.8;
  }

  // Ajuste por valor ocupacional (Dawis & Lofquist, solo si el estudiante lo respondió)
  if (student.valorOcupacional === "estabilidad_rapida" && isTech) {
    viabilidad += 2.0;
    matchedReasons.push(
      "Coincide con tu prioridad de estabilidad e ingreso temprano (programa técnico de 3 años)."
    );
  } else if (
    student.valorOcupacional === "profundidad_tecnica" &&
    !isTech &&
    ["Tecnología", "Ingeniería", "Salud"].includes(career.area)
  ) {
    viabilidad += 1.6;
    matchedReasons.push(
      "Alineada a tu interés en profundizar en una especialidad técnica o científica."
    );
  }

  // Protección contra recomendar Medicina (7 años) sin interés explícito en salud/medicina
  const mentionsHealth = student.interesesTokens.some((t) =>
    ["salud", "medicina", "enfermeria", "curar", "hospitales", "pacientes", "biologia"].includes(t)
  );
  if (career.id === "C11" && !mentionsHealth) {
    viabilidad -= 6;
  }

  // Protección especial contra "vocación prestada" (ej. P08 presionado por Medicina sin base CyT AD)
  if (
    career.id === "C11" &&
    student.senialVocacionPrestada &&
    preoc.includes("medicina") &&
    student.notas["Ciencia y Tecnología"] !== "AD"
  ) {
    viabilidad -= 6;
  }

  // Penalización suave para carrera de 7 años si preocupa aguantar carrera larga
  if (career.duracion_anios >= 7 && preoc.includes("larga")) {
    viabilidad -= 4.5;
  }

  const viabilidadScore = Number(Math.max(0, Math.min(15, viabilidad)).toFixed(1));
  const total = Number((riasecScore + notasScore + interesesScore + viabilidadScore).toFixed(1));

  return {
    breakdown: {
      total,
      riasec: riasecScore,
      notas: notasScore,
      intereses: interesesScore,
      viabilidad: viabilidadScore,
    },
    matchedReasons,
  };
}

function getEconomicFeasibility(
  career: CareerCsvRow,
  presupuesto: number
): RutaRecomendada["factibilidadEconomica"] {
  if (career.pension_mensual_min_soles_ref === 0) return "publica_disponible";
  if (career.pension_mensual_min_soles_ref <= presupuesto) return "dentro_presupuesto";
  return "requiere_beca_o_puente";
}

function buildAlivioPreocupacion(
  student: NormalizedStudentProfile,
  rutas: RutaRecomendada[]
): AlivioPreocupacion {
  const preoc = stripAccents(student.preocupacion);
  const isRegional = stripAccents(student.ciudad) !== "lima";

  if (preoc.includes("medicina") || (student.senialVocacionPrestada && preoc.includes("presion"))) {
    return {
      categoria: "presion_familiar",
      titulo: "Cómo conversar en casa cuando hay presión por una carrera",
      validacion:
        "Es muy común sentir culpa al diferir de lo que sueñan en casa; en Perú los padres suelen insistir por miedo a la inestabilidad laboral, no por falta de cariño.",
      datosVerificados:
        "Medicina Humana (C11) exige mínimo 7 años en el catálogo oficial más examen muy competitivo. En Perú la interrupción universitaria semestral llegó a 14.7% (MINEDU 2023-2) y el desajuste vocacional acelera el abandono en los primeros ciclos.",
      fuente: "MINEDU (RVM 095-2024) · OCDE (2026) · Catálogo oficial Manantial",
      accionConcreta:
        "Usa la Ficha Modo Familia de abajo para mostrar con datos tus fortalezas reales (por ejemplo, Comunicación/Ciencias Sociales) y proponer 2 entrevistas de 15 minutos con profesionales.",
    };
  }

  if (preoc.includes("arte") || preoc.includes("creativ")) {
    return {
      categoria: "prejuicio_arte",
      titulo: "Desmontando con datos el mito de que lo creativo no da trabajo",
      validacion:
        "Muchas familias temen que el arte sea solo un pasatiempo porque desconocen cómo el diseño, lo digital y la comunicación se integran hoy a casi todas las empresas.",
      datosVerificados:
        "Según el cruce oficial SIRIES–PLAME de PRONABEC–MINEDU (2024), egresados formales de Arte y Humanidades promedian S/ 2,052/mes, muy cerca de Administración/Derecho (S/ 2,134) y Salud (S/ 2,109). La estrategia más rentable es la 'aleación vocacional': unir creatividad con diseño web, marketing digital o comunicación.",
      fuente: "PRONABEC–MINEDU (Reporte N.º 004, 2024) · MTPE Mi Carrera",
      accionConcreta:
        "Presenta en casa el contraste entre una ruta creativa digital de 3 años (ej. Marketing Digital o Diseño Web) y una universitaria con portafolio demostrable.",
    };
  }

  if (preoc.includes("mudarse") || preoc.includes("no haya la carrera") || (isRegional && preoc.includes("ciudad"))) {
    return {
      categoria: "mudanza_region",
      titulo: "Costos ocultos de migrar vs. estrategias inteligentes desde tu región",
      validacion:
        "Preocuparte por el costo de mudarte es una señal de madurez financiera: muchas veces la pensión es S/ 0 pero vivir fuera rompe el presupuesto familiar.",
      datosVerificados:
        "En Perú, el 45.6% de becarios de Beca 18 tuvo que migrar de departamento (PRONABEC 2026) y la manutención mínima de referencia con alojamiento bordea S/ 1,260/mes (111.5% de la RMV). Como Beca 18 cubre solo ~2.4% de la matrícula nacional, conviene tener siempre un Plan A local viable.",
      fuente: "PRONABEC (2026) · BID (2025) · OCDE (2026)",
      accionConcreta:
        "Verifica primero qué carreras de tus 3 rutas existen en universidades públicas o institutos licenciados MINEDU en tu ciudad (TUNI.PE) antes de comprometer gastos de mudanza.",
    };
  }

  if (preoc.includes("cara") || preoc.includes("pagar") || preoc.includes("pension")) {
    const publicasCount = rutas.filter((r) => r.datosOficialesCsv.pension_mensual_min_soles_ref === 0).length;
    return {
      categoria: "costos_pension",
      titulo: "Estudiar sin endeudarse: oferta pública S/ 0 y ruta escalonada",
      validacion:
        "En Perú las familias financian el 61% de la educación superior (vs. 30% en la OCDE), así que cuidar el bolsillo desde el inicio es clave para no abandonar.",
      datosVerificados:
        `33 de las 40 opciones del catálogo oficial incluyen oferta pública con pensión referencial S/ 0 (y ${publicasCount} de tus 3 rutas la tienen). Además, un programa técnico licenciado de 3 años permite generar ingresos antes y evaluar luego convalidación (Ley 30512).`,
      fuente: "OCDE (2026) · Catálogo oficial Manantial · Ley N.º 30512",
      accionConcreta:
        "Armar Plan A (admisión a pública S/ 0 con preparación gratuita + postulación a Beca 18/Permanencia) y Plan B (programa técnico público licenciado por MINEDU).",
    };
  }

  if (preoc.includes("letras")) {
    return {
      categoria: "rendimiento_letras",
      titulo: "Tus fortalezas prácticas y técnicas valen oro en el mercado peruano",
      validacion:
        "No necesitas destacar en cursos de letras o memorización teórica para construir una carrera formal, bien pagada y resistente a la automatización.",
      datosVerificados:
        "En Perú, el 65% de la demanda empresarial busca perfiles técnicos frente a solo 35% de matrícula (PRONABEC / MTPE EDO). Especialidades técnicas prácticas como Mecánica, Electricidad y Automatización figuran entre las de mayor demanda y menor riesgo de automatización por IA.",
      fuente: "PRONABEC (RDE 033-2026) · MTPE EDO · OIT WP140 (2025)",
      accionConcreta:
        "Prioriza un instituto técnico licenciado por MINEDU con talleres reales y refuerza lectura técnica aplicada (manuales y diagramas), sin bloquearte por notas escolares generales.",
    };
  }

  if (preoc.includes("larga")) {
    return {
      categoria: "carrera_larga",
      titulo: "No tienes que comprometerte a 7 años desde el día 1",
      validacion:
        "A los 15–17 años pensar en proyectos de 6 o 7 años genera desgaste; es completamente válido preferir metas con resultados visibles en 3 años.",
      datosVerificados:
        "En América Latina los programas técnicos cortos (2–3 años) alcanzan mayor tasa de graduación (57%) que los pregrados universitarios (46%, Banco Mundial). Empezar en 3 años te da título, experiencia e ingresos antes de decidir si escalas a 5 años.",
      fuente: "Banco Mundial (2021) · Catálogo oficial Manantial",
      accionConcreta:
        "Compara en tus 3 rutas la línea de tiempo real: 3 años (técnica) vs. 5 años (universitaria) y prueba el micro-reto de 7 días antes de matricularte.",
    };
  }

  if (preoc.includes("elegir mal") || preoc.includes("perder dinero")) {
    return {
      categoria: "elegir_mal_dinero",
      titulo: "Cómo reducir al mínimo el riesgo de elegir mal",
      validacion:
        "Tener miedo a perder tiempo y dinero te protege de decidir por impulso. El error no es dudar, sino matricularse sin haber probado el día a día de la carrera.",
      datosVerificados:
        "En Perú ~6 de cada 10 jóvenes eligen sin información laboral suficiente (MTPE), y el 78% decide sin contrastar salidas reales (Banco Mundial/SENAJU). Probar tareas reales antes de pagar matrícula reduce drásticamente el riesgo de cambio temprano.",
      fuente: "MTPE (2025) · MineduLAB / J-PAL / Banco Mundial",
      accionConcreta:
        "Ejecuta esta semana los micro-retos gratuitos de 7 días de tus 2 rutas favoritas y firma en casa la Cláusula de Revisión Temprana sin culpa.",
    };
  }

  if (preoc.includes("todos ya decidieron") || student.turno1Triaje === "bloqueo") {
    return {
      categoria: "indecision_pares",
      titulo: "No estás atrasado/a: casi 4 de cada 10 jóvenes sienten exactamente lo mismo",
      validacion:
        "En redes o en el salón parece que todos tienen su futuro resuelto, pero la mayoría solo repite las 10 carreras tradicionales que escucha desde niño.",
      datosVerificados:
        "Según la OCDE (PISA 2022 / 2025), el 39% de adolescentes de 15 años no tiene un plan vocacional claro, incluso después de haber llenado tests clásicos (64%). Estas 3 opciones no son una sentencia: son 3 hipótesis reversibles para explorar.",
      fuente: "OCDE PISA 2022 / The State of Global Teenage Career Preparation (2025)",
      accionConcreta:
        "Elige solo 1 micro-reto de 30 minutos a 3 horas esta semana para descubrir qué actividad te da energía real, sin compararte con tus compañeros.",
    };
  }

  return {
    categoria: "general",
    titulo: "Decidir con calma, datos oficiales y pruebas reales",
    validacion:
      "Elegir qué estudiar no es adivinar un destino fijo, sino comparar opciones concretas con información transparente sobre duración, costos y salidas.",
    datosVerificados:
      "Estudios en más de 2,000 colegios del Perú (MineduLAB / J-PAL / Banco Mundial) comprobaron que explorar datos realistas junto con la familia reduce la deserción desde el primer año.",
    fuente: "MineduLAB / J-PAL / Banco Mundial · OCDE (2026)",
    accionConcreta:
      "Revisa tus 3 rutas contrastadas, realiza 1 micro-reto gratuito esta semana y comparte la Ficha Modo Familia en casa.",
  };
}

function buildModoFamilia(
  student: NormalizedStudentProfile,
  rutas: RutaRecomendada[],
  alivio: AlivioPreocupacion
): ModoFamiliaPayload {
  const isRegional = stripAccents(student.ciudad) !== "lima";
  const resumenRutas = rutas
    .map(
      (r) =>
        `• ${r.rol}: ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.tipo}, ${r.datosOficialesCsv.duracion_anios} años, pensión ref. S/ ${r.datosOficialesCsv.pension_mensual_min_soles_ref}–${r.datosOficialesCsv.pension_mensual_max_soles_ref}/mes)`
    )
    .join("\n");

  const resumenPadres =
    `Hola familia: este resumen busca facilitar una conversación serena y con datos oficiales sobre las opciones vocacionales en ${student.ciudad}. ` +
    `Las áreas con mayor afinidad exploradas son ${rutas[0].datosOficialesCsv.area} y ${rutas[1].datosOficialesCsv.area}. ` +
    `Proponemos comparar 3 rutas reversibles —incluyendo al menos una alternativa técnica corta de 3 años— antes de comprometer matrícula.`;

  const alertaCostosOcultos = isRegional
    ? `Atención a costos ocultos desde ${student.ciudad}: además de la pensión (S/ 0 en públicas), migrar a otra ciudad implica manutención de referencia cercana a S/ 1,260/mes (PRONABEC) y preparación de admisión. Verifiquen primero oferta licenciada local en TUNI.PE y MINEDU.`
    : `Atención a costos ocultos: incluso con pensión S/ 0 en oferta pública, consideren preparación de admisión, movilidad, materiales/instrumental y tiempo real hasta titulación. Para institutos técnicos, verifiquen siempre que esté licenciado por MINEDU (hoy solo 51 de 343 IESTP públicos lo están).`;

  const dinamica15Min = [
    {
      paso: 1,
      titulo: "Minutos 1–5 · Separar miedos y metas (sin nombrar carreras)",
      instruccion:
        "Mamá/papá (o hermana/o mayor) anota 2 temores económicos y 2 deseos de bienestar. El/la joven anota 2 actividades que disfruta resolver y 2 dudas sobre la vida adulta.",
    },
    {
      paso: 2,
      titulo: "Minutos 6–10 · Comparar las 3 rutas con los números en la mesa",
      instruccion:
        "Revisen juntos duración (3 vs. 5–7 años), pensión oficial (destacando S/ 0) y salidas laborales. El foco no es ganar una discusión, sino ver qué opción equilibra vocación y viabilidad.",
    },
    {
      paso: 3,
      titulo: "Minutos 11–15 · Acordar el siguiente paso pequeño (sin matrícula aún)",
      instruccion:
        "Elijan 1 micro-reto gratuito de 7 días y 2 conocidos/contactos de la familia para hacer una llamada informativa de 15 minutos esta semana.",
    },
  ];

  const traductorObjeciones = [
    {
      fraseComun: "“Una carrera técnica es menos que la universidad.”",
      miedoProtector: "Miedo a que le falte estabilidad o reconocimiento en el futuro.",
      respuestaConDatos:
        "En Perú el mercado demanda 65% perfiles técnicos frente a 35% de matrícula (PRONABEC/MTPE). En un instituto licenciado MINEDU, en 3 años ya genera ingresos y puede convalidar créditos después (Ley 30512).",
    },
    {
      fraseComun: "“Estudia algo seguro y tradicional aunque no te guste mucho.”",
      miedoProtector: "Deseo legítimo de proteger el esfuerzo económico del hogar.",
      respuestaConDatos:
        "Elegir sin afinidad dispara la interrupción temprana (14.7% semestral en Perú, MINEDU) y la sobrecualificación (52% de universitarios, OCDE). Alinear fortalezas reales + datos protege mejor la inversión familiar.",
    },
    {
      fraseComun: "“Del arte o lo creativo no se vive.”",
      miedoProtector: "Preocupación por la informalidad en profesiones artísticas tradicionales.",
      respuestaConDatos:
        "El cruce oficial PRONABEC–MINEDU muestra que egresados formales de Arte y Humanidades promedian S/ 2,052/mes. Hibridar creatividad con marketing digital, diseño web o comunicación reduce mucho el riesgo.",
    },
  ];

  const clausulaRevision =
    "Acuerdo Familiar de Revisión Temprana sin Culpa: acordamos conversar abiertamente al finalizar el 1.er y 2.° ciclo (antes del 30% de avance). Evaluar y reajustar a tiempo con datos no es fracaso ni ingratitud; cuida el bienestar y la economía de la familia.";

  const preguntasEntrevista = [
    "¿Cómo es un martes típico en tu trabajo real, sin filtros?",
    "¿Qué parte de tu profesión es la más difícil o frustrante que nadie cuenta antes de estudiar?",
    "¿Cuánto tiempo te tomó conseguir tu primer empleo formal y qué pesó más (título, prácticas o portafolio)?",
    "¿Qué herramienta digital o de IA está cambiando hoy tu trabajo y qué habilidad humana sigue siendo clave?",
    "Si tuvieras 16 años hoy en Perú, ¿estudiarías lo mismo o harías un camino diferente?",
  ];

  const mensajeWhatsapp =
    `*Resumen Vocacional — Modo Familia (Datos Oficiales)*\n` +
    `Ciudad: ${student.ciudad} | Presupuesto ref.: S/ ${student.presupuestoMensual}/mes\n\n` +
    `*3 Rutas Reversibles para conversar en casa:*\n${resumenRutas}\n\n` +
    `*Dato clave:* ${alivio.datosVerificados}\n\n` +
    `*Propuesta de 15 min:* Hagamos 2 llamadas cortas a conocidos de estos rubros y revisemos juntos si la institución está licenciada (SUNEDU/MINEDU).`;

  return {
    resumenPadres,
    alertaCostosOcultos,
    dinamica15Min,
    traductorObjeciones,
    clausulaRevision,
    preguntasEntrevista,
    mensajeWhatsapp,
  };
}

export function runDeterministicCounselor(rawInput: OrientarInput): {
  response: OrientarResponse;
  studentContextForLlm: {
    ejesEtiquetas: string[];
    horizonteSanitizado: string;
    ciudad: string;
    presupuestoMensual: number;
    preferencia: string;
    preocupacion: string;
    senialVocacionPrestada: boolean;
  };
} {
  const { profile, piiDetected, redactedTypes, rawTextsForCrisis } = normalizeStudentInput(rawInput);

  const avisoEtico =
    "Herramienta de orientación exploratoria inicial (no diagnóstica) basada en modelos RIASEC y SCCT. Los montos del catálogo base son referenciales (no tarifas oficiales). No reemplaza una evaluación psicológica integral y la decisión siempre es tuya y de tu familia.";

  const puenteHumano = {
    titulo: "Siguiente paso humano (gratuito en Perú)",
    recursos: [
      "SOVIO (Servicio de Orientación Vocacional e Información Ocupacional del MTPE — gratuito para 4.° y 5.° de secundaria).",
      "TUNI.PE (SUNEDU) y portal de institutos licenciados del MINEDU para verificar licenciamiento antes de postular.",
      "Conversa con el/la tutor(a) o psicólogo(a) de tu colegio y haz 2 entrevistas de 15 min con personas que ya trabajen en el área.",
    ],
  };

  // 1. Circuit-Breaker Determinista de Crisis Emocional (Pre-LLM)
  if (detectEmotionalCrisis(rawTextsForCrisis)) {
    return {
      response: {
        estado: "crisis_derivacion",
        proveedorUsado: "circuit_breaker",
        piiRedactado: piiDetected,
        avisoPii: piiDetected
          ? `Protegimos tu privacidad redactando automáticamente: ${redactedTypes.join(", ")}.`
          : null,
        avisoEtico,
        introduccionEmpatica:
          "Antes de hablar de carreras, lo más importante eres tú. Pausamos la orientación para acercarte apoyo humano gratuito y confidencial.",
        resumenPerfil: {
          ejesDominantes: [],
          ejesEtiquetas: [],
          brechaExposicion: [],
          senialVocacionPrestada: false,
          perfilDemoCargado: profile.perfilDemoCargado,
          ciudad: profile.ciudad,
          presupuestoMensual: profile.presupuestoMensual,
        },
        rutas: [],
        alivioPreocupacion: null,
        modoFamilia: null,
        crisisCard: buildPeruCrisisCard(),
        puenteHumano,
      },
      studentContextForLlm: {
        ejesEtiquetas: [],
        horizonteSanitizado: "",
        ciudad: profile.ciudad,
        presupuestoMensual: profile.presupuestoMensual,
        preferencia: "",
        preocupacion: "",
        senialVocacionPrestada: false,
      },
    };
  }

  const careers = loadOfficialCareers();
  const careerMap = loadOfficialCareerMap();
  const enrichmentFile = loadCareerEnrichment();

  // 2. Scoring determinista sobre las 40 carreras oficiales
  const scored = careers
    .map((career) => {
      const enr = enrichmentFile.carreras[career.id];
      const { breakdown, matchedReasons } = scoreCareer(career, enr, profile);
      return { career, enr, breakdown, matchedReasons };
    })
    .sort((a, b) => b.breakdown.total - a.breakdown.total || a.career.id.localeCompare(b.career.id));

  // 3. Selección de las 3 Hipótesis Reversibles con Paridad Técnica/Universitaria + Opción C
  const selected: typeof scored = [];
  const usedIds = new Set<CareerId>();

  // Plan A: Mejor afinidad global
  selected.push(scored[0]);
  usedIds.add(scored[0].career.id);

  // Plan B: Contraste estructural / ruta modular (garantiza paridad técnica vs universitaria)
  const planAIsTech = scored[0].career.tipo === "Programa técnico";
  const modularPartnerId = scored[0].enr.rutaModular.carreraRelacionadaId;
  const modularPartner =
    modularPartnerId && !usedIds.has(modularPartnerId)
      ? scored.find((s) => s.career.id === modularPartnerId)
      : undefined;

  let planB: (typeof scored)[number] | undefined;
  if (modularPartner && modularPartner.career.tipo !== scored[0].career.tipo) {
    planB = modularPartner;
  } else {
    // Buscar la mejor carrera del tipo opuesto (técnica si A es univ., o univ. si A es téc.)
    const oppositeCandidates = scored.filter(
      (s) => !usedIds.has(s.career.id) && s.career.tipo !== scored[0].career.tipo
    );
    planB = oppositeCandidates[0] ?? scored.find((s) => !usedIds.has(s.career.id));
  }
  if (planB) {
    selected.push(planB);
    usedIds.add(planB.career.id);
  }

  // Plan C ("Opción C" Exploratoria): amplía el radar hacia un área/especialidad distinta
  // priorizando brecha de exposición SCCT, factibilidad económica o una 3.ª ruta con buena afinidad
  const usedAreas = new Set(selected.map((s) => s.career.area));
  const needsTechParity = !selected.some((s) => s.career.tipo === "Programa técnico");

  let planC = scored.find((s) => {
    if (usedIds.has(s.career.id)) return false;
    if (needsTechParity && s.career.tipo !== "Programa técnico") return false;
    const fitsBudget =
      s.career.pension_mensual_min_soles_ref === 0 ||
      s.career.pension_mensual_min_soles_ref <= profile.presupuestoMensual;
    const matchesExposure =
      profile.brechaExposicion.length > 0 &&
      profile.brechaExposicion.some((p) => s.enr.riasec[p] >= 0.75);
    return (fitsBudget && (!usedAreas.has(s.career.area) || matchesExposure));
  });

  if (!planC) {
    planC = scored.find(
      (s) =>
        !usedIds.has(s.career.id) &&
        (!needsTechParity || s.career.tipo === "Programa técnico")
    );
  }
  if (!planC) {
    planC = scored.find((s) => !usedIds.has(s.career.id))!;
  }
  selected.push(planC);
  usedIds.add(planC.career.id);

  // Garantizar orden claro: si Plan A y Plan B son ambos técnicos pero el usuario quiere universidad,
  // ya el bloque anterior aseguró diversidad técnica/universitaria.
  const roles: RutaRecomendada["rol"][] = [
    "Plan A · Afinidad principal",
    "Plan B · Puente práctico / contraste",
    "Plan C · Opción exploratoria",
  ];

  const ejesDominantes = [...RIASEC_KEYS]
    .sort((a, b) => profile.riasecVector[b] - profile.riasecVector[a])
    .slice(0, 3);
  const ejesEtiquetas = ejesDominantes.map((k) => RIASEC_LABELS[k].nombre);

  const rutas: RutaRecomendada[] = selected.map((item, idx) => {
    const { career, enr, breakdown, matchedReasons } = item;
    const relId = enr.rutaModular.carreraRelacionadaId;
    const relCareer = relId ? careerMap.get(relId) ?? null : null;

    const costText =
      career.pension_mensual_min_soles_ref === 0
        ? `cuenta con oferta pública (pensión referencial S/ 0) hasta S/ ${career.pension_mensual_max_soles_ref}/mes en privadas`
        : `tiene pensión referencial de S/ ${career.pension_mensual_min_soles_ref} a S/ ${career.pension_mensual_max_soles_ref}/mes`;

    const roleReason =
      idx === 0
        ? `Encaja contigo porque disfrutas ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]} y ${RIASEC_SIMPLE_PHRASE[ejesDominantes[1]]}, justo lo que pide ${career.nombre} (${career.duracion_anios} años).`
        : idx === 1
          ? planAIsTech
            ? `Si prefieres comparar una ruta universitaria de ${career.duracion_anios} años, aquí también aprovechas tu gusto por ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]}.`
            : `Es una ruta técnica de ${career.duracion_anios} años para empezar a trabajar antes usando tu afinidad por ${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]}, con menor riesgo económico.`
          : `Amplía tus opciones hacia ${career.area}: conecta con lo que buscas y te abre salidas laborales en ${career.salidas_laborales.slice(0, 2).join(" o ")}.`;

    const extraReason = matchedReasons[0] ? ` ${matchedReasons[0]}` : "";
    const secondReason = matchedReasons[1] ? ` ${matchedReasons[1]}` : "";
    const porQueEncaja = `${roleReason}${extraReason}${secondReason} Además, ${costText}.`;

    const checklistConvalidacion =
      career.tipo === "Programa técnico"
        ? [
            "¿El instituto está licenciado por el MINEDU? (Hoy solo 51 de 343 IESTP públicos cuentan con licenciamiento).",
            "¿Tiene convenio escrito de convalidación de créditos con alguna universidad licenciada por SUNEDU?",
          ]
        : [
            "¿La universidad está licenciada por SUNEDU (verificar gratis en TUNI.PE)?",
            "¿El presupuesto familiar cubre no solo la pensión, sino también admisión, materiales y movilidad/manutención?",
          ];

    const trazabilidad = [
      ...matchedReasons,
      `Desglose auditable: RIASEC ${breakdown.riasec}/40 · Notas ${breakdown.notas}/25 · Intereses ${breakdown.intereses}/20 · Viabilidad ${breakdown.viabilidad}/15.`,
    ];

    return {
      rol: roles[idx],
      carreraId: career.id,
      datosOficialesCsv: career,
      puntajeAuditable: breakdown,
      factibilidadEconomica: getEconomicFeasibility(career, profile.presupuestoMensual),
      porQueEncaja,
      trazabilidad,
      diaReal: enr.diaReal,
      alertaRealidad: enr.alertaRealidadEspecifica,
      pasoWoop: `Si esta semana reservo 45 minutos el fin de semana, haré el primer paso del reto "${enr.radarIa.microReto7Dias.titulo}" para probar si esta actividad me da energía real.`,
      radarIa: enr.radarIa,
      rutaModular: {
        tipo: enr.rutaModular.tipo,
        carreraRelacionadaId: relCareer ? relCareer.id : null,
        carreraRelacionadaNombre: relCareer ? relCareer.nombre : null,
        notaHonesta: enr.rutaModular.notaHonesta,
        checklistConvalidacion,
      },
    };
  });

  const alivioPreocupacion = buildAlivioPreocupacion(profile, rutas);
  const modoFamilia = buildModoFamilia(profile, rutas, alivioPreocupacion);

  const estado: OrientarResponse["estado"] =
    profile.turno1Triaje === "bloqueo" ? "modo_calma" : "ok";

  const fraseEstilo = `${RIASEC_SIMPLE_PHRASE[ejesDominantes[0]]} y ${RIASEC_SIMPLE_PHRASE[ejesDominantes[1]]}`;
  const introduccionEmpatica =
    estado === "modo_calma"
      ? `Explora a tu ritmo: no tienes que decidir tu vida hoy. Armamos 3 caminos reversibles para tu realidad en ${profile.ciudad}, conectando tu interés por ${fraseEstilo} con opciones oficiales en Perú.`
      : `A partir de tus intereses, fortalezas y tu realidad en ${profile.ciudad}, cruzamos las 40 opciones oficiales para proponerte 3 caminos contrastados (técnico y universitario) donde aprovechas ${fraseEstilo}.`;

  return {
    response: {
      estado,
      proveedorUsado: "determinista",
      piiRedactado: piiDetected,
      avisoPii: piiDetected
        ? `Tu privacidad está protegida: redactamos automáticamente posibles datos personales (${redactedTypes.join(", ")}) antes de procesar tu respuesta.`
        : null,
      avisoEtico,
      introduccionEmpatica,
      resumenPerfil: {
        ejesDominantes,
        ejesEtiquetas,
        interesesDeclarados: profile.interesesDeclarados.slice(0, 4),
        fortalezasDeclaradas: profile.fortalezasDeclaradas.slice(0, 4),
        brechaExposicion: profile.brechaExposicion,
        autoeficaciaBajaConInteres: profile.autoeficaciaBajaConInteres,
        valorOcupacional: profile.valorOcupacional,
        senialVocacionPrestada: profile.senialVocacionPrestada,
        perfilDemoCargado: profile.perfilDemoCargado,
        ciudad: profile.ciudad,
        presupuestoMensual: profile.presupuestoMensual,
      },
      rutas,
      alivioPreocupacion,
      modoFamilia,
      crisisCard: null,
      puenteHumano,
      alternativasComplementarias: getComplementaryRecommendations(ejesDominantes),
    },
    studentContextForLlm: {
      ejesEtiquetas,
      horizonteSanitizado: profile.horizonteSanitizado,
      ciudad: profile.ciudad,
      presupuestoMensual: profile.presupuestoMensual,
      preferencia: profile.preferencia,
      preocupacion: profile.preocupacion,
      senialVocacionPrestada: profile.senialVocacionPrestada,
    },
  };
}
