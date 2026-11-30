import { NextRequest, NextResponse } from "next/server";

export const API_SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security":
    "max-age=63072000; includeSubDomains; preload",
  "Cache-Control": "no-store",
};

export function jsonApiResponse<T>(body: T, status = 200): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: API_SECURITY_HEADERS,
  });
}

function normalizeHost(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (!trimmed) return null;
  try {
    const url = trimmed.includes("://")
      ? new URL(trimmed)
      : new URL(`https://${trimmed}`);
    return url.host.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Valida que el encabezado Origin corresponda al dominio desplegado,
 * al host actual de la solicitud o a localhost en desarrollo.
 */
export function isTrustedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Solicitudes server-to-server o CLI sin cabecera Origin

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(origin);
  } catch {
    return false;
  }

  const originHost = parsedOrigin.host.toLowerCase();
  if (
    parsedOrigin.hostname === "localhost" ||
    parsedOrigin.hostname === "127.0.0.1"
  ) {
    return true;
  }

  const allowedHosts = new Set<string>();
  const candidates = [
    req.headers.get("host"),
    req.headers.get("x-forwarded-host"),
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];

  for (const candidate of candidates) {
    const normalized = normalizeHost(candidate);
    if (normalized) allowedHosts.add(normalized);
  }

  return allowedHosts.has(originHost);
}
