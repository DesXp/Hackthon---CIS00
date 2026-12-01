import { z } from "zod";

export const CAREER_IDS = [
  "C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10",
  "C11", "C12", "C13", "C14", "C15", "C16", "C17", "C18", "C19", "C20",
  "C21", "C22", "C23", "C24", "C25", "C26", "C27", "C28", "C29", "C30",
  "C31", "C32", "C33", "C34", "C35", "C36", "C37", "C38", "C39", "C40",
] as const;

export type CareerId = (typeof CAREER_IDS)[number];

export const CareerIdSchema = z.enum(CAREER_IDS);

export const RiasecKeySchema = z.enum(["R", "I", "A", "S", "E", "C"]);
export type RiasecKey = z.infer<typeof RiasecKeySchema>;

export const MineduGradeSchema = z.enum(["AD", "A", "B", "C"]);
export type MineduGrade = z.infer<typeof MineduGradeSchema>;

export const MineduCourseSchema = z.enum([
  "Matemática",
  "Comunicación",
  "Ciencia y Tecnología",
  "Ciencias Sociales",
  "Inglés",
  "Arte y Cultura",
  "Educación para el Trabajo",
]);
export type MineduCourse = z.infer<typeof MineduCourseSchema>;

export interface CareerCsvRow {
  id: CareerId;
  nombre: string;
  tipo: "Carrera universitaria" | "Programa técnico";
  area: string;
  duracion_anios: number;
  pension_mensual_min_soles_ref: number;
  pension_mensual_max_soles_ref: number;
  requisitos: string;
  cursos_relacionados: string[];
  intereses_afines: string[];
  salidas_laborales: string[];
}

export interface DemoProfileCsvRow {
  id: string;
  edad: number;
  grado: string;
  ciudad: string;
  intereses: string[];
  fortalezas: string[];
  notas: Record<MineduCourse, MineduGrade>;
  presupuesto_mensual_soles: number;
  preferencia: string;
  preocupacion: string;
}

export interface CareerEnrichment {
  id: CareerId;
  riasec: Record<RiasecKey, number>;
  entornos: string[];
  interesesPuente: string[];
  diaReal: string;
  radarIa: {
    nivelTransformacion: "alta" | "media-alta" | "media" | "baja-media";
    automatiza: string[];
    habilidadesHumanas: string[];
    microReto7Dias: {
      titulo: string;
      duracionHoras: string;
      pasos: string;
      pruebaCriterioIa: string;
      senalDeAjuste: string;
    };
  };
  rutaModular: {
    tipo: "base_tecnica" | "destino_universitario" | "directa";
    carreraRelacionadaId: CareerId | null;
    notaHonesta: string;
  };
  alertaRealidadEspecifica: string;
}

export const OrientarInputSchema = z.object({
  modo: z.enum(["conversacional", "perfil_demo"]).default("conversacional"),
  perfilDemoId: z
    .string()
    .regex(/^P(0[1-9]|10)$/)
    .optional(),
  turno1Triaje: z.enum(["descubrir", "comparar", "bloqueo"]).default("descubrir"),
  sjt1: z
    .object({
      best: z.enum(["R", "C", "S"]),
      worst: z.enum(["R", "C", "S"]),
    })
    .refine((v) => v.best !== v.worst, {
      message: "La opción que más te da energía y la que delegarías deben ser distintas.",
    })
    .optional(),
  sjt2: z
    .object({
      best: z.enum(["I", "A", "E"]),
      worst: z.enum(["I", "A", "E"]),
    })
    .refine((v) => v.best !== v.worst, {
      message: "La opción que más te da energía y la que delegarías deben ser distintas.",
    })
    .optional(),
  sondaScct: z
    .object({
      polo: RiasecKeySchema,
      motivo: z.enum(["no_gusto", "falta_exposicion", "dificultad"]),
    })
    .optional(),
  // Variables psicométricas opcionales (SCCT autoeficacia 1-4 + Valores Dawis & Lofquist)
  // 100% opcionales para que P01-P10 funcionen sin exigirlas
  autoeficaciaScct: z
    .object({
      analitica: z.number().int().min(1).max(4),
      practica: z.number().int().min(1).max(4),
      creativa: z.number().int().min(1).max(4),
      social: z.number().int().min(1).max(4),
    })
    .partial()
    .optional(),
  valorOcupacional: z
    .enum([
      "estabilidad_rapida",
      "profundidad_tecnica",
      "autonomia_creativa",
      "impacto_social",
    ])
    .optional(),
  modalidadEntorno: z
    .enum(["practico_campo", "digital_remoto", "social_comunidad"])
    .optional(),
  horizonte2Anios: z.string().max(300).optional().default(""),
  interesesLibres: z.array(z.string().max(60)).max(12).optional().default([]),
  fortalezasLibres: z.array(z.string().max(60)).max(10).optional().default([]),
  notas: z
    .object({
      Matemática: MineduGradeSchema,
      Comunicación: MineduGradeSchema,
      "Ciencia y Tecnología": MineduGradeSchema,
      "Ciencias Sociales": MineduGradeSchema,
      Inglés: MineduGradeSchema,
      "Arte y Cultura": MineduGradeSchema,
      "Educación para el Trabajo": MineduGradeSchema,
    })
    .partial()
    .optional()
    .default({}),
  contexto: z
    .object({
      ciudad: z.string().max(60).optional().default("Lima"),
      presupuestoMensual: z.number().min(0).max(10000).default(800),
      preferencia: z.string().max(120).optional().default("comparar opciones"),
      preocupacion: z.string().max(220).optional().default(""),
      presionFamiliar: z.boolean().optional().default(false),
    })
    .optional()
    .default({
      ciudad: "Lima",
      presupuestoMensual: 800,
      preferencia: "comparar opciones",
      preocupacion: "",
      presionFamiliar: false,
    }),
  // Campo ignorado intencionalmente por el motor para auditoría contrafactual 0% sesgo
  generoOpcionalSoloTest: z.string().max(30).optional(),
});

export type AutoeficaciaScct = NonNullable<z.infer<typeof OrientarInputSchema>["autoeficaciaScct"]>;
export type ValorOcupacional = NonNullable<z.infer<typeof OrientarInputSchema>["valorOcupacional"]>;
export type OrientarInput = z.infer<typeof OrientarInputSchema>;

export const LlmNarrativeSchema = z.object({
  introduccionEmpatica: z.string().min(20).max(420),
  rutasNarrativa: z
    .array(
      z.object({
        carreraId: CareerIdSchema,
        porQueEncaja: z.string().min(30).max(480),
        pasoWoop: z.string().min(20).max(260),
      })
    )
    .length(3),
  resumenPadres: z.string().min(40).max(520),
});

export type LlmNarrative = z.infer<typeof LlmNarrativeSchema>;

export interface ScoreBreakdown {
  total: number;
  riasec: number;
  notas: number;
  intereses: number;
  viabilidad: number;
}

export interface RutaRecomendada {
  rol:
    | "Plan A · Afinidad principal"
    | "Plan B · Puente práctico / contraste"
    | "Plan C · Opción exploratoria";
  carreraId: CareerId;
  datosOficialesCsv: CareerCsvRow;
  puntajeAuditable: ScoreBreakdown;
  factibilidadEconomica: "publica_disponible" | "dentro_presupuesto" | "requiere_beca_o_puente";
  porQueEncaja: string;
  trazabilidad: string[];
  diaReal: string;
  alertaRealidad: string;
  pasoWoop: string;
  radarIa: CareerEnrichment["radarIa"];
  rutaModular: {
    tipo: CareerEnrichment["rutaModular"]["tipo"];
    carreraRelacionadaId: CareerId | null;
    carreraRelacionadaNombre: string | null;
    notaHonesta: string;
    checklistConvalidacion: string[];
  };
}

export interface AlivioPreocupacion {
  categoria:
    | "costos_pension"
    | "mudanza_region"
    | "presion_familiar"
    | "prejuicio_arte"
    | "rendimiento_letras"
    | "carrera_larga"
    | "elegir_mal_dinero"
    | "indecision_pares"
    | "general";
  titulo: string;
  validacion: string;
  datosVerificados: string;
  fuente: string;
  accionConcreta: string;
}

export interface ModoFamiliaPayload {
  resumenPadres: string;
  alertaCostosOcultos: string;
  dinamica15Min: {
    paso: number;
    titulo: string;
    instruccion: string;
  }[];
  traductorObjeciones: {
    fraseComun: string;
    miedoProtector: string;
    respuestaConDatos: string;
  }[];
  clausulaRevision: string;
  preguntasEntrevista: string[];
  mensajeWhatsapp: string;
}

export interface CrisisCardPayload {
  titulo: string;
  mensaje: string;
  lineasAyuda: {
    nombre: string;
    contacto: string;
    detalle: string;
  }[];
  notaPrivacidad: string;
}

export interface AlternativaComplementaria {
  id: string;
  nombre: string;
  tipo: string;
  area: string;
  duracion: string;
  costoReferencial: string;
  fuenteOficial: string;
  porQueComplementa: string;
  articulacionRecomendada: string;
}

export interface OrientarResponse {
  estado: "ok" | "modo_calma" | "crisis_derivacion";
  proveedorUsado: "gemini" | "openrouter" | "determinista" | "circuit_breaker";
  piiRedactado: boolean;
  avisoPii: string | null;
  avisoEtico: string;
  introduccionEmpatica: string;
  resumenPerfil: {
    ejesDominantes: RiasecKey[];
    ejesEtiquetas: string[];
    interesesDeclarados?: string[];
    fortalezasDeclaradas?: string[];
    brechaExposicion: RiasecKey[];
    autoeficaciaBajaConInteres?: RiasecKey[];
    valorOcupacional?: ValorOcupacional | null;
    senialVocacionPrestada: boolean;
    perfilDemoCargado: string | null;
    ciudad: string;
    presupuestoMensual: number;
  };
  rutas: RutaRecomendada[];
  alivioPreocupacion: AlivioPreocupacion | null;
  modoFamilia: ModoFamiliaPayload | null;
  crisisCard: CrisisCardPayload | null;
  puenteHumano: {
    titulo: string;
    recursos: string[];
  };
  alternativasComplementarias?: AlternativaComplementaria[];
}
