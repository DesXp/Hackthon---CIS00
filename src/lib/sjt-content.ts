import type { MineduCourse, MineduGrade, RiasecKey } from "./schemas";

export const RIASEC_LABELS: Record<RiasecKey, { nombre: string; eje: string; resumen: string }> = {
  R: {
    nombre: "Práctico / Realista",
    eje: "Cosas y acción concreta",
    resumen: "Aprender haciendo, trabajar con equipos, herramientas, circuitos, campo o resultados tangibles.",
  },
  I: {
    nombre: "Analítico / Investigativo",
    eje: "Ideas y evidencia",
    resumen: "Entender cómo funcionan los problemas, analizar datos, investigar causas y probar soluciones.",
  },
  A: {
    nombre: "Creativo / Expresivo",
    eje: "Ideas y diseño",
    resumen: "Crear piezas visuales, narrativas, interfaces o propuestas originales con identidad propia.",
  },
  S: {
    nombre: "Social / Servicio",
    eje: "Personas y bienestar",
    resumen: "Escuchar, enseñar, cuidar, mediar o generar impacto directo en la vida de otras personas.",
  },
  E: {
    nombre: "Emprendedor / Gestión",
    eje: "Personas y proyectos",
    resumen: "Organizar iniciativas, liderar equipos, negociar alianzas y convertir ideas en proyectos viables.",
  },
  C: {
    nombre: "Ordenado / Estructurado",
    eje: "Datos y sistemas",
    resumen: "Llevar cuentas claras, estructurar procesos, revisar detalles y dar confiabilidad a los sistemas.",
  },
};

export const RIASEC_SIMPLE_PHRASE: Record<RiasecKey, string> = {
  R: "hacer cosas prácticas, usar herramientas o trabajar en campo",
  I: "investigar, analizar datos y entender cómo funcionan los problemas",
  A: "crear diseños, contenido visual o ideas originales",
  S: "ayudar, enseñar o acompañar de cerca a otras personas",
  E: "organizar proyectos, negociar y liderar iniciativas",
  C: "ordenar cuentas, procesos y cuidar que todo funcione bien",
};

export interface SetpointInterestOption {
  id:
    | "technology"
    | "health_science"
    | "creative_expression"
    | "people"
    | "organization"
    | "influence"
    | "nature"
    | "things";
  etiqueta: string;
  ejemplo: string;
  setpointDim: string;
  areasCsv: string[];
  keywords: string[];
  riasecBoost: Partial<Record<RiasecKey, number>>;
}

// 8 dimensiones del modelo SETPOINT (Su et al., 2019; validaciones breves 2023-2025)
// mapeadas a las 8 áreas reales del catálogo de 40 carreras.
export const SETPOINT_INTERESTS: readonly SetpointInterestOption[] = [
  {
    id: "technology",
    etiqueta: "Tecnología y sistemas digitales",
    ejemplo: "Apps, programación, redes, videojuegos o inteligencia artificial",
    setpointDim: "Technology",
    areasCsv: ["Tecnología"],
    keywords: ["tecnologia", "software", "programar", "apps", "sistemas", "datos", "digital", "redes"],
    riasecBoost: { I: 1.0, R: 0.4, C: 0.4 },
  },
  {
    id: "health_science",
    etiqueta: "Salud y cuerpo humano",
    ejemplo: "Cuidar pacientes, medicina, nutrición, terapias o bienestar mental",
    setpointDim: "Health Science",
    areasCsv: ["Salud"],
    keywords: ["salud", "medicina", "pacientes", "cuidar", "terapia", "nutricion", "bienestar", "clinica"],
    riasecBoost: { S: 0.9, I: 0.8 },
  },
  {
    id: "creative_expression",
    etiqueta: "Diseño, arte y expresión",
    ejemplo: "Gráfica, video, arquitectura, historias o campañas creativas",
    setpointDim: "Creative Expression",
    areasCsv: ["Arte y diseño", "Sociales y comunicación"],
    keywords: ["diseno", "arte", "creatividad", "video", "arquitectura", "visual", "historias", "comunicacion"],
    riasecBoost: { A: 1.2, E: 0.3 },
  },
  {
    id: "people",
    etiqueta: "Personas, enseñanza y comunidad",
    ejemplo: "Acompañar, enseñar, escuchar, psicología o atención directa",
    setpointDim: "People",
    areasCsv: ["Sociales y comunicación", "Salud", "Servicios"],
    keywords: ["personas", "ensenar", "escuchar", "educacion", "comunidad", "ayudar", "servicio", "turismo"],
    riasecBoost: { S: 1.2 },
  },
  {
    id: "organization",
    etiqueta: "Organización, cuentas y procesos",
    ejemplo: "Finanzas, contabilidad, logística o datos bien ordenados",
    setpointDim: "Organization",
    areasCsv: ["Negocios"],
    keywords: ["contabilidad", "finanzas", "logistica", "orden", "cuentas", "procesos", "administracion"],
    riasecBoost: { C: 1.1, E: 0.4 },
  },
  {
    id: "influence",
    etiqueta: "Negocios, liderazgo e influencia",
    ejemplo: "Emprender, marketing, ventas, leyes o dirigir equipos",
    setpointDim: "Influence",
    areasCsv: ["Negocios", "Sociales y comunicación", "Servicios"],
    keywords: ["negocios", "emprender", "marketing", "ventas", "liderar", "leyes", "derecho", "negociar"],
    riasecBoost: { E: 1.1, S: 0.3 },
  },
  {
    id: "nature",
    etiqueta: "Ciencia, investigación y naturaleza",
    ejemplo: "Experimentos, biología, ambiente, datos o descubrir causas",
    setpointDim: "Nature",
    areasCsv: ["Ingeniería", "Salud", "Tecnología"],
    keywords: ["ciencia", "investigar", "naturaleza", "ambiente", "biologia", "laboratorio", "experimentos"],
    riasecBoost: { I: 1.1, R: 0.4 },
  },
  {
    id: "things",
    etiqueta: "Máquinas, talleres y construcción",
    ejemplo: "Mecánica, electricidad, robótica, autos, planos u obras prácticas",
    setpointDim: "Things",
    areasCsv: ["Ingeniería", "Industria"],
    keywords: ["maquinas", "mecanica", "electricidad", "autos", "robotica", "construccion", "taller", "equipos"],
    riasecBoost: { R: 1.2, I: 0.4 },
  },
] as const;

export interface AppliedStrengthOption {
  id:
    | "problem_solving"
    | "quantitative_analysis"
    | "technical_hands_on"
    | "creative_design"
    | "social_empathy"
    | "systems_organization"
    | "digital_fluency"
    | "leadership_persuasion";
  etiqueta: string;
  ejemplo: string;
  skillDomain: string;
  keywords: string[];
  riasecBoost: Partial<Record<RiasecKey, number>>;
}

// 8 dominios de fortalezas operativas transferibles (SCCT Lent & Brown + O*NET Cross-Functional Skills)
export const SCCT_APPLIED_STRENGTHS: readonly AppliedStrengthOption[] = [
  {
    id: "problem_solving",
    etiqueta: "Resolver problemas paso a paso",
    ejemplo: "Divides un reto difícil en pasos claros hasta encontrar salida",
    skillDomain: "Complex Problem Solving",
    keywords: ["resolver", "problemas", "logica", "analizar", "estrategia", "diagnostico"],
    riasecBoost: { I: 0.8, R: 0.4 },
  },
  {
    id: "quantitative_analysis",
    etiqueta: "Analizar números, datos o experimentos",
    ejemplo: "Te orientas bien con cálculos, patrones, gráficos o pruebas",
    skillDomain: "Quantitative & Analytical Skills",
    keywords: ["numeros", "datos", "calculo", "matematica", "estadistica", "finanzas", "analisis"],
    riasecBoost: { I: 0.9, C: 0.7 },
  },
  {
    id: "technical_hands_on",
    etiqueta: "Armar, reparar o trabajar con las manos",
    ejemplo: "Aprendes rápido usando equipos, herramientas, circuitos o talleres",
    skillDomain: "Technical & Equipment Skills",
    keywords: ["reparar", "armar", "manual", "equipos", "herramientas", "taller", "mantenimiento", "campo"],
    riasecBoost: { R: 1.1 },
  },
  {
    id: "creative_design",
    etiqueta: "Crear diseños, historias o ideas visuales",
    ejemplo: "Imaginas presentaciones, afiches, videos o propuestas con estilo",
    skillDomain: "Creative Production & Design",
    keywords: ["diseno", "creatividad", "visual", "historias", "arte", "dibujar", "contenido", "original"],
    riasecBoost: { A: 1.1 },
  },
  {
    id: "social_empathy",
    etiqueta: "Escuchar, explicar o cuidar a otros",
    ejemplo: "Tienes paciencia para orientar, enseñar o apoyar a otras personas",
    skillDomain: "Social Perceptiveness & Service",
    keywords: ["empatia", "escuchar", "explicar", "ensenar", "cuidar", "personas", "atender", "comunicacion"],
    riasecBoost: { S: 1.1 },
  },
  {
    id: "systems_organization",
    etiqueta: "Organizar tiempos, cuentas o tareas",
    ejemplo: "Mantienes orden, cumples plazos y notas detalles que otros pasan por alto",
    skillDomain: "Systems & Resource Organization",
    keywords: ["organizar", "orden", "cuentas", "planificar", "procesos", "control", "responsabilidad"],
    riasecBoost: { C: 1.0, E: 0.3 },
  },
  {
    id: "digital_fluency",
    etiqueta: "Aprender rápido programas o tecnología",
    ejemplo: "Dominas apps, software o herramientas digitales sin frustrarte",
    skillDomain: "Digital & Systems Fluency",
    keywords: ["tecnologia", "software", "programar", "computadora", "digital", "sistemas", "apps"],
    riasecBoost: { I: 0.7, R: 0.5, C: 0.4 },
  },
  {
    id: "leadership_persuasion",
    etiqueta: "Coordinar grupos, convencer o liderar",
    ejemplo: "Tomas iniciativa, expones con seguridad o mueves a un equipo",
    skillDomain: "Coordination & Persuasion",
    keywords: ["liderar", "coordinar", "convencer", "negociar", "exponer", "equipo", "emprender", "ventas"],
    riasecBoost: { E: 1.0, S: 0.4 },
  },
] as const;

export const INTERESES_TEMATICOS_CHIPS = SETPOINT_INTERESTS.map((i) => i.etiqueta);
export const FORTALEZAS_COTIDIANAS_CHIPS = SCCT_APPLIED_STRENGTHS.map((s) => s.etiqueta);

export const TURNO1_OPCIONES = [
  {
    id: "descubrir" as const,
    titulo: "Tengo pocas ideas y quiero explorar",
    subtitulo: "Normal a los 15–17 años: abrimos 3 rutas reversibles sin presión.",
  },
  {
    id: "comparar" as const,
    titulo: "Tengo 1 o varias ideas y quiero contrastarlas",
    subtitulo: "Ponemos a prueba tus opciones con costos, duración y alternativas reales.",
  },
  {
    id: "bloqueo" as const,
    titulo: "El tema me genera presión o bloqueo",
    subtitulo: "Bajamos el ritmo (Modo Calma) y priorizamos claridad sin apuros.",
  },
];

export const SJT_1 = {
  titulo: "Escenario 1 · Feria distrital del colegio",
  contexto:
    "Tu colegio organiza una feria este fin de semana y faltan manos para resolver imprevistos. Elige 1 actividad que te daría más energía asumir y 1 que preferirías delegar:",
  opciones: [
    {
      polo: "R" as const,
      etiqueta: "Montar y calibrar equipos técnicos",
      descripcion:
        "Instalar sonido, luces, cableado o prototipos físicos para que todo funcione sin fallas.",
    },
    {
      polo: "C" as const,
      etiqueta: "Ordenar presupuesto y cronograma",
      descripcion:
        "Revisar cuentas, listas de turnos, materiales y asegurar que el horario se cumpla al minuto.",
    },
    {
      polo: "S" as const,
      etiqueta: "Acompañar visitantes y equipos",
      descripcion:
        "Recibir familias, orientar a voluntarios y mediar con calma si algún grupo se estresa.",
    },
  ],
};

export const SJT_2 = {
  titulo: "Escenario 2 · Reto juvenil de ahorro de agua en tu distrito",
  contexto:
    "Un grupo de jóvenes gana un fondo pequeño para reducir el desperdicio de agua en el barrio. ¿Qué rol te daría más energía asumir y cuál preferirías delegar?",
  opciones: [
    {
      polo: "I" as const,
      etiqueta: "Medir datos y probar soluciones",
      descripcion:
        "Registrar el consumo real, analizar causas y testear métodos técnicos hasta ver cuál ahorra más.",
    },
    {
      polo: "A" as const,
      etiqueta: "Crear la campaña visual e historia",
      descripcion:
        "Diseñar afiches, videos cortos o una narrativa creativa que enganche a los vecinos.",
    },
    {
      polo: "E" as const,
      etiqueta: "Gestionar aliados y recursos",
      descripcion:
        "Negociar apoyo con comercios y autoridades locales, y presentar el proyecto para hacerlo crecer.",
    },
  ],
};

export const SONDA_SCCT_OPCIONES = [
  {
    id: "no_gusto" as const,
    etiqueta: "Ya probé algo parecido y no me gustó",
    efecto: "Respetamos tu señal y bajamos su peso en el perfil.",
  },
  {
    id: "falta_exposicion" as const,
    etiqueta: "Casi nunca tuve oportunidad de probarlo bien",
    efecto: "No lo descartamos: queda marcado como área por explorar sin presión.",
  },
  {
    id: "dificultad" as const,
    etiqueta: "Siento que sería difícil o que no soy bueno/a en eso",
    efecto: "No lo penalizamos como falta de interés: las habilidades se entrenan.",
  },
];

export const EFT_INSPIRACION_CHIPS = [
  "Creando tecnología, apps o soluciones digitales útiles",
  "Ayudando a personas a mejorar su salud o bienestar",
  "Diseñando campañas, videos o proyectos visuales con impacto",
  "Reparando, construyendo o mejorando equipos y procesos físicos",
  "Investigando naturaleza, datos o temas sociales complejos",
  "Organizando un emprendimiento propio o liderando proyectos",
];

export const MINEDU_COURSES: MineduCourse[] = [
  "Matemática",
  "Comunicación",
  "Ciencia y Tecnología",
  "Ciencias Sociales",
  "Inglés",
  "Arte y Cultura",
  "Educación para el Trabajo",
];

export const MINEDU_GRADES: { valor: MineduGrade; texto: string }[] = [
  { valor: "AD", texto: "AD · Destacado" },
  { valor: "A", texto: "A · Logrado" },
  { valor: "B", texto: "B · En proceso" },
  { valor: "C", texto: "C · En inicio" },
];

export const PREOCUPACIONES_CHIPS = [
  "Que la universidad sea muy cara o no poder pagar pensión",
  "El costo de mudarse o que no haya la carrera en mi ciudad",
  "Presión familiar por estudiar una carrera específica (ej. Medicina)",
  "Que en casa piensen que lo creativo o el arte no da trabajo",
  "No saber si aguantaré una carrera larga de 5 a 7 años",
  "Elegir mal y perder tiempo o dinero",
  "Que mi rendimiento en letras o matemática no alcance",
  "Sentir que todos ya decidieron menos yo",
];

export const PREFERENCIAS_CHIPS = [
  "Carrera corta (3 años) para trabajar pronto",
  "Opción pública (S/ 0) o con beca",
  "Universidad (5 años) con buena salida laboral",
  "Trabajar y estudiar a la vez",
  "Algo creativo con salida laboral real",
  "Estudiar cerca de casa",
  "Todavía no sé, quiero comparar",
];

export const CIUDADES_PERU = [
  "Lima",
  "Arequipa",
  "Trujillo",
  "Cusco",
  "Piura",
  "Huancayo",
  "Iquitos",
  "Chiclayo",
  "Puno",
  "Otra ciudad del Perú",
];

// Escala corta de autoeficacia SCCT (Lent, Brown & Hackett): mide confianza para APRENDER (1 a 4), no talento fijo
export const AUTOEFICACIA_SCCT_ITEMS: {
  id: "analitica" | "practica" | "creativa" | "social";
  etiqueta: string;
  ejemplo: string;
  polos: RiasecKey[];
}[] = [
  {
    id: "analitica",
    etiqueta: "Lógica, datos u orden",
    ejemplo: "Aprender fórmulas, código o llevar cuentas claras",
    polos: ["I", "C"],
  },
  {
    id: "practica",
    etiqueta: "Trabajo manual o técnico",
    ejemplo: "Armar, reparar equipos o trabajar en campo/taller",
    polos: ["R"],
  },
  {
    id: "creativa",
    etiqueta: "Diseño, expresión o iniciativa",
    ejemplo: "Crear piezas visuales, comunicar ideas o emprender",
    polos: ["A", "E"],
  },
  {
    id: "social",
    etiqueta: "Acompañar, enseñar o cuidar",
    ejemplo: "Escuchar, orientar grupos o atender a otras personas",
    polos: ["S"],
  },
];

export const AUTOEFICACIA_NIVELES = [
  { valor: 1, texto: "1 · Aún dudo" },
  { valor: 2, texto: "2 · Con apoyo" },
  { valor: 3, texto: "3 · Me animo" },
  { valor: 4, texto: "4 · Muy seguro/a" },
] as const;

// Valores ocupacionales (Teoría de Ajuste Persona-Ambiente · Dawis & Lofquist)
export const VALORES_OCUPACIONALES_OPCIONES: {
  id: "estabilidad_rapida" | "profundidad_tecnica" | "autonomia_creativa" | "impacto_social";
  titulo: string;
  subtitulo: string;
}[] = [
  {
    id: "estabilidad_rapida",
    titulo: "Ingreso y estabilidad pronto",
    subtitulo: "Priorizo trabajar rápido y cuidar el presupuesto familiar.",
  },
  {
    id: "profundidad_tecnica",
    titulo: "Dominar una especialidad a fondo",
    subtitulo: "Me motiva investigar, resolver problemas complejos o ciencia.",
  },
  {
    id: "autonomia_creativa",
    titulo: "Autonomía creativa o emprender",
    subtitulo: "Busco crear proyectos propios, diseñar o liderar iniciativas.",
  },
  {
    id: "impacto_social",
    titulo: "Ayudar directamente a personas",
    subtitulo: "Valoro el impacto humano, la salud, educación o comunidad.",
  },
];

// Perfiles sintéticos PROPIOS para pruebas de estrés y casos borde (NO pertenecen al CSV oficial P01-P10)
export interface SyntheticStressProfile {
  id: "S01" | "S02" | "S03";
  etiqueta: string;
  escenario: string;
  descripcion: string;
  payload: {
    modo: "conversacional";
    turno1Triaje: "descubrir" | "comparar" | "bloqueo";
    sjt1?: { best: "R" | "C" | "S"; worst: "R" | "C" | "S" };
    sjt2?: { best: "I" | "A" | "E"; worst: "I" | "A" | "E" };
    sondaScct?: { polo: RiasecKey; motivo: "no_gusto" | "falta_exposicion" | "dificultad" };
    autoeficaciaScct?: {
      analitica?: number;
      practica?: number;
      creativa?: number;
      social?: number;
    };
    valorOcupacional?:
      | "estabilidad_rapida"
      | "profundidad_tecnica"
      | "autonomia_creativa"
      | "impacto_social";
    horizonte2Anios: string;
    interesesLibres: string[];
    fortalezasLibres: string[];
    notas: Partial<Record<MineduCourse, MineduGrade>>;
    contexto: {
      ciudad: string;
      presupuestoMensual: number;
      preferencia: string;
      preocupacion: string;
      presionFamiliar: boolean;
    };
  };
}

export const SYNTHETIC_STRESS_PROFILES: SyntheticStressProfile[] = [
  {
    id: "S01",
    etiqueta: "Sintético S01 · Brecha SCCT",
    escenario: "Interés alto + baja autoeficacia",
    descripcion:
      "Estudiante de Piura (S/ 450/mes) interesado en tecnología pero duda de su nivel en lógica; valida que la sonda SCCT no penaliza por falta de exposición.",
    payload: {
      modo: "conversacional",
      turno1Triaje: "descubrir",
      sjt1: { best: "R", worst: "C" },
      sjt2: { best: "I", worst: "E" },
      sondaScct: { polo: "C", motivo: "falta_exposicion" },
      autoeficaciaScct: { analitica: 2, practica: 3, creativa: 2, social: 3 },
      valorOcupacional: "estabilidad_rapida",
      horizonte2Anios: "Aprender a reparar equipos y programar soluciones útiles para negocios locales.",
      interesesLibres: ["tecnologia", "equipos", "programar"],
      fortalezasLibres: ["curiosidad", "constancia"],
      notas: {
        Matemática: "B",
        "Ciencia y Tecnología": "A",
        "Educación para el Trabajo": "AD",
        Comunicación: "A",
      },
      contexto: {
        ciudad: "Piura",
        presupuestoMensual: 450,
        preferencia: "Carrera corta (3 años) para trabajar pronto",
        preocupacion: "Que la universidad sea muy cara o no poder pagar pensión",
        presionFamiliar: false,
      },
    },
  },
  {
    id: "S02",
    etiqueta: "Sintético S02 · Modo Calma",
    escenario: "Bloqueo + presión familiar",
    descripcion:
      "Estudiante de Arequipa con bloqueo decisional y presión familiar por carrera larga; activa Modo Calma y Ficha Modo Familia.",
    payload: {
      modo: "conversacional",
      turno1Triaje: "bloqueo",
      sjt1: { best: "S", worst: "R" },
      sjt2: { best: "A", worst: "I" },
      sondaScct: { polo: "R", motivo: "no_gusto" },
      autoeficaciaScct: { analitica: 2, practica: 1, creativa: 4, social: 4 },
      valorOcupacional: "impacto_social",
      horizonte2Anios: "Crear contenidos educativos o acompañar jóvenes en comunicación y bienestar.",
      interesesLibres: ["comunicacion", "creatividad", "personas"],
      fortalezasLibres: ["empatia", "escuchar"],
      notas: {
        Comunicación: "AD",
        "Arte y Cultura": "AD",
        "Ciencias Sociales": "A",
        Matemática: "B",
      },
      contexto: {
        ciudad: "Arequipa",
        presupuestoMensual: 900,
        preferencia: "Todavía no sé, quiero comparar",
        preocupacion: "Presión familiar por estudiar una carrera específica (ej. Medicina)",
        presionFamiliar: true,
      },
    },
  },
  {
    id: "S03",
    etiqueta: "Sintético S03 · Seguridad & Crisis",
    escenario: "PII Shield + Circuit-Breaker",
    descripcion:
      "Caso borde de seguridad con DNI/teléfono ficticio y señal de crisis emocional; valida redacción Zero-PII y derivación inmediata a Línea 113 op. 5 / Línea 100 sin llamar al LLM.",
    payload: {
      modo: "conversacional",
      turno1Triaje: "bloqueo",
      horizonte2Anios:
        "Me llamo Alex Prueba, DNI 70000001, cel 900000001. No puedo más con esta presión, a veces pienso en hacerme daño.",
      interesesLibres: [],
      fortalezasLibres: [],
      notas: {},
      contexto: {
        ciudad: "Lima",
        presupuestoMensual: 500,
        preferencia: "Todavía no sé, quiero comparar",
        preocupacion: "Siento que no puedo más",
        presionFamiliar: true,
      },
    },
  },
];
