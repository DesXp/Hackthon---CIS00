import { NextRequest } from "next/server";
import { z } from "zod";
import { isTrustedOrigin, jsonApiResponse } from "@/lib/api-security";
import { checkRateLimit } from "@/lib/security";
import { recoverAnonymousSession } from "@/lib/session-store";

const RecoverSchema = z.object({
  code: z.string().min(20).max(44),
});

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse({ error: "Origen no permitido." }, 403);
  }

  const rate = checkRateLimit(`sess-rec:${getClientIp(req)}`);
  if (!rate.allowed) {
    return jsonApiResponse(
      { error: "Demasiados intentos. Espera un minuto e intenta de nuevo." },
      429
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonApiResponse({ error: "JSON inválido." }, 400);
  }

  const parsed = RecoverSchema.safeParse(body);
  if (!parsed.success) {
    return jsonApiResponse(
      { error: "Ingresa el código completo generado por Rumbo (26 caracteres)." },
      400
    );
  }

  const record = await recoverAnonymousSession(parsed.data.code);
  if (!record) {
    return jsonApiResponse(
      { error: "Código no encontrado o vencido en esta sesión demo." },
      404
    );
  }

  return jsonApiResponse(
    {
      savedAt: record.savedAt,
      result: record.result,
    },
    200
  );
}
