import crypto from "crypto";
import type { OrientarResponse } from "./schemas";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const RECOVERY_PAYLOAD_CHARS = 26; // 128 bits de entropía codificados en Crockford Base32
const MAX_LOCAL_SESSIONS = 500;
const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 días

export interface StoredAnonymousSession {
  codeHash: string;
  savedAt: string;
  expiresAt: number;
  result: OrientarResponse;
}

// Almacén temporal en memoria del proceso para demo/piloto sin credenciales AWS.
// La persistencia multi-instancia corresponde a DynamoDB en el despliegue AWS (`infra/aws/rumbo-aws-stack.yaml`).
const globalStore = globalThis as unknown as {
  __rumboSessionMap?: Map<string, StoredAnonymousSession>;
  __rumboEphemeralPepper?: string;
};

const sessionMap: Map<string, StoredAnonymousSession> =
  globalStore.__rumboSessionMap ?? new Map();
globalStore.__rumboSessionMap = sessionMap;

function getPepper(): string {
  const configured = process.env.SERVER_PEPPER?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalStore.__rumboEphemeralPepper) {
    globalStore.__rumboEphemeralPepper = crypto.randomBytes(32).toString("hex");
  }
  return globalStore.__rumboEphemeralPepper;
}

export function normalizeRecoveryCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (cleaned.startsWith("RUMBO")) {
    return cleaned.slice(5);
  }
  return cleaned;
}

export function generateRecoveryCode(): string {
  // 16 bytes (128 bits) -> 26 caracteres Crockford Base32
  const bytes = crypto.randomBytes(16);
  let bits = 0;
  let value = 0;
  let chars = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      chars += CROCKFORD_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    chars += CROCKFORD_ALPHABET[(value << (5 - bits)) & 31];
  }
  const payload = chars.slice(0, RECOVERY_PAYLOAD_CHARS);
  return `RUMBO-${payload.slice(0, 6)}-${payload.slice(6, 11)}-${payload.slice(11, 16)}-${payload.slice(16, 21)}-${payload.slice(21, 26)}`;
}

export function hashRecoveryCode(code: string): string {
  const normalized = normalizeRecoveryCode(code);
  return crypto
    .createHmac("sha256", getPepper())
    .update(normalized)
    .digest("hex");
}

function pruneExpiredSessions() {
  const now = Math.floor(Date.now() / 1000);
  for (const [key, item] of sessionMap.entries()) {
    if (item.expiresAt <= now) {
      sessionMap.delete(key);
    }
  }
  // Protección anti-DoS de memoria
  while (sessionMap.size >= MAX_LOCAL_SESSIONS) {
    const oldestKey = sessionMap.keys().next().value;
    if (!oldestKey) break;
    sessionMap.delete(oldestKey);
  }
}

export async function saveAnonymousSession(
  result: OrientarResponse
): Promise<{ code: string; expiresAt: string }> {
  pruneExpiredSessions();

  const code = generateRecoveryCode();
  const codeHash = hashRecoveryCode(code);
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAtSec = nowSec + DEFAULT_TTL_SECONDS;

  // Nunca almacenar chat ni datos personales; solo la orientación estructurada Zero-PII
  const record: StoredAnonymousSession = {
    codeHash,
    savedAt: new Date().toISOString(),
    expiresAt: expiresAtSec,
    result,
  };

  sessionMap.set(codeHash, record);

  return {
    code,
    expiresAt: new Date(expiresAtSec * 1000).toISOString(),
  };
}

export async function recoverAnonymousSession(
  code: string
): Promise<StoredAnonymousSession | null> {
  const normalized = normalizeRecoveryCode(code);
  if (normalized.length !== RECOVERY_PAYLOAD_CHARS) return null;

  const codeHash = hashRecoveryCode(code);
  const record = sessionMap.get(codeHash);
  if (!record) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (record.expiresAt <= nowSec) {
    sessionMap.delete(codeHash);
    return null;
  }

  return record;
}

export async function deleteAnonymousSession(code: string): Promise<boolean> {
  const normalized = normalizeRecoveryCode(code);
  if (normalized.length !== RECOVERY_PAYLOAD_CHARS) return false;
  const codeHash = hashRecoveryCode(code);
  return sessionMap.delete(codeHash);
}
