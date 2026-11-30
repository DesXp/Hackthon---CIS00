import type { RiasecKey } from "./schemas";

export interface ComplementaryCareer {
  id: string;
  nombre: string;
  tipo: "Instituto Pedagógico Licenciado" | "Especialización Tecnológica Modular" | "Técnica Dual Productiva";
  area: string;
  duracion: string;
  costoReferencial: string;
  fuenteOficial: string;
  porQueComplementa: string;
  articulacionRecomendada: string;
  ejesAfines: RiasecKey[];
}

export const COMPLEMENTARY_CAREERS: ComplementaryCareer[] = [
  {
    id: "COMP-01",
    nombre: "Educación y Docencia en IESP Público",
    tipo: "Instituto Pedagógico Licenciado",
    area: "Sociales y educación",
    duracion: "5 años (Grado de Bachiller / Título Pedagógico)",
    costoReferencial: "Pública gratuita (S/ 0 de pensión en IESP públicos)",
    fuenteOficial: "MINEDU · DIFOID / Ley 30512 de Institutos y Escuelas de Educación Superior",
    porQueComplementa:
      "Para vocaciones con alta energía social y vocación docente. Los Institutos de Educación Superior Pedagógica (IESP) licenciados forman profesores con título equivalente al universitario para la Carrera Pública Magisterial.",
    articulacionRecomendada:
      "Excelente alternativa complementaria frente a Psicología (C13) o Comunicación (C22), con acceso a plazas docentes del Estado.",
    ejesAfines: ["S", "A"],
  },
  {
    id: "COMP-02",
    nombre: "Ciberseguridad y Gestión de Infraestructura Cloud",
    tipo: "Especialización Tecnológica Modular",
    area: "Tecnología",
    duracion: "1 a 2 años modulares (Certificaciones técnicas oficiales)",
    costoReferencial: "S/ 350 – S/ 900/mes (programas modulares y becas estatales)",
    fuenteOficial: "O*NET 15-1212.00 / Foro Económico Mundial (WEF) Future of Jobs 2026",
    porQueComplementa:
      "Especialización técnica de máxima demanda internacional frente a amenazas digitales. No requiere 5 años para emplearse; se puede iniciar en paralelo a un programa técnico de 3 años.",
    articulacionRecomendada:
      "Complemento acelerador para Computación e Informática (C01) o Desarrollo de Sistemas (C03).",
    ejesAfines: ["R", "I", "C"],
  },
  {
    id: "COMP-03",
    nombre: "Logística Portuaria y Cadena de Suministro Integral",
    tipo: "Técnica Dual Productiva",
    area: "Industria y gestión",
    duracion: "2 a 3 años modulares",
    costoReferencial: "Pública S/ 0 o institutos accesibles S/ 250–S/ 650/mes",
    fuenteOficial: "MTPE Encuesta de Demanda Ocupacional / Autoridad Portuaria Nacional (APN)",
    porQueComplementa:
      "Responde al auge del comercio marítimo y centros logísticos en Perú (Megapuerto de Chancay, Callao y corredores intermodales).",
    articulacionRecomendada:
      "Articula directamente con Comercio Exterior (C37), Administración Industrial (C06) o Mecánica (C31).",
    ejesAfines: ["E", "C", "R"],
  },
  {
    id: "COMP-04",
    nombre: "Diseño y Prototipado para Fabricación Digital (FabLab)",
    tipo: "Especialización Tecnológica Modular",
    area: "Arte, diseño y tecnología",
    duracion: "1 a 2 años",
    costoReferencial: "Acceso libre en FabLabs universitarios / institutos S/ 300–S/ 700/mes",
    fuenteOficial: "Red FabLab Perú / O*NET 27-1024.00",
    porQueComplementa:
      "Une la creatividad visual con el modelado 3D, corte láser e impresión de prototipos físicos, reduciendo la brecha entre diseño e ingeniería.",
    articulacionRecomendada:
      "Complementa Diseño Digital (C39), Diseño de Interiores (C26) o Ingeniería Mecatrónica (C08).",
    ejesAfines: ["A", "R", "I"],
  },
];

export function getComplementaryRecommendations(
  dominantAxes: RiasecKey[]
): ComplementaryCareer[] {
  // Retorna las 2 opciones complementarias con mayor afinidad
  const scored = COMPLEMENTARY_CAREERS.map((career) => {
    let score = 0;
    for (const axis of dominantAxes) {
      if (career.ejesAfines.includes(axis)) {
        score += 2;
      }
    }
    return { career, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2).map((s) => s.career);
}
