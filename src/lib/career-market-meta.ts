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
 * 3 fuerzas sociales y laborales verificadas rumbo al Perú 2030.
 * Cada cifra corresponde a fuentes primarias verificadas (INEI, WEF 2025, MTPE/MINEDU/OCDE).
 */
export const SOCIAL_FORCES_2030: readonly SocialForce2030[] = [
  {
    id: "envejecimiento",
    etiquetaCorta: "Tendencia demográfica · Sube",
    cifra: ">14% → ~24%",
    titulo: "Perú envejece más rápido de lo que parece",
    resumenCorto:
      "Rumbo al 2050, casi 1 de cada 4 peruanos tendrá más de 60 años.",
    detalle:
      "Los adultos mayores (60+) superan el 14% hoy, hacia 2040 superarán a los menores de 15 años y rumbo al 2050 serán cerca de 1 de cada 4 peruanos (~24%).",
    impactoCarreras:
      "Sube la demanda en Enfermería, Medicina, Psicología, Nutrición y salud ocupacional.",
    fuente: "INEI · Boletín de Análisis Demográfico N.º 24",
  },
  {
    id: "ia_habilidades",
    etiquetaCorta: "Cambio laboral · Se transforma",
    cifra: "39% habilidades",
    titulo: "La IA no borra todo: cambia cómo trabajas",
    resumenCorto:
      "Se proyectan +78M empleos netos al 2030, pero 4 de cada 10 habilidades cambian.",
    detalle:
      "El Foro Económico Mundial proyecta 170M de empleos nuevos y 92M desplazados (+78M netos al 2030). Caen tareas administrativas rutinarias; suben datos, ciberseguridad, transición verde y cuidado humano.",
    impactoCarreras:
      "Ganan valor las carreras con trato humano, criterio propio o pericia técnica + uso de IA.",
    fuente: "WEF · Future of Jobs Report 2025",
  },
  {
    id: "pertinencia_tecnica",
    etiquetaCorta: "Empleabilidad · Clave dónde estudias",
    cifra: "65% demanda técnica",
    titulo: "Importa qué estudias y dónde, no solo el título",
    resumenCorto:
      "Hay alta demanda de técnicos especializados, pero solo 51 de 343 IESTP públicos están licenciados.",
    detalle:
      "En Perú hay alta demanda de perfiles técnicos especializados y sobreoferta en algunas carreras universitarias tradicionales, pero el retorno depende de elegir una institución licenciada.",
    impactoCarreras:
      "Técnicos y oficios son valorados y con demanda si te especializas en un instituto licenciado por MINEDU.",
    fuente: "MTPE Mi Carrera · PRONABEC · MINEDU · OCDE",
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
          "Sistemas y Cómputo lidera los rankings de demanda formal universitaria y técnica proyectada.",
        fuente: "MTPE Mi Carrera",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Big Data, IA, desarrollo de software y ciberseguridad figuran entre los roles de mayor crecimiento al 2030.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Digitalización de banca, Estado, salud y pymes crea brecha de talento técnico y profesional en LatAm.",
        fuente: "CEPAL · OIT",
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
          "Ingeniería Civil e Ingeniería Industrial aparecen entre las carreras universitarias más requeridas por empresas formales.",
        fuente: "MTPE Mi Carrera",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Ingeniería ambiental, energías renovables y sostenibilidad lideran el crecimiento ligado a la transición verde.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "Brecha de infraestructura regional, gestión de agua y eficiencia energética sostienen la demanda en Perú.",
        fuente: "INEI · CEPAL",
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
          "Aunque no lidera por volumen masivo en rankings empresariales, mantiene absorción constante en MINSA, EsSalud, clínicas y regiones.",
        fuente: "MTPE · MINSA",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Enfermería y profesionales del cuidado están entre los roles de mayor crecimiento absoluto hacia el 2030.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "El Perú pasa de >14% de adultos mayores hoy a ~24% en 2050, multiplicando la necesidad de cuidados crónicos y prevención.",
        fuente: "INEI · OPS",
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
          "Gestión, Administración, Contabilidad y Marketing encabezan el volumen de puestos formales universitarios y técnicos.",
        fuente: "MTPE Mi Carrera",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "Roles administrativos y de digitación rutinaria caen; crecen analítica de negocio, fintech y gestión comercial consultiva.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La formalización y digitalización de pymes en Perú demanda perfiles que dominen datos, finanzas reales y comercio electrónico.",
        fuente: "INEI · BID",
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
          "Mecánica, Metalúrgica, Electricidad y Automatización figuran entre las especialidades técnicas más buscadas por industria y minería.",
        fuente: "MTPE Mi Carrera · PRONABEC",
      },
      {
        eje: "Tendencia global 2030",
        resumen:
          "El mantenimiento físico, diagnóstico técnico, vehículos eléctricos y automatización industrial son resilientes frente a la IA.",
        fuente: "WEF Future of Jobs 2025",
      },
      {
        eje: "Fuerza social",
        resumen:
          "La sobreoferta universitaria en oficina contrasta con la escasez de técnicos calificados en planta, taller y campo.",
        fuente: "OCDE · BID",
      },
    ],
    alertaHonesta:
      "La remuneración formal depende del licenciamiento y equipamiento del instituto (solo 51 de 343 IESTP públicos están licenciados por MINEDU).",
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
