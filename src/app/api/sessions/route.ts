import { NextRequest } from "next/server";
import { z } from "zod";
import { isTrustedOrigin, jsonApiResponse } from "@/lib/api-security";
import { checkRateLimit } from "@/lib/security";
import {
  deleteAnonymousSession,
  saveAnonymousSession,
} from "@/lib/session-store";
import type { OrientarResponse } from "@/lib/schemas";

const MAX_BODY_BYTES = 48 * 1024;

const SaveSessionSchema = z.object({
  result: z.object({
    estado: z.enum(["ok", "modo_calma", "crisis_derivacion"]),
    rutas: z.array(z.any()).max(3),
    resumenPerfil: z.any(),
  }).passthrough(),
});

const DeleteSessionSchema = z.object({
  code: z.string().min(8).max(48),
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

  const rate = checkRateLimit(`sess-save:${getClientIp(req)}`);
  if (!rate.allowed) {
    return jsonApiResponse(
      { error: "Demasiadas solicitudes seguidas. Espera un minuto." },
      429
    );
  }

  let raw = "";
  try {
    raw = await req.text();
  } catch {
    return jsonApiResponse({ error: "No se pudo leer la solicitud." }, 400);
  }

  if (Buffer.byteLength(raw, "utf-8") > MAX_BODY_BYTES) {
    return jsonApiResponse({ error: "Sesión demasiado grande." }, 413);
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(raw);
  } catch {
    return jsonApiResponse({ error: "JSON inválido." }, 400);
  }

  const parsed = SaveSessionSchema.safeParse(parsedBody);
  if (!parsed.success) {
    return jsonApiResponse({ error: "Formato de sesión inválido." }, 400);
  }

  // No persistir tarjetas de crisis ni estados sin rutas
  if (parsed.data.result.estado === "crisis_derivacion") {
    return jsonApiResponse(
      { error: "Por privacidad, las derivaciones de apoyo no se almacenan." },
      400
    );
  }

  const saved = await saveAnonymousSession(
    parsed.data.result as unknown as OrientarResponse
  );

  return jsonApiResponse(
    {
      code: saved.code,
      expiresAt: saved.expiresAt,
      notaPrivacidad:
        "Código anónimo Zero-PII válido por 7 días. No guarda nombre, correo ni DNI.",
    },
    201
  );
}

export async function DELETE(req: NextRequest) {
  if (!isTrustedOrigin(req)) {
    return jsonApiResponse({ error: "Origen no permitido." }, 403);
  }

  const rate = checkRateLimit(`sess-del:${getClientIp(req)}`);
  if (!rate.allowed) {
    return jsonApiResponse(
      { error: "Demasiadas solicitudes seguidas. Espera un minuto." },
      429
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = await req.json();
  } catch {
    return jsonApiResponse({ error: "JSON inválido." }, 400);
  }

  const parsed = DeleteSessionSchema.safeParse(parsedBody);
  if (!parsed.success) {
    return jsonApiResponse({ error: "Código inválido." }, 400);
  }

  const deleted = await deleteAnonymousSession(parsed.data.code);
  return jsonApiResponse({ deleted }, 200);
}
