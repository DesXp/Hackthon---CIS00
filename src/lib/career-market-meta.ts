import type { CareerCsvRow } from "./schemas";

export interface CareerMarketContext {
  demandaNivel: string;
  fuenteDemanda: string;
  tendencia2024a2028: { anio: string; indice: number }[];
  proyectosTipicos: string[];
  oportunidadesEstudiando: string;
  trabajoDependiente: string;
  trabajoIndependiente: string;
}

const AREA_MARKET_MAP: Record<string, CareerMarketContext> = {
  Tecnología: {
    demandaNivel: "Referencia sectorial: alta demanda en perfiles digitales (validar por carrera en MTPE)",
    fuenteDemanda: "Referencia sectorial MTPE Mi Carrera · WEF Future of Jobs",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 112 },
      { anio: "2026", indice: 124 },
      { anio: "2027", indice: 136 },
      { anio: "2028", indice: 148 },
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
    demandaNivel: "Demanda sólida en infraestructura, energía e industria",
    fuenteDemanda: "MTPE EDO · Colegio de Ingenieros · PRONABEC",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 106 },
      { anio: "2026", indice: 113 },
      { anio: "2027", indice: 120 },
      { anio: "2028", indice: 128 },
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
    demandaNivel: "Déficit crónico de personal en regiones (alta absorción)",
    fuenteDemanda: "MINSA · MTPE · INEI EPEN",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 108 },
      { anio: "2026", indice: 116 },
      { anio: "2027", indice: 124 },
      { anio: "2028", indice: 132 },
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
    demandaNivel: "Alta demanda en pymes, comercio exterior y analítica",
    fuenteDemanda: "MTPE EDO · ADEX · INEI",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 105 },
      { anio: "2026", indice: 111 },
      { anio: "2027", indice: 117 },
      { anio: "2028", indice: 124 },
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
    demandaNivel: "Competitiva; crece en comunicación digital, educación y legal tech",
    fuenteDemanda: "INEI EPEN · MINEDU · WEF 2026",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 103 },
      { anio: "2026", indice: 107 },
      { anio: "2027", indice: 112 },
      { anio: "2028", indice: 117 },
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
    demandaNivel: "Crecimiento fuerte en UX/UI, producto digital y arquitectura",
    fuenteDemanda: "PRONABEC–MINEDU · O*NET · WEF",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 107 },
      { anio: "2026", indice: 115 },
      { anio: "2027", indice: 123 },
      { anio: "2028", indice: 131 },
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
    demandaNivel: "Alta demanda técnica (65% demanda técnica en Perú)",
    fuenteDemanda: "PRONABEC RDE 033-2026 · MTPE EDO",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 109 },
      { anio: "2026", indice: 118 },
      { anio: "2027", indice: 127 },
      { anio: "2028", indice: 136 },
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
    demandaNivel: "Demanda en recuperación con turismo receptivo y gastronomía",
    fuenteDemanda: "MINCETUR · MTPE EDO",
    tendencia2024a2028: [
      { anio: "2024", indice: 100 },
      { anio: "2025", indice: 106 },
      { anio: "2026", indice: 113 },
      { anio: "2027", indice: 120 },
      { anio: "2028", indice: 127 },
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
  // Ajuste fino para programas técnicos de 3 años (inserción más temprana)
  if (career.tipo === "Programa técnico") {
    return {
      ...base,
      oportunidadesEstudiando: `${base.oportunidadesEstudiando} (Inserción rápida: 3 años de formación práctica).`,
    };
  }
  return base;
}
