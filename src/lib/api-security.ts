import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/security";

export const API_SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security":
    "max-age=63072000; includeSubDomains; preload",
  "Cache-Control": "no-store",
};

export class ApiRouteError extends Error {
  readonly status: number;
  readonly headers?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    headers?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiRouteError";
    this.status = status;
    this.headers = headers;
  }
}

export function jsonApiResponse<T>(
  body: T,
  status = 200,
  extraHeaders?: Record<string, string>
): NextResponse<T> {
  return NextResponse.json(body, {
    status,
    headers: {
      ...API_SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

export function extractClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "local";
  return req.headers.get("x-real-ip")?.trim() || "local";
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

/**
 * Construye cabeceras CORS estrictas (sin comodín "*") solo para orígenes confiables.
 */
export function buildRestrictedCorsHeaders(
  req: NextRequest,
  methods = "POST, OPTIONS"
): Record<string, string> {
  const origin = req.headers.get("origin");
  if (!origin || !isTrustedOrigin(req)) {
    return { Vary: "Origin" };
  }
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "600",
    Vary: "Origin",
  };
}

/**
 * Respuesta estandarizada para preflight CORS (OPTIONS).
 */
export function corsPreflightResponse(
  req: NextRequest,
  methods = "POST, OPTIONS"
): NextResponse {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse({ error: "Origen no permitido." }, 403, {
      Vary: "Origin",
    });
  }
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...API_SECURITY_HEADERS,
      ...buildRestrictedCorsHeaders(req, methods),
    },
  });
}

/**
 * Middleware reutilizable de seguridad por ruta API:
 * valida origen CORS, aplica rate-limit por minuto y lee/parsea JSON con tope de tamaño.
 */
export async function enforceJsonApiGuard(
  req: NextRequest,
  options: {
    rateKeyPrefix: string;
    maxBodyBytes: number;
    rateLimitMessage?: string;
    tooLargeMessage?: string;
  }
): Promise<{
  clientIp: string;
  jsonBody: unknown;
  corsHeaders: Record<string, string>;
  rateHeaders: Record<string, string>;
}> {
  const corsHeaders = buildRestrictedCorsHeaders(req);
  if (!isTrustedOrigin(req)) {
    throw new ApiRouteError(403, "Origen no permitido.", corsHeaders);
  }

  const clientIp = extractClientIp(req);
  const rate = checkRateLimit(`${options.rateKeyPrefix}:${clientIp}`);
  const rateHeaders: Record<string, string> = {
    "X-RateLimit-Remaining": String(rate.remaining),
  };

  if (!rate.allowed) {
    throw new ApiRouteError(
      429,
      options.rateLimitMessage ??
        "Has enviado demasiadas solicitudes seguidas. Espera un minuto.",
      {
        ...corsHeaders,
        ...rateHeaders,
        "Retry-After": "60",
      }
    );
  }

  let raw = "";
  try {
    raw = await req.text();
  } catch {
    throw new ApiRouteError(
      400,
      "No se pudo leer la solicitud.",
      { ...corsHeaders, ...rateHeaders }
    );
  }

  if (Buffer.byteLength(raw, "utf-8") > options.maxBodyBytes) {
    throw new ApiRouteError(
      413,
      options.tooLargeMessage ?? "Solicitud demasiado grande.",
      { ...corsHeaders, ...rateHeaders }
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(raw);
  } catch {
    throw new ApiRouteError(400, "JSON inválido.", {
      ...corsHeaders,
      ...rateHeaders,
    });
  }

  return { clientIp, jsonBody, corsHeaders, rateHeaders };
}

export function handleApiRouteError(
  err: unknown,
  fallbackHeaders?: Record<string, string>
): NextResponse<{ error: string }> {
  if (err instanceof ApiRouteError) {
    return jsonApiResponse(
      { error: err.message },
      err.status,
      err.headers ?? fallbackHeaders
    );
  }
  return jsonApiResponse(
    {
      error:
        "No pudimos procesar tu consulta en este momento. Intenta nuevamente en unos segundos.",
    },
    500,
    fallbackHeaders
  );
}
