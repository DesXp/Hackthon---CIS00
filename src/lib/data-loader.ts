import fs from "fs";
import path from "path";
import type {
  CareerCsvRow,
  CareerEnrichment,
  CareerId,
  DemoProfileCsvRow,
  MineduCourse,
  MineduGrade,
} from "./schemas";

interface EnrichmentFile {
  metadata: {
    version: string;
    notaSeparacion: string;
    fuentes: string[];
  };
  carreras: Record<CareerId, CareerEnrichment>;
}

let cachedCareers: CareerCsvRow[] | null = null;
let cachedProfiles: DemoProfileCsvRow[] | null = null;
let cachedEnrichment: EnrichmentFile | null = null;

function resolveDataPath(...segments: string[]): string {
  return path.join(process.cwd(), "data", ...segments);
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function splitSemi(value: string): string[] {
  return value
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadOfficialCareers(): CareerCsvRow[] {
  if (cachedCareers) return cachedCareers;

  const raw = fs.readFileSync(resolveDataPath("raw", "manantial-carreras.csv"), "utf-8");
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: CareerCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 11) continue;

    rows.push({
      id: cols[0] as CareerId,
      nombre: cols[1],
      tipo: cols[2] === "Programa técnico" ? "Programa técnico" : "Carrera universitaria",
      area: cols[3],
      duracion_anios: Number(cols[4]),
      pension_mensual_min_soles_ref: Number(cols[5]),
      pension_mensual_max_soles_ref: Number(cols[6]),
      requisitos: cols[7],
      cursos_relacionados: splitSemi(cols[8]),
      intereses_afines: splitSemi(cols[9]),
      salidas_laborales: splitSemi(cols[10]),
    });
  }

  cachedCareers = rows;
  return rows;
}

export function loadOfficialCareerMap(): Map<CareerId, CareerCsvRow> {
  const map = new Map<CareerId, CareerCsvRow>();
  for (const row of loadOfficialCareers()) {
    map.set(row.id, row);
  }
  return map;
}

export function loadDemoProfiles(): DemoProfileCsvRow[] {
  if (cachedProfiles) return cachedProfiles;

  const raw = fs.readFileSync(resolveDataPath("raw", "manantial-perfiles.csv"), "utf-8");
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const rows: DemoProfileCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cols = parseCsvLine(lines[i]);
    if (cols.length < 16) continue;

    const notas: Record<MineduCourse, MineduGrade> = {
      Matemática: cols[6] as MineduGrade,
      Comunicación: cols[7] as MineduGrade,
      "Ciencia y Tecnología": cols[8] as MineduGrade,
      "Ciencias Sociales": cols[9] as MineduGrade,
      Inglés: cols[10] as MineduGrade,
      "Arte y Cultura": cols[11] as MineduGrade,
      "Educación para el Trabajo": cols[12] as MineduGrade,
    };

    rows.push({
      id: cols[0],
      edad: Number(cols[1]),
      grado: cols[2],
      ciudad: cols[3],
      intereses: splitSemi(cols[4]),
      fortalezas: splitSemi(cols[5]),
      notas,
      presupuesto_mensual_soles: Number(cols[13]),
      preferencia: cols[14],
      preocupacion: cols[15],
    });
  }

  cachedProfiles = rows;
  return rows;
}

export function loadCareerEnrichment(): EnrichmentFile {
  if (cachedEnrichment) return cachedEnrichment;

  const raw = fs.readFileSync(
    resolveDataPath("processed", "carreras-enriquecimiento.json"),
    "utf-8"
  );
  cachedEnrichment = JSON.parse(raw) as EnrichmentFile;
  return cachedEnrichment;
}
