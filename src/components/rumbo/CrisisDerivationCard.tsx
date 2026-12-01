"use client";

import React from "react";
import { RotateCcw, ShieldAlert } from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CrisisDerivationCardProps {
  crisisCard: NonNullable<OrientarResponse["crisisCard"]>;
  onRestart: () => void;
}

export function CrisisDerivationCard({
  crisisCard,
  onRestart,
}: CrisisDerivationCardProps) {
  return (
    <Card className="mx-auto max-w-2xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="mt-1 h-7 w-7 shrink-0 text-[#F25C1F]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              {crisisCard.titulo}
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[#475569]">
              {crisisCard.mensaje}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {crisisCard.lineasAyuda.map((l) => (
            <div key={l.nombre} className="rounded-2xl bg-[#F8FAFC] p-4">
              <p className="text-base font-extrabold text-[#0B1B3A]">{l.nombre}</p>
              <p className="mt-0.5 text-base font-bold text-[#0F172A]">{l.contacto}</p>
              <p className="mt-1 text-sm text-[#475569]">{l.detalle}</p>
            </div>
          ))}
        </div>

        <p className="text-sm text-[#475569]">{crisisCard.notaPrivacidad}</p>

        <Button variant="outline" onClick={onRestart}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Volver al inicio</span>
        </Button>
      </CardContent>
    </Card>
  );
}
