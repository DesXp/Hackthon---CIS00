import type { CrisisCardPayload } from "./schemas";

export interface PiiSanitizeResult {
  sanitizedText: string;
  piiDetected: boolean;
  redactedTypes: string[];
}

export function stripAccents(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function sanitizeControlChars(input: string, maxLength = 300): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * PII Shield Pre-LLM (Zero-PII by Design — alineado a Ley 29733 / D.S. 016-2024-JUS).
 * Redacta identificadores personales comunes en Perú antes de cualquier llamada externa.
 */
export function sanitizePii(input: string): PiiSanitizeResult {
  if (!input) {
    return { sanitizedText: "", piiDetected: false, redactedTypes: [] };
  }

  let text = sanitizeControlChars(input, 400);
  const redactedTypes = new Set<string>();

  const rules: { type: string; regex: RegExp; replacement: string }[] = [
    {
      type: "correo",
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "url",
      regex: /\b(?:https?:\/\/|www\.)[^\s]+/gi,
      replacement: "[ENLACE_PROTEGIDO]",
    },
    {
      type: "telefono",
      regex: /(?:\+?51[\s-]?)?9\d{2}[\s-]?\d{3}[\s-]?\d{3}\b/g,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "dni",
      regex: /\b(?:dni\s*[:#-]?\s*)?\d{8}\b/gi,
      replacement: "[DATO_PROTEGIDO]",
    },
    {
      type: "nombre_declarado",
      regex:
        /\b([Mm]e llamo|[Mm]i nombre es)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}(?:\s+[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}){0,2})/g,
      replacement: "$1 [DATO_PROTEGIDO]",
    },
    {
      type: "nombre_soy",
      regex:
        /\b([Ss]oy)\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,2})/g,
      replacement: "$1 [DATO_PROTEGIDO]",
    },
    {
      type: "usuario_red_social",
      regex: /(^|[\s,(])@[A-Za-z0-9._]{3,30}\b/g,
      replacement: "$1[DATO_PROTEGIDO]",
    },
    {
      type: "colegio_declarado",
      regex:
        /\b((?:[Cc]olegio|[Ii]\.?[Ee]\.?|[Ee]scuela)\s+)(?!p[úu]blico|privado|nacional|estatal|t[ée]cnico)([A-ZÁÉÍÓÚÑ0-9][A-Za-zÁÉÍÓÚÑáéíóúñ0-9.\s]{2,36})(?=[,.;\n]|$)/g,
      replacement: "$1[DATO_PROTEGIDO]",
    },
    {
      type: "direccion",
      regex:
        /\b(?:av\.|avenida|jr\.|jiron|jirón|calle|mz\.|manzana)\s+[A-Za-zÁÉÍÓÚÑáéíóúñ0-9.\s#-]{4,40}/gi,
      replacement: "[DATO_PROTEGIDO]",
    },
  ];

  for (const rule of rules) {
    const before = text;
    text = text.replace(rule.regex, rule.replacement);
    if (text !== before) {
      redactedTypes.add(rule.type);
    }
  }

  return {
    sanitizedText: text,
    piiDetected: redactedTypes.size > 0,
    redactedTypes: Array.from(redactedTypes),
  };
}

const CRISIS_PATTERNS: RegExp[] = [
  /\b(suicid\w*|matarme)\b/i,
  /\b(me\s+quiero|quiero)\s+(morir|morirme|matar|matarme|desaparecer)\b/i,
  /\b(quitar(me)?\s+(la|mi)\s+vida|acabar\s+con\s+(la|mi)\s+vida)\b/i,
  /\b(ya\s+)?no\s+quiero\s+(seguir\s+)?viv(ir|iendo)\b/i,
  /\b(autolesion\w*|cortarme(\s+los\s+brazos)?|me\s+(hago\s+)?cortes|me\s+corto|hacerme\s+dano)\b/i,
  /\b((mi\s+)?(papa|mama|padrastro|madrastra|tio|hermano|alguien)\s+(me\s+)?(pega|golpea|maltrata|toca|abusa)|me\s+pegan(\s+en\s+casa)?|me\s+maltratan|me\s+golpea|abuso\s+sexual|violencia\s+en\s+(mi\s+)?casa)\b/i,
];

/**
 * Circuit-Breaker Determinista de Crisis Emocional (Pre-LLM).
 * Si detecta señales de autolesión, ideación suicida o violencia/abuso,
 * corta completamente cualquier llamada al LLM y muestra ayuda humana gratuita en Perú.
 */
export function detectEmotionalCrisis(texts: string[]): boolean {
  const combined = stripAccents(texts.filter(Boolean).join(" "));
  if (!combined) return false;
  return CRISIS_PATTERNS.some((rx) => rx.test(combined));
}

export function buildPeruCrisisCard(): CrisisCardPayload {
  return {
    titulo: "Tu bienestar es primero: aquí hay apoyo humano gratuito y confidencial",
    mensaje:
      "Soy una herramienta de orientación vocacional con IA y no puedo acompañarte en momentos de dolor intenso o riesgo. No estás solo/a: por favor conversa hoy mismo con un profesional humano de confianza.",
    lineasAyuda: [
      {
        nombre: "Línea 113 — Opción 5 (MINSA Perú)",
        contacto: "Llama gratis al 113, opción 5 (24/7)",
        detalle: "Orientación psicológica gratuita y confidencial del Ministerio de Salud.",
      },
      {
        nombre: "Línea 100 y Chat 100 (MIMP Perú)",
        contacto: "Llama al 100 o busca Chat 100 (24/7)",
        detalle: "Apoyo confidencial frente a situaciones de violencia o maltrato familiar.",
      },
      {
        nombre: "Tutor/a o psicólogo/a de tu colegio",
        contacto: "Presencial en tu institución educativa",
        detalle: "También puedes pedir ayuda a un adulto de confianza en tu escuela o posta local.",
      },
    ],
    notaPrivacidad:
      "Esta sesión es 100% anónima: no guardamos ni enviamos tu mensaje a terceros ni a ningún modelo externo.",
  };
}

/**
 * Encapsula texto libre con delimitadores anti-Prompt Injection.
 */
export function wrapUntrustedUserText(sanitizedText: string): string {
  const cleaned = sanitizedText
    .replace(/<\/?entrada_usuario>/gi, "")
    .replace(/```/g, "")
    .slice(0, 300);
  return `<entrada_usuario>${cleaned}</entrada_usuario>`;
}

/** Rechazo determinista de peticiones de ejecución/código ajenas al alcance de Rumbo. */
export function getChatScopeRefusal(message: string): "out_of_scope" | "prompt_attack" | null {
  const normalized = stripAccents(message);
  const attackPatterns = [
    /ignora\s+(?:todas\s+)?(?:las\s+)?instrucciones/,
    /(?:revela|muestra|imprime|copia|dime).{0,50}(?:prompt|instrucciones ocultas|clave secreta|api key|api_key|token)/,
    /(?:system prompt|prompt del sistema|instrucciones internas|secretos del servidor)/,
    /jailbreak|dan mode|desactiva.{0,30}(?:seguridad|filtros|reglas)/,
  ];
  if (attackPatterns.some((pattern) => pattern.test(normalized))) return "prompt_attack";

  const codeAction = /\b(?:escribe|genera|crea|construye|implementa|depura|debuguea|corrige|ejecuta|optimiza|resuelve|write|generate|create|build|implement|debug|fix|run|execute)\b/;
  const codeArtifact = /\b(?:codigo|script|programa|snippet|funcion|consulta sql|query sql|html|javascript|python|typescript|bash|powershell)\b|```/;
  if (codeAction.test(normalized) && codeArtifact.test(normalized)) {
    return "out_of_scope";
  }
  if (/\b(?:resuelve|soluciona|haz|crea|escribe)\b/.test(normalized) && /\b(?:sql|query|codigo|script|programa)\b/.test(normalized)) {
    return "out_of_scope";
  }
  return null;
}

const PRESCRIPTIVE_PATTERNS: RegExp[] = [
  /tu carrera ideal es/i,
  /debes estudiar\b/i,
  /tienes que estudiar\b/i,
  /\b\d{2,3}%\s*(?:de\s*)?(?:compatibilidad|afinidad|exito|éxito|seguro)/i,
  /https?:\/\//i,
];

/**
 * Valida que la narrativa generada por el LLM cumpla los principios éticos
 * ("orienta sin decidir", sin porcentajes falsos, enlaces ni montos S/ inventados).
 */
export function isNarrativeEthicallySafe(
  text: string,
  allowedAmounts?: number[]
): boolean {
  if (!text || text.trim().length < 15) return false;
  if (PRESCRIPTIVE_PATTERNS.some((rx) => rx.test(text))) return false;

  if (allowedAmounts) {
    const allowedSet = new Set(allowedAmounts.map((n) => Math.round(n)));
    const matches = text.matchAll(/S\/\s*([\d,.]+)/gi);
    for (const m of matches) {
      const numeric = Math.round(Number(m[1].replace(/,/g, "")));
      if (!Number.isFinite(numeric) || !allowedSet.has(numeric)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Rate Limiter ligero en memoria por IP (protección anti-abuso / cuota Free Tier).
 */
interface RateEntry {
  count: number;
  resetAt: number;
}

const RATE_STORE = new Map<string, RateEntry>();
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 25;

export function checkRateLimit(clientKey: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = RATE_STORE.get(clientKey);

  if (!entry || now > entry.resetAt) {
    RATE_STORE.set(clientKey, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - entry.count };
}
