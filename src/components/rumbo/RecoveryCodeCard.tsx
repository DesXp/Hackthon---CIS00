"use client";

import React, { useState } from "react";
import { Check, Copy, KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface RecoveryCodeCardProps {
  result: OrientarResponse;
}

/**
 * Continuidad anónima sin login ni datos personales (Zero-PII).
 * Genera un código Crockford Base32 (RUMBO-XXXX-XXXX) válido por 7 días.
 */
export function RecoveryCodeCard({ result }: RecoveryCodeCardProps) {
  const [code, setCode] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleGenerateCode() {
    setSaving(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "No se pudo generar el código.");
        return;
      }
      setCode(data.code);
      toast.success("Código anónimo creado (válido por 7 días).");
    } catch {
      toast.error("Error de conexión al generar el código.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast.success("Código copiado al portapapeles.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("No se pudo copiar automáticamente.");
    }
  }

  const segments = code ? code.split("-") : [];

  return (
    <Card className="no-print border-[#CBD5E1] bg-white">
      <CardContent className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2F8] text-[#0B1B3A]">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#0B1B3A]">
                Código anónimo de demostración (sin cuenta)
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
                Genera un código de 128 bits para reabrir solo tus 3 rutas estructuradas (no guarda el historial del chat). En esta demo vive en memoria temporal del servidor; la persistencia multi-instancia se habilita en la fase AWS DynamoDB.
              </p>
            </div>
          </div>

          {!code && (
            <Button
              variant="secondary"
              size="sm"
              disabled={saving}
              aria-busy={saving}
              onClick={handleGenerateCode}
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{saving ? "Generando..." : "Generar código"}</span>
            </Button>
          )}
        </div>

        {code && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-4">
            <div className="flex flex-wrap items-center gap-2" aria-label="Código de recuperación">
              {segments.map((seg, idx) => (
                <span
                  key={`${seg}-${idx}`}
                  className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-1.5 font-mono text-base font-extrabold tracking-widest text-[#0B1B3A] shadow-xs"
                >
                  {seg}
                </span>
              ))}
            </div>

            <Button variant="success" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? "Copiado" : "Copiar código"}</span>
            </Button>
          </div>
        )}

        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Hash HMAC-SHA256 de 128 bits sin datos personales (modo piloto en memoria; exporta tu reporte HTML/JSON para respaldo permanente).</span>
        </p>
      </CardContent>
    </Card>
  );
}
