"use client";

import React, { useState } from "react";
import {
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GraduationCap,
  Layers,
} from "lucide-react";
import type { ComplementaryCareer } from "@/lib/complementary-careers";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface ComplementaryCareersViewProps {
  items?: ComplementaryCareer[];
}

export function ComplementaryCareersView({
  items = [],
}: ComplementaryCareersViewProps) {
  const [expanded, setExpanded] = useState(false);

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1B3A] text-[#86EFAC]">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-xl font-extrabold text-[#0F172A]">
              Alternativas complementarias fuera del catálogo base
            </h3>
            <p className="text-xs text-[#475569]">
              Recomendaciones adicionales oficiales (IESP, formación dual y certificaciones modulares) que enriquecen tu perspectiva sin alterar tus 3 rutas base.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0B1B3A] transition-colors hover:bg-[#EEF2F8]"
        >
          <span>{expanded ? "Ocultar complementarias" : "Ver 2 complementarias"}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card
              key={item.id}
              className="border border-[#CBD5E1] bg-gradient-to-br from-white to-[#F8FAFC] shadow-sm transition-all hover:shadow-md"
            >
              <CardContent className="space-y-3.5 p-5">
                <div className="flex items-start justify-between gap-2">
                  <Badge variant="brand">
                    {item.tipo}
                  </Badge>
                  <span className="text-xs font-extrabold text-[#15803D]">
                    {item.costoReferencial}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-extrabold text-[#0B1B3A]">
                    {item.nombre}
                  </h4>
                  <p className="text-xs font-semibold text-[#475569]">
                    Duración: {item.duracion} · Área: {item.area}
                  </p>
                </div>

                <div className="rounded-xl bg-[#EEF2F8]/70 p-3 text-xs leading-relaxed text-[#0F172A]">
                  <p className="font-bold text-[#0B1B3A]">Por qué complementa tu perfil:</p>
                  <p className="mt-1 text-[#334155]">{item.porQueComplementa}</p>
                </div>

                <div className="rounded-xl bg-[#F0FDF4]/70 p-3 text-xs leading-relaxed text-[#15803D]">
                  <p className="font-bold text-[#14532D]">Articulación con tus rutas:</p>
                  <p className="mt-1 text-[#166534]">{item.articulacionRecomendada}</p>
                </div>

                <div className="flex items-center gap-1.5 border-t border-[#E2E8F0] pt-2.5 text-[11px] text-[#64748B]">
                  <BookOpenCheck className="h-3.5 w-3.5 shrink-0 text-[#0B1B3A]" />
                  <span>Fuente: {item.fuenteOficial}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
