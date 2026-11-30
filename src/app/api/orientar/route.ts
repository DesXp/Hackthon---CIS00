import { NextRequest } from "next/server";
import { orchestrateGuidance } from "@/lib/llm-orchestrator";
import { OrientarInputSchema } from "@/lib/schemas";
import { checkRateLimit } from "@/lib/security";
import { isTrustedOrigin, jsonApiResponse } from "@/lib/api-security";

const MAX_BODY_BYTES = 32 * 1024;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse(
      { error: "Origen de solicitud no permitido." },
      403
    );
  }

  const clientIp = getClientIp(req);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return jsonApiResponse(
      {
        error:
          "Has realizado varias consultas muy seguidas. Espera un minuto e inténtalo de nuevo.",
      },
      429
    );
  }

  let rawBody = "";
  try {
    rawBody = await req.text();
  } catch {
    return jsonApiResponse({ error: "No se pudo leer la solicitud." }, 400);
  }

  if (Buffer.byteLength(rawBody, "utf-8") > MAX_BODY_BYTES) {
    return jsonApiResponse(
      { error: "La solicitud excede el tamaño máximo permitido." },
      413
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawBody);
  } catch {
    return jsonApiResponse({ error: "El cuerpo debe ser un JSON válido." }, 400);
  }

  const parsed = OrientarInputSchema.safeParse(jsonBody);
  if (!parsed.success) {
    return jsonApiResponse(
      {
        error: "Algunos campos de la consulta no son válidos.",
        detalles: parsed.error.issues.map((i) => i.message).slice(0, 4),
      },
      400
    );
  }

  try {
    const result = await orchestrateGuidance(parsed.data);
    return jsonApiResponse(result, 200);
  } catch {
    return jsonApiResponse(
      {
        error:
          "Ocurrió un error interno al generar la orientación. Intenta nuevamente.",
      },
      500
    );
  }
}
