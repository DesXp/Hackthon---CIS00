"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  HeartHandshake,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { formatPension, RouteCard } from "./RouteCard";

interface ResultsViewProps {
  result: OrientarResponse;
  onRestart: () => void;
}

type ResultTab = "rutas" | "alivio" | "familia";

export function ResultsView({ result, onRestart }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>("rutas");
  const [copiedWa, setCopiedWa] = useState(false);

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

      {activeTab === "rutas" && (
        <div className="space-y-6">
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

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {result.rutas.map((ruta) => (
              <RouteCard key={ruta.carreraId} ruta={ruta} />
            ))}
          </div>
        </div>
      )}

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

          <div className="rounded-xl border border-[#C86432]/30 bg-[#FDF1EA]/70 p-4 text-xs leading-relaxed text-[#4A3224]">
            <strong>Realismo financiero:</strong> {result.modoFamilia.alertaCostosOcultos}
          </div>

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
