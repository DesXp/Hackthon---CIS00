"use client";

import React, { useMemo, useRef, useState } from "react";
import { domToPng } from "modern-screenshot";
import { toast } from "sonner";
import {
  Check,
  Copy,
  ImageDown,
  Printer,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { getCareerCostInfo, getPlanTheme } from "@/lib/career-ui-meta";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FamilySimulatorProps {
  result: OrientarResponse;
  onShareAction?: () => void;
}

const MUDANZA_REF_SOLES = 1260;

const QUICK_PARENT_CHIPS = ["técnica", "SUNEDU", "Beca 18", "cambiar", "dinero"];

export function FamilySimulator({ result, onShareAction }: FamilySimulatorProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [simBudget, setSimBudget] = useState<number>(
    result.resumenPerfil.presupuestoMensual
  );
  const [requiresRelocation, setRequiresRelocation] = useState<boolean>(
    result.resumenPerfil.ciudad !== "Lima"
  );
  const [usePublicOrBeca, setUsePublicOrBeca] = useState<boolean>(false);
  const [faqQuery, setFaqQuery] = useState<string>("");
  const [copiedWa, setCopiedWa] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);

  const modoFamilia = result.modoFamilia;

  const extraFaqs = useMemo(
    () => [
      {
        fraseComun:
          "¿Cómo verifico que la universidad o instituto esté licenciado por SUNEDU o MINEDU?",
        miedoProtector:
          "Temor a invertir años y dinero en una institución sin respaldo oficial.",
        respuestaConDatos:
          "Antes de pagar matrícula, busca el nombre exacto de la universidad en el portal oficial de SUNEDU (tuni.pe) o el registro de institutos licenciados del MINEDU.",
      },
      {
        fraseComun: "¿Cómo funciona Beca 18 o una carrera pública gratuita (S/ 0)?",
        miedoProtector:
          "Sentir que el presupuesto en casa limita las opciones de estudio.",
        respuestaConDatos:
          "33 de las 40 carreras del catálogo existen en universidades o institutos públicos gratuitos (S/ 0 de pensión). Además, Beca 18 de PRONABEC cubre estudios y manutención mensual referencial (~S/ 1,260/mes).",
      },
    ],
    []
  );

  const filteredFaqs = useMemo(() => {
    const base = [...(modoFamilia?.traductorObjeciones ?? []), ...extraFaqs];
    const q = faqQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (item) =>
        item.fraseComun.toLowerCase().includes(q) ||
        item.miedoProtector.toLowerCase().includes(q) ||
        item.respuestaConDatos.toLowerCase().includes(q)
    );
  }, [modoFamilia, extraFaqs, faqQuery]);

  if (!modoFamilia) return null;

  async function handleCopyWhatsapp() {
    if (!modoFamilia) return;
    try {
      await navigator.clipboard.writeText(modoFamilia.mensajeWhatsapp);
      setCopiedWa(true);
      toast.success("Resumen copiado y listo para pegar en WhatsApp.");
      onShareAction?.();
      setTimeout(() => setCopiedWa(false), 2600);
    } catch {
      toast.error("No se pudo copiar automáticamente.");
    }
  }

  async function handleExportPng() {
    if (!sheetRef.current) return;
    setExportingPng(true);
    try {
      const dataUrl = await domToPng(sheetRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = "rumbo-guia-familia.png";
      link.href = dataUrl;
      link.click();
      toast.success("Guía familiar descargada como imagen PNG.");
      onShareAction?.();
    } catch {
      toast.error("No se pudo crear la imagen. Usa Imprimir / PDF.");
    } finally {
      setExportingPng(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Simulador interactivo de presupuesto familiar */}
      <Card className="no-print">
        <CardContent className="space-y-6 p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-2xl font-extrabold text-[#0F172A]">
                <SlidersHorizontal
                  className="h-6 w-6 text-[#0B1B3A]"
                  aria-hidden="true"
                />
                <span>Simulador de presupuesto en casa</span>
              </h3>
              <p className="mt-1 text-base text-[#475569]">
                Mueve los controles para ver cuánto costaría cada opción al mes y en total.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 rounded-2xl bg-[#F8FAFC] p-5 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="sim-budget-range"
                className="flex items-center justify-between text-base font-bold text-[#0F172A]"
              >
                <span>Presupuesto mensual</span>
                <span className="tabular-nums text-[#15803D]">
                  S/ {simBudget.toLocaleString("es-PE")}/mes
                </span>
              </label>
              <input
                id="sim-budget-range"
                type="range"
                min={0}
                max={2800}
                step={100}
                value={simBudget}
                onChange={(e) => setSimBudget(Number(e.target.value))}
                className="mt-3 h-2 w-full cursor-pointer accent-[#16A34A]"
              />
              <div className="mt-1.5 flex justify-between text-sm tabular-nums text-[#475569]">
                <span>S/ 0</span>
                <span>S/ 1,400</span>
                <span>S/ 2,800</span>
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3.5 md:col-span-7 md:border-l md:border-[#E2E8F0] md:pl-5">
              <label
                htmlFor="sim-public-beca"
                className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-[#0F172A]"
              >
                <input
                  id="sim-public-beca"
                  type="checkbox"
                  checked={usePublicOrBeca}
                  onChange={(e) => setUsePublicOrBeca(e.target.checked)}
                  className="h-5 w-5 shrink-0 rounded accent-[#16A34A]"
                />
                <span>
                  Priorizar <strong>opción pública gratuita (S/ 0)</strong> o Beca 18 cuando exista.
                </span>
              </label>

              <label
                htmlFor="sim-relocation"
                className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-[#0F172A]"
              >
                <input
                  id="sim-relocation"
                  type="checkbox"
                  checked={requiresRelocation}
                  onChange={(e) => setRequiresRelocation(e.target.checked)}
                  className="h-5 w-5 shrink-0 rounded accent-[#F25C1F]"
                />
                <span>
                  Incluir <strong>mudanza a otra ciudad</strong> (
                  <span className="font-bold tabular-nums">
                    +S/ {MUDANZA_REF_SOLES.toLocaleString("es-PE")}/mes
                  </span>
                  ).
                </span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {result.rutas.map((r) => {
              const c = r.datosOficialesCsv;
              const theme = getPlanTheme(r.rol);
              const hasPublic = c.pension_mensual_min_soles_ref === 0;
              const monthlyTuition =
                usePublicOrBeca && hasPublic
                  ? 0
                  : hasPublic
                    ? Math.round(c.pension_mensual_max_soles_ref * 0.45)
                    : c.pension_mensual_min_soles_ref;
              const totalMonthly =
                monthlyTuition + (requiresRelocation ? MUDANZA_REF_SOLES : 0);
              const totalCareerEstimate = totalMonthly * 10 * c.duracion_anios;
              const fitsBudget = totalMonthly <= simBudget;

              return (
                <div
                  key={r.carreraId}
                  className="rounded-2xl bg-[#F8FAFC] p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge
                      variant={
                        theme.key === "A"
                          ? "solidBrand"
                          : theme.key === "B"
                            ? "solidSuccess"
                            : "solidAccent"
                      }
                    >
                      {theme.shortTitle}
                    </Badge>
                    <span className="text-sm font-semibold tabular-nums text-[#475569]">
                      {c.duracion_anios} años
                    </span>
                  </div>

                  <p className="mt-3 text-base font-extrabold text-[#0F172A]">
                    {c.nombre}
                  </p>

                  <p className="mt-2 text-2xl font-extrabold tabular-nums text-[#0B1B3A]">
                    S/ {totalMonthly.toLocaleString("es-PE")}/mes
                  </p>

                  <p
                    className={`mt-1 text-sm font-bold ${
                      fitsBudget ? "text-[#15803D]" : "text-[#B83B0B]"
                    }`}
                  >
                    {fitsBudget
                      ? "Calza con tu presupuesto"
                      : "Conviene evaluar beca o opción pública"}
                  </p>

                  <p className="mt-2 text-sm tabular-nums text-[#475569]">
                    Total estimado ({c.duracion_anios} años):{" "}
                    <strong className="text-[#0F172A]">
                      S/ {totalCareerEstimate.toLocaleString("es-PE")}
                    </strong>
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Hoja exportable / imprimible para conversar en casa */}
      <Card ref={sheetRef} className="print-only-clean">
        <CardContent className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div>
              <h3 className="text-2xl font-extrabold text-[#0F172A]">
                Guía de 1 página para conversar en casa
              </h3>
              <p className="mt-1 text-base text-[#475569]">
                Compártela por WhatsApp o guárdala para leerla juntos con calma.
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2.5">
              <Button variant="success" size="sm" onClick={handleCopyWhatsapp}>
                {copiedWa ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedWa ? "Copiado" : "WhatsApp"}</span>
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={exportingPng}
                onClick={handleExportPng}
              >
                <ImageDown className="h-4 w-4" aria-hidden="true" />
                <span>{exportingPng ? "Creando imagen..." : "Guardar PNG"}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onShareAction?.();
                  window.print();
                }}
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Imprimir / PDF</span>
              </Button>
            </div>
          </div>

          <p className="text-base leading-relaxed text-[#0F172A]">
            {modoFamilia.resumenPadres}
          </p>

          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="bg-[#F8FAFC] text-[#475569]">
                <tr>
                  <th className="px-4 py-3 font-bold">Opción</th>
                  <th className="px-4 py-3 font-bold">Duración</th>
                  <th className="px-4 py-3 font-bold">Costo mensual</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {result.rutas.map((r) => {
                  const cost = getCareerCostInfo(
                    r.datosOficialesCsv.pension_mensual_min_soles_ref,
                    r.datosOficialesCsv.pension_mensual_max_soles_ref
                  );
                  return (
                    <tr key={r.carreraId}>
                      <td className="px-4 py-3 font-bold text-[#0F172A]">
                        {r.datosOficialesCsv.nombre}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#0F172A]">
                        {r.datosOficialesCsv.duracion_anios} años
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#475569]">
                        {cost.tableText}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl bg-[#F8FAFC] p-5 text-base leading-relaxed text-[#0F172A]">
            <strong>Gastos reales a considerar:</strong> {modoFamilia.alertaCostosOcultos}
          </div>

          {/* Acordeones limpios para padres (dinámica + dudas frecuentes + acuerdo) */}
          <Accordion type="multiple" defaultValue={["dudas"]} className="space-y-3">
            <AccordionItem value="dinamica">
              <AccordionTrigger>
                Dinámica de 15 minutos: Miedos vs. Sueños
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {modoFamilia.dinamica15Min.map((d) => (
                    <div key={d.paso} className="rounded-xl bg-[#F8FAFC] p-4">
                      <p className="font-bold text-[#0B1B3A]">{d.titulo}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                        {d.instruccion}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="dudas">
              <AccordionTrigger>
                Preguntas frecuentes para padres y madres
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="no-print space-y-3">
                  <div className="relative">
                    <label htmlFor="parent-faq-search" className="sr-only">
                      Buscar preguntas frecuentes para familias
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#475569]"
                      aria-hidden="true"
                    />
                    <input
                      id="parent-faq-search"
                      type="text"
                      value={faqQuery}
                      onChange={(e) => setFaqQuery(e.target.value)}
                      placeholder="Busca una duda (ej. técnica, SUNEDU, Beca 18)..."
                      className="min-h-12 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] py-2.5 pr-4 pl-11 text-base text-[#0F172A] focus:border-[#0B1B3A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {QUICK_PARENT_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => setFaqQuery(faqQuery === chip ? "" : chip)}
                        className={`min-h-10 cursor-pointer rounded-full px-3.5 py-1 text-sm font-bold transition-colors ${
                          faqQuery === chip
                            ? "bg-[#0B1B3A] text-white"
                            : "bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A]"
                        }`}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredFaqs.map((o) => (
                    <div key={o.fraseComun} className="rounded-2xl bg-[#F8FAFC] p-4">
                      <p className="text-base font-bold text-[#0F172A]">{o.fraseComun}</p>
                      <p className="mt-1.5 text-sm text-[#475569]">
                        <strong>Qué suele preocupar detrás:</strong> {o.miedoProtector}
                      </p>
                      <p className="mt-1.5 text-base font-medium text-[#15803D]">
                        {o.respuestaConDatos}
                      </p>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="acuerdo">
              <AccordionTrigger>
                Acuerdo de revisión temprana y preguntas para entrevistas
              </AccordionTrigger>
              <AccordionContent className="space-y-4">
                <div className="rounded-xl bg-[#F0FDF4] p-4 text-base text-[#0F172A]">
                  <p className="font-bold text-[#15803D]">
                    Acuerdo sin culpa al terminar el 1.er o 2.° ciclo
                  </p>
                  <p className="mt-1.5 leading-relaxed">{modoFamilia.clausulaRevision}</p>
                </div>

                <div>
                  <p className="font-bold text-[#0F172A]">
                    5 preguntas útiles para conversar con 2 personas que ya trabajen en el rubro:
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-base text-[#475569]">
                    {modoFamilia.preguntasEntrevista.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
