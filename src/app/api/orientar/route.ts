import { NextRequest, NextResponse } from "next/server";
import { orchestrateGuidance } from "@/lib/llm-orchestrator";
import { OrientarInputSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/lib/security";

const MAX_BODY_BYTES = 32 * 1024;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Permitir requests server/CLI sin cabecera Origin
  const host = req.headers.get("host");
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) return true;
    if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") return true;
    return false;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json(
      { error: "Origen de solicitud no permitido." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          "Has realizado varias consultas muy seguidas. Espera un minuto e inténtalo de nuevo.",
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let rawBody = "";
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json(
      { error: "No se pudo leer la solicitud." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (Buffer.byteLength(rawBody, "utf-8") > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "La solicitud excede el tamaño máximo permitido." },
      { status: 413, headers: { "Cache-Control": "no-store" } }
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "El cuerpo debe ser un JSON válido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = OrientarInputSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Algunos campos de la consulta no son válidos.",
        detalles: parsed.error.issues.map((i) => i.message).slice(0, 4),
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const result = await orchestrateGuidance(parsed.data);
    return NextResponse.json(result, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Ocurrió un error interno al generar la orientación. Intenta nuevamente." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
