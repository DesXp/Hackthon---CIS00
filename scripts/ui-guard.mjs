import fs from "fs";
import path from "path";

const ROOT = process.cwd();
const UI_DIRS = [path.join(ROOT, "src", "app"), path.join(ROOT, "src", "components")];
const MAX_LINES_PER_UI_FILE = 620;

const BANNED_PACKAGES = [
  {
    name: "html2canvas",
    reason: "Falla fatalmente con los colores oklch() de Tailwind CSS v4. Usar modern-screenshot.",
  },
  {
    name: "tailwindcss-animate",
    reason: "Deprecado en Tailwind CSS v4. Usar tw-animate-css.",
  },
  {
    name: "vaul",
    reason: "Sin mantenimiento activo en 2026. Usar Sheet/Dialog de Radix UI.",
  },
  {
    name: "three",
    reason: "Efecto 3D pesado innecesario para demo de 60s y laptops escolares.",
  },
];

const FORBIDDEN_PATTERNS = [
  {
    name: "XSS / DOM inseguro (dangerouslySetInnerHTML o innerHTML)",
    regex: /dangerouslySetInnerHTML|\.innerHTML\s*=/,
  },
  {
    name: "Cliché AI Slop: texto con gradiente CSS (bg-clip-text + text-transparent)",
    regex: /bg-clip-text[^"'\n]*text-transparent|text-transparent[^"'\n]*bg-clip-text/,
  },
  {
    name: "Cliché AI Slop: paleta morada/violeta fuera del sistema de diseño",
    regex: /\b(?:bg|text|border|from|to)-(?:purple|violet|fuchsia)-\d{2,3}\b/,
  },
  {
    name: "Violación ética: lenguaje prescriptivo ('tu carrera ideal es' / 'debes estudiar')",
    regex: /tu carrera ideal es|debes estudiar\b|tienes que estudiar\b/i,
  },
  {
    name: "Cliché AI Slop: emoji decorativo mágico (✨)",
    regex: /✨/,
  },
  {
    name: "Cliché AI Slop: ícono Sparkles de lucide-react prohibido",
    regex: /\bSparkles\b/,
  },
  {
    name: "Transparencia Agéntica: prohibido spinner genérico con texto 'Cargando...'",
    regex: /["'`]Cargando\.\.\.["'`]/i,
  },
];

function collectFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, acc);
    } else if (/\.(tsx|ts|css)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

const violations = [];

// 1. Verificar dependencias prohibidas/rotas en React 19 / Tailwind v4
const pkgPath = path.join(ROOT, "package.json");
if (fs.existsSync(pkgPath)) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8"));
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  for (const banned of BANNED_PACKAGES) {
    if (allDeps[banned.name]) {
      violations.push(`[DEPENDENCIA PROHIBIDA] "${banned.name}": ${banned.reason}`);
    }
  }
}

// 2. Auditar archivos de interfaz
const files = UI_DIRS.flatMap((d) => collectFiles(d));
for (const file of files) {
  const rel = path.relative(ROOT, file).replace(/\\/g, "/");
  const content = fs.readFileSync(file, "utf-8");
  const lines = content.split(/\r?\n/);

  if (lines.length > MAX_LINES_PER_UI_FILE) {
    violations.push(
      `[TAMAÑO] ${rel} tiene ${lines.length} líneas (máximo permitido: ${MAX_LINES_PER_UI_FILE}). Divide en subcomponentes limpios para evitar código monolítico.`
    );
  }

  lines.forEach((line, idx) => {
    for (const rule of FORBIDDEN_PATTERNS) {
      if (rule.regex.test(line)) {
        violations.push(`[REGLA] ${rel}:${idx + 1} -> ${rule.name}`);
      }
    }
  });
}

// 3. Verificar <html lang="es">
const layoutPath = path.join(ROOT, "src", "app", "layout.tsx");
if (fs.existsSync(layoutPath)) {
  const layoutContent = fs.readFileSync(layoutPath, "utf-8");
  if (!/<html[^>]*lang=["']es["']/.test(layoutContent)) {
    violations.push(`[ACCESIBILIDAD] src/app/layout.tsx debe mantener <html lang="es">.`);
  }
}

if (violations.length > 0) {
  console.error("❌ UI Guard v2 detectó problemas que deben corregirse antes de continuar:\n");
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log(
  `✅ UI Guard v2 OK: ${files.length} archivos UI + package.json auditados (0 patrones AI-slop, 0 paquetes prohibidos, 0 riesgos XSS).`
);
