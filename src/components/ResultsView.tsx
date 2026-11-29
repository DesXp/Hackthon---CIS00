"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Cpu,
  HeartHandshake,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import type { OrientarResponse, RutaRecomendada } from "@/lib/schemas";

interface ResultsViewProps {
  result: OrientarResponse;
  onRestart: () => void;
}

type ResultTab = "rutas" | "alivio" | "familia";

function formatPension(min: number, max: number): string {
  if (min === 0) return `S/ 0 (pública) – S/ ${max.toLocaleString("es-PE")}/mes`;
  return `S/ ${min.toLocaleString("es-PE")} – S/ ${max.toLocaleString("es-PE")}/mes`;
}

function RouteCard({ ruta }: { ruta: RutaRecomendada }) {
  const [showRadar, setShowRadar] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const c = ruta.datosOficialesCsv;
  const isTech = c.tipo === "Programa técnico";
  const hasPublic = c.pension_mensual_min_soles_ref === 0;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#E4DED4] bg-white p-5 shadow-xs transition-shadow hover:shadow-md sm:p-6">
      <div>
        {/* Cabecera limpia de la ruta */}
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

        {/* Datos oficiales directos del CSV */}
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

        {/* Explicación transparente en lenguaje simple */}
        <div className="mt-4 rounded-xl bg-[#FAF8F4] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#0F5C5C]">
            Por qué encaja contigo
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#16202A]">{ruta.porQueEncaja}</p>
        </div>

        {/* Día real + datos duros del CSV */}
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

        {/* Alerta honesta + Paso WOOP */}
        <div className="mt-4 rounded-xl border border-[#C86432]/25 bg-[#FDF1EA]/65 p-3 text-xs leading-relaxed text-[#4A3224]">
          <strong>Para tener en cuenta:</strong> {ruta.alertaRealidad}
        </div>

        <div className="mt-3 rounded-xl border border-[#246B4C]/25 bg-[#E9F5EF]/65 p-3 text-xs leading-relaxed text-[#1E3B2E]">
          <strong>Tu paso WOOP esta semana:</strong> {ruta.pasoWoop}
        </div>

        {/* Ruta modular si aplica */}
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

      {/* Controles desplegables: Radar IA + Explicabilidad auditable */}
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

export function ResultsView({ result, onRestart }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("rutas");
  const [copiedWa, setCopiedWa] = useState(false);

  // Vista de Circuit-Breaker Determinista de Crisis Emocional
  if (result.estado === "crisis_derivacion" && result.crisisCard) {
    return (
      <section
        aria-label="Apoyo humano prioritario"
        className="mx-auto max-w-2xl rounded-2xl border border-[#C86432]/40 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#C86432]" />
          <div>
            <h2 className="text-xl font-bold text-[#16202A]">{result.crisisCard.titulo}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5A68]">
              {result.crisisCard.mensaje}
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {result.crisisCard.lineasAyuda.map((l) => (
            <div key={l.nombre} className="rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-4">
              <p className="text-sm font-bold text-[#0F5C5C]">{l.nombre}</p>
              <p className="mt-0.5 text-sm font-semibold text-[#16202A]">{l.contacto}</p>
              <p className="mt-1 text-xs text-[#4A5A68]">{l.detalle}</p>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-[#64748B]">{result.crisisCard.notaPrivacidad}</p>

        <button
          type="button"
          onClick={onRestart}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#D5CEC3] bg-white px-4 py-2 text-sm font-semibold text-[#16202A] hover:bg-[#FAF8F4]"
        >
          <RotateCcw className="h-4 w-4" />
          Volver al inicio
        </button>
      </section>
    );
  }

  async function handleCopyWhatsapp() {
    if (!result.modoFamilia) return;
    try {
      await navigator.clipboard.writeText(result.modoFamilia.mensajeWhatsapp);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2600);
    } catch {
      setCopiedWa(false);
    }
  }

  const providerLabel: Record<OrientarResponse["proveedorUsado"], string> = {
    gemini: "Motor Neuro-Simbólico + Gemini",
    groq: "Motor Neuro-Simbólico + Groq",
    openrouter: "Motor Neuro-Simbólico + OpenRouter",
    determinista: "Motor Determinista Local (100% CSV)",
    circuit_breaker: "Protocolo de Seguridad",
  };

  return (
    <section aria-label="Resultados de orientación vocacional" className="space-y-6">
      {/* Cabecera de resultados + avisos transparentes */}
      <div className="rounded-2xl border border-[#E4DED4] bg-white p-5 sm:p-6 print-only-clean">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md bg-[#E6F2F1] px-2.5 py-1 font-semibold text-[#0F5C5C]">
              {providerLabel[result.proveedorUsado]}
            </span>
            {result.resumenPerfil.perfilDemoCargado && (
              <span className="rounded-md bg-[#F2EFE9] px-2.5 py-1 font-semibold text-[#16202A]">
                Perfil ficticio {result.resumenPerfil.perfilDemoCargado}
              </span>
            )}
            <span className="text-[#64748B]">
              {result.resumenPerfil.ciudad} · Presupuesto S/ {result.resumenPerfil.presupuestoMensual}/mes
            </span>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="no-print inline-flex items-center gap-1.5 rounded-xl border border-[#D5CEC3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#16202A] hover:bg-[#FAF8F4]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Nueva exploración
          </button>
        </div>

        <h2 className="mt-3 text-xl font-bold text-[#16202A] sm:text-2xl">
          3 caminos reversibles para explorar con calma
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5A68]">
          {result.introduccionEmpatica}
        </p>

        {result.resumenPerfil.ejesEtiquetas.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#16202A]">Señales dominantes:</span>
            {result.resumenPerfil.ejesEtiquetas.map((e) => (
              <span
                key={e}
                className="rounded-full border border-[#E4DED4] bg-[#FAF8F4] px-2.5 py-0.5 font-medium text-[#16202A]"
              >
                {e}
              </span>
            ))}
          </div>
        )}

        {result.piiRedactado && result.avisoPii && (
          <div className="mt-3 rounded-xl border border-[#246B4C]/30 bg-[#E9F5EF] px-3.5 py-2 text-xs text-[#1E3B2E]">
            {result.avisoPii}
          </div>
        )}

        {result.resumenPerfil.senialVocacionPrestada && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#C86432]/30 bg-[#FDF1EA] px-3.5 py-2.5 text-xs text-[#4A3224]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#C86432]" />
            <span>
              <strong>Detectamos posible presión externa en tu elección:</strong> priorizamos tus fortalezas reales y preparamos argumentos respetuosos con datos oficiales en la pestaña{" "}
              <strong>Modo Familia</strong>.
            </span>
          </div>
        )}
      </div>

      {/* Navegación por pestañas */}
      <div
        role="tablist"
        aria-label="Secciones de resultados"
        className="no-print flex flex-wrap gap-2 border-b border-[#E4DED4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "rutas"}
          onClick={() => setActiveTab("rutas")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "rutas"
              ? "bg-[#0F5C5C] text-white"
              : "bg-white text-[#4A5A68] hover:bg-[#F2EFE9]"
          }`}
        >
          <Sparkles className="h-4 w-4" />
          3 Rutas Reversibles
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "alivio"}
          onClick={() => setActiveTab("alivio")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "alivio"
              ? "bg-[#0F5C5C] text-white"
              : "bg-white text-[#4A5A68] hover:bg-[#F2EFE9]"
          }`}
        >
          <HeartHandshake className="h-4 w-4" />
          Alivio de Preocupación
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "familia"}
          onClick={() => setActiveTab("familia")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
            activeTab === "familia"
              ? "bg-[#0F5C5C] text-white"
              : "bg-white text-[#4A5A68] hover:bg-[#F2EFE9]"
          }`}
        >
          <Users className="h-4 w-4" />
          Modo Familia (1 página)
        </button>
      </div>

      {/* TAB 1: 3 RUTAS + LÍNEA DE TIEMPO 3 vs 5-7 AÑOS */}
      {activeTab === "rutas" && (
        <div className="space-y-6">
          {/* Línea de Tiempo Comparativa (3 vs 5-7 años) */}
          <div className="rounded-2xl border border-[#E4DED4] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#16202A]">
                Línea de tiempo comparativa (duración oficial del CSV)
              </h3>
              <span className="text-xs text-[#64748B]">
                Ruta técnica: entrada rápida al año 3 · Universitaria: 5 a 7 años
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {result.rutas.map((r) => {
                const years = r.datosOficialesCsv.duracion_anios;
                const widthPct = Math.round((years / 7) * 100);
                const isTech = r.datosOficialesCsv.tipo === "Programa técnico";
                return (
                  <div key={r.carreraId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#16202A]">
                        {r.datosOficialesCsv.nombre}
                      </span>
                      <span className="text-[#4A5A68]">
                        {years} años ·{" "}
                        {r.datosOficialesCsv.pension_mensual_min_soles_ref === 0
                          ? "Pública S/ 0 disponible"
                          : `Desde S/ ${r.datosOficialesCsv.pension_mensual_min_soles_ref}/mes`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#F2EFE9]">
                      <div
                        className={`h-full rounded-full ${
                          isTech ? "bg-[#C86432]" : "bg-[#0F5C5C]"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Tarjetas de Rutas */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {result.rutas.map((ruta) => (
              <RouteCard key={ruta.carreraId} ruta={ruta} />
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ALIVIO DE PREOCUPACIÓN */}
      {activeTab === "alivio" && result.alivioPreocupacion && (
        <div className="rounded-2xl border border-[#E4DED4] bg-white p-6 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
            Módulo Alivio de Preocupación · Evidencia verificada de Perú
          </p>
          <h3 className="mt-1.5 text-xl font-bold text-[#16202A] sm:text-2xl">
            {result.alivioPreocupacion.titulo}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#4A5A68]">
            {result.alivioPreocupacion.validacion}
          </p>

          <div className="mt-5 rounded-xl border border-[#0F5C5C]/20 bg-[#E6F2F1]/55 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
              Lo que muestran los datos reales
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[#16202A]">
              {result.alivioPreocupacion.datosVerificados}
            </p>
            <p className="mt-2 text-[11px] font-medium text-[#4A5A68]">
              Fuentes: {result.alivioPreocupacion.fuente}
            </p>
          </div>

          <div className="mt-4 rounded-xl border border-[#246B4C]/25 bg-[#E9F5EF]/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#246B4C]">
              Acción concreta sin gastar un sol
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[#16202A]">
              {result.alivioPreocupacion.accionConcreta}
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: MODO FAMILIA (1 PÁGINA IMPRIMIBLE / WHATSAPP) */}
      {activeTab === "familia" && result.modoFamilia && (
        <div className="space-y-5 rounded-2xl border border-[#E4DED4] bg-white p-6 sm:p-7 print-only-clean">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE7DF] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[#0F5C5C]">
                Ficha Modo Familia · 1 página para conversar en casa
              </p>
              <h3 className="mt-1 text-xl font-bold text-[#16202A]">
                Resumen claro para mamá, papá o hermanos mayores
              </h3>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyWhatsapp}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#246B4C] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1B533B]"
              >
                {copiedWa ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedWa ? "Copiado para WhatsApp" : "Copiar para WhatsApp"}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D5CEC3] bg-white px-3.5 py-2 text-xs font-semibold text-[#16202A] hover:bg-[#FAF8F4]"
              >
                <Printer className="h-3.5 w-3.5" />
                Imprimir / PDF
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#16202A]">
            {result.modoFamilia.resumenPadres}
          </p>

          {/* Matriz comparativa de 3 rutas */}
          <div className="overflow-x-auto rounded-xl border border-[#E4DED4]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F4] text-[#4A5A68]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Ruta</th>
                  <th className="px-3.5 py-2.5 font-semibold">Duración</th>
                  <th className="px-3.5 py-2.5 font-semibold">Pensión ref. (CSV)</th>
                  <th className="px-3.5 py-2.5 font-semibold">Salidas laborales</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE7DF]">
                {result.rutas.map((r) => (
                  <tr key={r.carreraId}>
                    <td className="px-3.5 py-2.5 font-semibold text-[#16202A]">
                      {r.datosOficialesCsv.nombre}
                      <span className="block text-[11px] font-normal text-[#64748B]">
                        {r.datosOficialesCsv.tipo}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-[#16202A]">
                      {r.datosOficialesCsv.duracion_anios} años
                    </td>
                    <td className="px-3.5 py-2.5 text-[#16202A]">
                      {formatPension(
                        r.datosOficialesCsv.pension_mensual_min_soles_ref,
                        r.datosOficialesCsv.pension_mensual_max_soles_ref
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#4A5A68]">
                      {r.datosOficialesCsv.salidas_laborales.join(", ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Alerta de costos ocultos */}
          <div className="rounded-xl border border-[#C86432]/30 bg-[#FDF1EA]/70 p-4 text-xs leading-relaxed text-[#4A3224]">
            <strong>Realismo financiero:</strong> {result.modoFamilia.alertaCostosOcultos}
          </div>

          {/* Dinámica de 15 minutos */}
          <div>
            <h4 className="text-sm font-bold text-[#16202A]">
              Dinámica familiar de 15 minutos: “Mapa de Miedos vs. Sueños”
            </h4>
            <div className="mt-2.5 grid grid-cols-1 gap-3 md:grid-cols-3">
              {result.modoFamilia.dinamica15Min.map((d) => (
                <div key={d.paso} className="rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-3.5">
                  <p className="text-xs font-bold text-[#0F5C5C]">{d.titulo}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A5A68]">{d.instruccion}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Traductor de objeciones */}
          <div>
            <h4 className="text-sm font-bold text-[#16202A]">
              Traductor de objeciones (del miedo protector a los datos)
            </h4>
            <div className="mt-2.5 space-y-2.5">
              {result.modoFamilia.traductorObjeciones.map((o) => (
                <div key={o.fraseComun} className="rounded-xl border border-[#E4DED4] p-3.5 text-xs">
                  <p className="font-bold text-[#16202A]">{o.fraseComun}</p>
                  <p className="mt-1 text-[#64748B]">
                    <strong>Lo que suele haber detrás:</strong> {o.miedoProtector}
                  </p>
                  <p className="mt-1 text-[#0F5C5C]">
                    <strong>Con datos reales:</strong> {o.respuestaConDatos}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Cláusula de Revisión Temprana + 5 preguntas de entrevista */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-[#246B4C]/30 bg-[#E9F5EF]/60 p-4 text-xs leading-relaxed text-[#1E3B2E]">
              <p className="font-bold text-[#246B4C]">Cláusula de Revisión Temprana sin Culpa</p>
              <p className="mt-1.5">{result.modoFamilia.clausulaRevision}</p>
            </div>
            <div className="rounded-xl border border-[#E4DED4] bg-[#FAF8F4] p-4 text-xs leading-relaxed text-[#4A5A68]">
              <p className="font-bold text-[#16202A]">
                Reto en familia: 5 preguntas para entrevistar a 2 personas del rubro
              </p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4">
                {result.modoFamilia.preguntasEntrevista.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Puente humano y transparencia ética */}
      <div className="rounded-2xl border border-[#E4DED4] bg-[#FAF8F4] p-5 text-xs leading-relaxed text-[#4A5A68]">
        <div className="flex items-center gap-2 font-bold text-[#16202A]">
          <BookOpen className="h-4 w-4 text-[#0F5C5C]" />
          <span>{result.puenteHumano.titulo}</span>
        </div>
        <ul className="mt-2 space-y-1">
          {result.puenteHumano.recursos.map((r) => (
            <li key={r}>• {r}</li>
          ))}
        </ul>
        <p className="mt-3 border-t border-[#E4DED4] pt-2.5 text-[11px] text-[#64748B]">
          {result.avisoEtico}
        </p>
      </div>
    </section>
  );
}
