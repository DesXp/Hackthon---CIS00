import crypto from "crypto";
import type { OrientarResponse } from "./schemas";

const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const MAX_LOCAL_SESSIONS = 500;
const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 días

export interface StoredAnonymousSession {
  codeHash: string;
  savedAt: string;
  expiresAt: number;
  result: OrientarResponse;
}

// Almacén en memoria con TTL para desarrollo local / demo sin credenciales AWS.
// En producción AWS Amplify se conecta a DynamoDB (`RumboSessionsTable`).
const globalStore = globalThis as unknown as {
  __rumboSessionMap?: Map<string, StoredAnonymousSession>;
};

const sessionMap: Map<string, StoredAnonymousSession> =
  globalStore.__rumboSessionMap ?? new Map();
globalStore.__rumboSessionMap = sessionMap;

function getPepper(): string {
  return process.env.SERVER_PEPPER || "rumbo-vocacional-local-pepper-v1";
}

export function normalizeRecoveryCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (cleaned.startsWith("RUMBO")) {
    return cleaned.slice(5);
  }
  return cleaned;
}

export function generateRecoveryCode(): string {
  const bytes = crypto.randomBytes(8);
  let chars = "";
  for (let i = 0; i < 8; i++) {
    chars += CROCKFORD_ALPHABET[bytes[i] % CROCKFORD_ALPHABET.length];
  }
  return `RUMBO-${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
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
  if (normalized.length !== 8) return null;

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
  if (normalized.length !== 8) return false;
  const codeHash = hashRecoveryCode(code);
  return sessionMap.delete(codeHash);
}
