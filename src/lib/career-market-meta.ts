import type { CareerCsvRow } from "./schemas";

export interface DemandSignal {
  eje: "Demanda Perú" | "Tendencia global 2030" | "Fuerza social";
  resumen: string;
  fuente: string;
}

export interface SocialForce2030 {
  id: "envejecimiento" | "ia_habilidades" | "pertinencia_tecnica";
  etiquetaCorta: string;
  cifra: string;
  titulo: string;
  resumenCorto: string;
  detalle: string;
  impactoCarreras: string;
  fuente: string;
}

/**
 * 3 bloques verificados con separación explícita entre datos observados en Perú
 * (INEI, MTPE Mi Carrera / EDO 2025, MINEDU 2025-2026) y contexto global (WEF 2025).
 */
export const SOCIAL_FORCES_2030: readonly SocialForce2030[] = [
  {
    id: "envejecimiento",
    etiquetaCorta: "Contexto demográfico · Perú",
    cifra: "2040 · 24,1% al 2050",
    titulo: "Perú envejece más rápido de lo que parece",
    resumenCorto:
      "El INEI proyecta que en 2040 las personas de 60+ años superarán a menores de 15 y llegarán a 24,1% de la población en 2050.",
    detalle:
      "Es una proyección demográfica oficial del INEI y CEPLAN para la población total del Perú (umbral 60+ años). No prueba por sí sola creación automática de empleo formal.",
    impactoCarreras:
      "Es contexto demográfico de largo plazo en Perú; a nivel global, grandes empleadores sí proyectan crecimiento en salud y cuidado (WEF 2025).",
    fuente: "INEI (Lib1852) · CEPLAN Perú 2050",
  },
  {
    id: "ia_habilidades",
    etiquetaCorta: "Contexto global · No predicción Perú",
    cifra: "39% habilidades",
    titulo: "El trabajo cambia: cómo se combinan habilidades al 2030",
    resumenCorto:
      "A nivel mundial, grandes empleadores formales esperan que 39% de habilidades cambien entre 2025 y 2030 (+78M empleos netos globales).",
    detalle:
      "Encuesta global WEF 2025 a más de 1 000 grandes empresas (170M empleos creados y 92M desplazados; sin perfil específico de Perú). La transformación combina tecnología, demografía y economía, no solo IA.",
    impactoCarreras:
      "En la muestra global bajan tareas administrativas rutinarias y ganan fuerza datos, ciberseguridad, transición verde, criterio humano y aprendizaje continuo.",
    fuente: "WEF · Future of Jobs Report 2025 (contexto global)",
  },
  {
    id: "pertinencia_tecnica",
    etiquetaCorta: "Demanda formal y licenciamiento · Perú",
    cifra: "51 públicos licenciados",
    titulo: "Importa la carrera y elegir una institución licenciada",
    resumenCorto:
      "En 2025, empresas privadas formales (20+ trabajadores) proyectaron fuerte demanda técnica en Gestión, Mecánica, Marketing, Contabilidad y Sistemas; el MINEDU registra 51 institutos públicos licenciados (de 246 totales) frente a 343 IEST públicos.",
    detalle:
      "Los 343 IEST públicos ofrecieron 48 000 vacantes sin pensión mensual en 2025-I (sujeto a admisión y gastos propios), y al 1 de julio de 2026 había 246 institutos licenciados por MINEDU (51 públicos y 195 privados).",
    impactoCarreras:
      "Verificar el licenciamiento vigente (MINEDU / SUNEDU) y revisar la demanda formal en Mi Carrera protege tu tiempo y presupuesto familiar.",
    fuente: "MTPE Mi Carrera (EDO 2025) · MINEDU (2025–2026)",
  },
] as const;

export interface CareerMarketContext {
  demandaNivel: string;
  senialCorta2030: string;
  fuenteDemanda: string;
  senialesDemanda: DemandSignal[];
  alertaHonesta: string;
  nivelIndependencia: {
    nivel: "Alta" | "Media-Alta" | "Media";
    resumen: string;
  };
  proyeccionExterior: {
    nivel: "Alta (remoto/global)" | "Media-Alta (certificación)" | "Media (convalidación)";
    resumen: string;
  };
  competenciasClave: string[];
  proyectosTipicos: string[];
  oportunidadesEstudiando: string;
  trabajoDependiente: string;
  trabajoIndependiente: string;
}

const AREA_MARKET_MAP: Record<string, CareerMarketContext> = {
  Tecnología: {
    demandaNivel: "Alta demanda en perfiles digitales, datos y ciberseguridad",
    senialCorta2030: "Alta demanda digital",
    fuenteDemanda: "MTPE Mi Carrera · WEF Future of Jobs 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Sistemas y Cómputo lideró el Top universitario (5 226 puestos proyectados) y figuró en el Top 5 técnico (2 132) en empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empresas proyectan mayor demanda en habilidades de IA, datos, software y ciberseguridad al 2030.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La digitalización de banca, comercios y servicios impulsa perfiles técnicos y universitarios con portafolio comprobable.",
        fuente: "Contexto sectorial",
      },
    ],
    alertaHonesta:
      "El código repetitivo se automatiza rápido: la empleabilidad exige inglés técnico, arquitectura, seguridad y portafolio real.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy viable como freelance, consultor remoto o creando productos digitales propios.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "Alta demanda remota desde Perú para empresas de EE. UU., Europa y LatAm con inglés B2+.",
    },
    competenciasClave: [
      "Pensamiento lógico y resolución de problemas",
      "Aprendizaje continuo de herramientas y código",
      "Inglés técnico y trabajo en equipo ágil",
      "Criterio de seguridad y arquitectura",
    ],
    proyectosTipicos: [
      "App web o móvil funcional para resolver un problema local",
      "Automatización de datos, APIs o tableros de control",
    ],
    oportunidadesEstudiando:
      "Freelance en soporte/web desde 3.er ciclo, hackathons y prácticas pagadas remotas.",
    trabajoDependiente:
      "Banca, fintech, retail, telecomunicaciones, startups y áreas TI del Estado.",
    trabajoIndependiente:
      "Desarrollo a medida, consultoría de datos/ciberseguridad y productos SaaS propios.",
  },
  Ingeniería: {
    demandaNivel: "Demanda sólida en infraestructura, procesos y transición verde",
    senialCorta2030: "Demanda sólida · verde",
    fuenteDemanda: "MTPE Mi Carrera · WEF 2025 · PRONABEC",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Construcción e Ingeniería Civil (3 647) e Ingeniería Industrial y de Procesos (2 702) figuraron en el Top 4 universitario de empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empleadores proyectan crecimiento en habilidades de ingeniería ambiental, energías renovables y sostenibilidad.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Proyectos de infraestructura, agua y eficiencia energética sostienen la necesidad de especialistas con licenciamiento SUNEDU.",
        fuente: "CEPLAN · Contexto sectorial",
      },
    ],
    alertaHonesta:
      "Combina cálculo riguroso con trabajo en campo y normativa de seguridad; verifica licenciamiento SUNEDU y laboratorios activos.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Tras ganar experiencia en obra o planta, permite consultoría técnica, peritajes o contratista.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Oportunidades en minería, energía e infraestructura internacional con certificaciones BIM/PMP e inglés.",
    },
    competenciasClave: [
      "Matemática aplicada y física práctica",
      "Diseño técnico, planos y control de calidad",
      "Seguridad industrial y trabajo en campo",
      "Gestión de proyectos y presupuestos",
    ],
    proyectosTipicos: [
      "Diseño de planos/modelos BIM y simulación de procesos productivos",
      "Optimización de costos, energía o seguridad en planta u obra",
    ],
    oportunidadesEstudiando:
      "Asistente de obra/planta, prácticas preprofesionales desde 6.º ciclo y proyectos de laboratorio.",
    trabajoDependiente:
      "Constructoras, minería, agroindustria, manufactura, energía y municipalidades.",
    trabajoIndependiente:
      "Supervisión técnica, peritajes, consultoría de seguridad industrial y contratista.",
  },
  Salud: {
    demandaNivel: "Demanda estructural sostenida (crece con el envejecimiento)",
    senialCorta2030: "Demanda estructural",
    fuenteDemanda: "INEI Demografía · WEF 2025 · MINSA",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Mantiene absorción en el sistema público y privado (MINSA, EsSalud y clínicas); aún no existen proyecciones oficiales de empleo formal al 2030 equivalentes a las globales.",
        fuente: "Contexto sanitario Perú",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global (no específico de Perú): grandes empleadores esperan crecimiento en enfermería y cuidado al 2030, sobre todo en economías de altos ingresos.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Contexto demográfico nacional: el INEI proyecta que en 2040 los adultos de 60+ superarán a menores de 15 y llegarán a 24,1% de la población peruana en 2050.",
        fuente: "INEI (Lib1852) · CEPLAN",
      },
    ],
    alertaHonesta:
      "Alta exigencia vocacional, turnos rotativos y colegiatura/habilitación; Enfermería Técnica (3 años) exige instituto licenciado por MINEDU.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Permite atención domiciliaria, terapias, consultorio propio o teleorientación según especialidad.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Fuerte déficit global de enfermería y salud en Europa/Norteamérica; requiere homologar título e idioma.",
    },
    competenciasClave: [
      "Empatía clínica y escucha activa",
      "Precisión en protocolos y bioseguridad",
      "Resistencia emocional bajo presión",
      "Trabajo coordinado en equipos de salud",
    ],
    proyectosTipicos: [
      "Campañas preventivas de salud comunitaria y triaje en campo",
      "Protocolos de atención clínica, laboratorio o bienestar mental",
    ],
    oportunidadesEstudiando:
      "Voluntariado sanitario, internado clínico remunerado (último año) y apoyo en boticas/tópicos.",
    trabajoDependiente:
      "Hospitales MINSA/EsSalud, clínicas privadas, centros de salud rurales y laboratorios.",
    trabajoIndependiente:
      "Consultorio propio, atención domiciliaria, terapias especializadas y teleorientación.",
  },
  Negocios: {
    demandaNivel: "Alto volumen de puestos, pero con alta competencia entre egresados",
    senialCorta2030: "Alta oferta y demanda",
    fuenteDemanda: "MTPE Mi Carrera · WEF 2025 · OCDE",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Gestión y Administración (6 044 téc. / 3 822 univ.), Marketing (4 296 téc.) y Contabilidad (3 541 téc.) lideraron la demanda proyectada en empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global: grandes empleadores proyectan caídas en puestos administrativos rutinarios y mayor valor en analítica, gestión comercial y adaptación tecnológica.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Un título no garantiza trabajar en tu área: reportes del MTPE advierten alta inadecuación ocupacional entre jóvenes profesionales, por lo que conviene especializarse.",
        fuente: "MTPE · INEI",
      },
    ],
    alertaHonesta:
      "Al ser de las áreas con más egresados, diferenciarte requiere analítica (Excel/BI), inglés o especialización técnica licenciada.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Facilita lanzar emprendimiento propio, asesoría contable/tributaria o agencia comercial.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Comercio exterior, finanzas y marketing digital abren roles remotos o regionales con dominio de inglés y datos.",
    },
    competenciasClave: [
      "Análisis numérico, costos y orden financiero",
      "Negociación y comunicación persuasiva",
      "Manejo de Excel, CRM y analítica de datos",
      "Visión comercial y toma de decisiones",
    ],
    proyectosTipicos: [
      "Plan financiero, flujo de caja y costeo real para una pyme",
      "Estrategia de ventas digitales, exportación o logística aduanera",
    ],
    oportunidadesEstudiando:
      "Asistente contable/administrativo part-time, gestión de redes/ventas de negocios familiares.",
    trabajoDependiente:
      "Empresas comerciales, bancos, agencias de aduanas, estudios contables y consumo masivo.",
    trabajoIndependiente:
      "Estudio contable/tributario propio, agencia de marketing, comercio electrónico o asesoría pyme.",
  },
  "Sociales y comunicación": {
    demandaNivel: "Competitiva; exige especialización digital, docente o regulatoria",
    senialCorta2030: "Competitiva · especializar",
    fuenteDemanda: "MTPE Mi Carrera · MINEDU · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Educación mantiene demanda constante; Derecho y Comunicación tienen alta oferta de egresados y requieren nicho claro.",
        fuente: "MTPE Mi Carrera · MINEDU",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "La docencia presencial, mediación y verificación humana frente a desinformación/IA sostienen su valor.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Transformación educativa, regulación digital y gestión comunitaria demandan criterio ético y comunicación clara.",
        fuente: "OCDE · UNESCO",
      },
    ],
    alertaHonesta:
      "Área con alta saturación en puestos genéricos: revisa oferta pública S/ 0 y combínala con competencias digitales o idiomas.",
    nivelIndependencia: {
      nivel: "Media-Alta",
      resumen: "Estudio jurídico propio, consultoría de comunicación, producción de contenidos o docencia particular.",
    },
    proyeccionExterior: {
      nivel: "Media (convalidación)",
      resumen: "Derecho es altamente local (leyes peruanas); Comunicación y Educación permiten proyectos digitales o posgrados fuera.",
    },
    competenciasClave: [
      "Redacción clara, argumentación y síntesis",
      "Investigación y verificación de fuentes",
      "Mediación, liderazgo comunitario y pedagogía",
      "Comunicación estratégica y herramientas digitales",
    ],
    proyectosTipicos: [
      "Producción de campañas audiovisuales, reportajes o material educativo",
      "Defensa de casos, mediación comunitaria o análisis regulatorio",
    ],
    oportunidadesEstudiando:
      "Secigra (Derecho), tutorías escolares pagadas, creación de contenido o prácticas en medios/ONGs.",
    trabajoDependiente:
      "Colegios, universidades, estudios jurídicos, medios, agencias, ONGs y sector público.",
    trabajoIndependiente:
      "Estudio jurídico propio, productora audiovisual, consultoría de marca o docencia privada.",
  },
  "Arte y diseño": {
    demandaNivel: "Oportunidad real cuando une creatividad con producto digital o UX",
    senialCorta2030: "Fuerte en diseño digital",
    fuenteDemanda: "PRONABEC–MINEDU · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En empleo formal, Arte y Humanidades promedia ingresos comparables a Administración/Salud cuando se vincula a diseño digital o arquitectura.",
        fuente: "PRONABEC · MINEDU",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "La IA acelera bocetos y banners, pero sube el valor de dirección creativa, experiencia de usuario (UX/UI) e identidad visual.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El comercio digital, marcas locales y urbanismo sostenible abren trabajo remoto y por proyectos si hay portafolio sólido.",
        fuente: "OIT · BID",
      },
    ],
    alertaHonesta:
      "No basta saber usar herramientas: el portafolio de proyectos reales y el enfoque en negocio/usuario marcan la diferencia.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy fuerte para trabajar por proyectos, abrir estudio creativo o vender servicios digitales.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "UX/UI, diseño digital, branding y modelado 3D permiten cobrar a clientes del extranjero con buen portafolio.",
    },
    competenciasClave: [
      "Criterio estético y dirección creativa",
      "Empatía con el usuario y accesibilidad",
      "Dominio de herramientas visuales (Figma/CAD/3D)",
      "Presentación de portafolio y trato con clientes",
    ],
    proyectosTipicos: [
      "Portafolio UX/UI, identidad visual de marca o remodelación de espacios",
      "Prototipos interactivos en Figma, modelado 3D y dirección de arte",
    ],
    oportunidadesEstudiando:
      "Encargos freelance de diseño gráfico/web desde 2.º año y concursos de arquitectura/diseño.",
    trabajoDependiente:
      "Agencias creativas, equipos de producto digital, estudios de arquitectura y retail.",
    trabajoIndependiente:
      "Estudio de diseño propio, freelance internacional remoto y proyectos de interiorismo.",
  },
  Industria: {
    demandaNivel: "Técnicos valorados y con demanda si te especializas en instituto licenciado",
    senialCorta2030: "Alta demanda técnica",
    fuenteDemanda: "MTPE Mi Carrera · PRONABEC · MINEDU",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "En 2025, Mecánica y Metalúrgica (5 738), Electricidad y Energía (1 553) y Electrónica y Automatización (974) figuraron en el Top 10 técnico proyectado por empresas privadas formales (20+ trabajadores).",
        fuente: "MTPE Mi Carrera (EDO 2025)",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Contexto global: grandes empresas proyectan crecimiento en roles técnicos de campo, energía y mantenimiento frente a tareas administrativas rutinarias.",
        fuente: "WEF Future of Jobs 2025 (global)",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La tasa de actividad en educación superior no universitaria alcanzó 78,4% en Perú (II Trim. 2026), frente a 63,7% en secundaria.",
        fuente: "INEI (Empleo Nacional 2026)",
      },
    ],
    alertaHonesta:
      "Verifica siempre el licenciamiento y equipamiento del instituto: al 1 de julio de 2026, el MINEDU registraba 51 institutos públicos licenciados (de 246 totales) frente a 343 IEST públicos reportados en 2025.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Permite abrir taller técnico especializado, servicio de mantenimiento o contratista eléctrico/automotriz.",
    },
    proyeccionExterior: {
      nivel: "Media-Alta (certificación)",
      resumen: "Alta demanda de técnicos en electricidad, automatización y mecánica en Chile, Canadá, Australia y Europa con certificación.",
    },
    competenciasClave: [
      "Diagnóstico técnico y lectura de planos/circuitos",
      "Destreza manual con equipos y sensores",
      "Protocolos estrictos de seguridad industrial",
      "Mantenimiento preventivo y resolución en campo",
    ],
    proyectosTipicos: [
      "Mantenimiento preventivo de tableros eléctricos, motores o maquinaria",
      "Automatización básica con PLC, sensores industriales y diagnóstico de fallas",
    ],
    oportunidadesEstudiando:
      "Prácticas duales remuneradas en taller o planta desde el 3.er ciclo técnico.",
    trabajoDependiente:
      "Plantas industriales, minería, concesionarios automotrices, puertos y empresas eléctricas.",
    trabajoIndependiente:
      "Taller técnico especializado propio, contratista de instalaciones eléctricas y mantenimiento.",
  },
  Servicios: {
    demandaNivel: "Demanda ligada a turismo regional, gastronomía e idiomas",
    senialCorta2030: "Crecimiento en turismo",
    fuenteDemanda: "MINCETUR · MTPE · WEF 2025",
    senialesDemanda: [
      {
        eje: "Demanda Perú",
        resumen:
          "Gastronomía y Turismo/Hotelería ofrecen inserción rápida de 3 años y oportunidades en regiones turísticas (Cusco, Arequipa, Lima).",
        fuente: "MINCETUR · MTPE",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Reservas simples se automatizan, pero la hospitalidad humana, gestión de experiencias e idiomas siguen en demanda.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El turismo sostenible y el emprendimiento gastronómico permiten trabajar y emprender si dominas costeo y gestión.",
        fuente: "OIT · MINCETUR",
      },
    ],
    alertaHonesta:
      "Horarios exigentes en fines de semana y alta informalidad inicial: dominar inglés y gestión de costos eleva mucho tus ingresos.",
    nivelIndependencia: {
      nivel: "Alta",
      resumen: "Muy orientada a emprendimiento gastronómico, catering, agencia boutique o turismo local.",
    },
    proyeccionExterior: {
      nivel: "Alta (remoto/global)",
      resumen: "La gastronomía peruana y la hotelería internacional abren pasantías y empleo en cruceros, hoteles y restaurantes fuera.",
    },
    competenciasClave: [
      "Hospitalidad, trato cálido y servicio al cliente",
      "Manejo de idiomas (inglés indispensable)",
      "Control de costos, inventarios y tiempos",
      "Trabajo rápido y ordenado en equipo",
    ],
    proyectosTipicos: [
      "Diseño de rutas turísticas sostenibles o gestión operativa de eventos",
      "Estandarización de cartas, costos de cocina y experiencia de cliente",
    ],
    oportunidadesEstudiando:
      "Trabajo part-time en hoteles, restaurantes, agencias de viajes o guías locales en temporada.",
    trabajoDependiente:
      "Cadenas hoteleras, restaurantes, cruceros, aerolíneas y operadores turísticos.",
    trabajoIndependiente:
      "Emprendimiento gastronómico propio, agencia boutique de turismo o catering de eventos.",
  },
};

export function getCareerMarketContext(career: CareerCsvRow): CareerMarketContext {
  const base = AREA_MARKET_MAP[career.area] ?? AREA_MARKET_MAP["Negocios"];
  if (career.tipo === "Programa técnico") {
    return {
      ...base,
      oportunidadesEstudiando: `${base.oportunidadesEstudiando} (Inserción práctica en 3 años si eliges un instituto licenciado).`,
    };
  }
  return base;
}
