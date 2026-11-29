"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Clock, Cpu } from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";

export function formatPension(min: number, max: number): string {
  if (min === 0) return `S/ 0 (pública) – S/ ${max.toLocaleString("es-PE")}/mes`;
  return `S/ ${min.toLocaleString("es-PE")} – S/ ${max.toLocaleString("es-PE")}/mes`;
}

export function RouteCard({ ruta }: { ruta: RutaRecomendada }) {
  const [showRadar, setShowRadar] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const c = ruta.datosOficialesCsv;
  const isTech = c.tipo === "Programa técnico";
  const hasPublic = c.pension_mensual_min_soles_ref === 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E4DED4] bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`rounded-md px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
              isTech
                ? "bg-[#FDF1EA] text-[#B85223]"
                : "bg-[#E6F2F1] text-[#0F5C5C]"
            }`}
          >
            {ruta.rol}
          </span>
          <span className="text-xs font-medium text-[#64748B]">
            ID oficial {c.id} · {c.area}
          </span>
        </div>

        <h3 className="mt-3 text-xl font-bold text-[#16202A]">{c.nombre}</h3>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#F2EFE9] px-2.5 py-1 font-semibold text-[#16202A]">
            <Clock className="h-3.5 w-3.5 text-[#0F5C5C]" />
            {c.duracion_anios} años · {c.tipo}
          </span>
          <span
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              hasPublic
                ? "bg-[#E9F5EF] text-[#246B4C]"
                : "bg-[#FAF8F4] text-[#4A5A68]"
            }`}
          >
            {formatPension(c.pension_mensual_min_soles_ref, c.pension_mensual_max_soles_ref)}
          </span>
        </div>

        <div className="mt-4 rounded-xl bg-[#FAF8F4] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#0F5C5C]">
            Por qué encaja contigo
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#16202A]">{ruta.porQueEncaja}</p>
        </div>

        <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#4A5A68]">
          <p>
            <strong className="text-[#16202A]">Un martes típico:</strong> {ruta.diaReal}
          </p>
          <p>
            <strong className="text-[#16202A]">Requisitos (CSV oficial):</strong> {c.requisitos}
          </p>
          <p>
            <strong className="text-[#16202A]">Salidas laborales (CSV oficial):</strong>{" "}
            {c.salidas_laborales.join(" · ")}
          </p>
          <p>
            <strong className="text-[#16202A]">Cursos clave:</strong>{" "}
            {c.cursos_relacionados.join(", ")}
          </p>
        </div>

        <div className="mt-4 rounded-xl border border-[#C86432]/25 bg-[#FDF1EA]/65 p-3 text-xs leading-relaxed text-[#4A3224]">
          <strong>Para tener en cuenta:</strong> {ruta.alertaRealidad}
        </div>

        <div className="mt-3 rounded-xl border border-[#246B4C]/25 bg-[#E9F5EF]/65 p-3 text-xs leading-relaxed text-[#1E3B2E]">
          <strong>Tu paso WOOP esta semana:</strong> {ruta.pasoWoop}
        </div>

        {ruta.rutaModular.carreraRelacionadaNombre && (
          <div className="mt-3 rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-3 text-xs leading-relaxed text-[#4A5A68]">
            <p className="font-semibold text-[#16202A]">
              Ruta escalonada conectada: {ruta.rutaModular.carreraRelacionadaNombre} (
              {ruta.rutaModular.carreraRelacionadaId})
            </p>
            <p className="mt-1">{ruta.rutaModular.notaHonesta}</p>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-2 border-t border-[#ECE7DF] pt-4">
        <button
          type="button"
          onClick={() => setShowRadar((v) => !v)}
          aria-expanded={showRadar}
          className="flex w-full items-center justify-between rounded-xl border border-[#E4DED4] bg-[#FAF8F4] px-3.5 py-2.5 text-left text-xs font-semibold text-[#16202A] hover:border-[#0F5C5C]"
        >
          <span className="inline-flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#0F5C5C]" />
            Radar IA (2026–2030) y Micro-Reto de 7 días
          </span>
          {showRadar ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showRadar && (
          <div className="space-y-3 rounded-xl border border-[#E4DED4] bg-white p-3.5 text-xs leading-relaxed text-[#4A5A68]">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
              Contexto complementario (WEF 2025 · OIT · OCDE) — separado del CSV oficial
            </p>
            <div>
              <p className="font-semibold text-[#16202A]">Qué tareas ya transforma o automatiza la IA:</p>
              <ul className="mt-1 list-disc pl-4">
                {ruta.radarIa.automatiza.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-[#0F5C5C]">Habilidades humanas que ganan valor:</p>
              <ul className="mt-1 list-disc pl-4">
                {ruta.radarIa.habilidadesHumanas.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-[#FAF8F4] p-3">
              <p className="font-bold text-[#16202A]">
                Micro-reto gratis ({ruta.radarIa.microReto7Dias.duracionHoras}):{" "}
                {ruta.radarIa.microReto7Dias.titulo}
              </p>
              <p className="mt-1">{ruta.radarIa.microReto7Dias.pasos}</p>
              <p className="mt-1.5 text-[#0F5C5C]">
                <strong>Prueba de criterio vs. IA:</strong>{" "}
                {ruta.radarIa.microReto7Dias.pruebaCriterioIa}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowAudit((v) => !v)}
          aria-expanded={showAudit}
          className="flex w-full items-center justify-between rounded-xl border border-[#E4DED4] bg-white px-3.5 py-2 text-left text-xs font-medium text-[#4A5A68] hover:border-[#0F5C5C] hover:text-[#16202A]"
        >
          <span>Ver trazabilidad auditable ({ruta.puntajeAuditable.total}/100 pts internos)</span>
          {showAudit ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showAudit && (
          <div className="space-y-2 rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-3 text-xs text-[#4A5A68]">
            <ul className="space-y-1">
              {ruta.trazabilidad.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
            <div className="border-t border-[#E4DED4] pt-2">
              <p className="font-semibold text-[#16202A]">Checklist honesto antes de postular:</p>
              <ul className="mt-1 space-y-1">
                {ruta.rutaModular.checklistConvalidacion.map((chk) => (
                  <li key={chk}>✓ {chk}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
