"use client";

import React, { useMemo, useState } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  Globe2,
  GraduationCap,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import type { CatalogExplorerItem } from "@/components/CareerExplorerPanel";
import { getAreaVisualTheme } from "@/lib/career-area-theme";
import { getCareerMarketContext } from "@/lib/career-market-meta";
import {
  buildCareerWhatsappUrl,
  downloadCareerSheetPdf,
} from "@/lib/career-sheet-export";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
} from "@/lib/career-ui-meta";
import {
  buildCompetencyRadarData,
  buildRealityRadarData,
} from "@/lib/compare-metrics";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";
import { Button } from "@/components/ui/button";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";

interface CatalogCareerDetailProps {
  item: CatalogExplorerItem;
  isComparing: boolean;
  onToggleCompare: (id: string) => void;
  onStartGuided: () => void;
  onClose?: () => void;
}

function getAiMeterConfig(nivel: CatalogExplorerItem["nivelTransformacion"]) {
  switch (nivel) {
    case "alta":
      return {
        label: "Alta transformación con IA",
        positionPct: 82,
        toneText: "text-[#B83B0B]",
        markerBg: "bg-[#F25C1F]",
      };
    case "media-alta":
      return {
        label: "Transformación media-alta",
        positionPct: 65,
        toneText: "text-[#0B1B3A]",
        markerBg: "bg-[#0B1B3A]",
      };
    case "media":
      return {
        label: "Transformación moderada",
        positionPct: 45,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
      };
    default:
      return {
        label: "Alta ventaja presencial",
        positionPct: 24,
        toneText: "text-[#15803D]",
        markerBg: "bg-[#16A34A]",
      };
  }
}

export function CatalogCareerDetail({
  item,
  isComparing,
  onToggleCompare,
  onStartGuided,
  onClose,
}: CatalogCareerDetailProps) {
  const [radarTab, setRadarTab] = useState<"realidad" | "competencias">(
    "realidad"
  );
  const [waOpen, setWaOpen] = useState(false);
  const [waPhone, setWaPhone] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);
  const c = item.career;
  const theme = getAreaVisualTheme(c.area);
  const market = getCareerMarketContext(c);
  const aiMeter = getAiMeterConfig(item.nivelTransformacion);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(c.id);

  const radarData = useMemo(
    () =>
      radarTab === "realidad"
        ? buildRealityRadarData([item])
        : buildCompetencyRadarData([item]),
    [item, radarTab]
  );

  function handleAskRumbo() {
    onClose?.();
    dispatchAskCareer({
      careerId: c.id,
      careerName: c.nombre,
      careerArea: c.area,
    });
  }

  async function handleDownloadPdf() {
    if (exportingPdf) return;
    setExportingPdf(true);
    try {
      const filename = await downloadCareerSheetPdf(item);
      toast.success(`PDF descargado: ${filename}`);
    } catch {
      toast.error("No se pudo generar el PDF en este momento.");
    } finally {
      setExportingPdf(false);
    }
  }

  function handleSendWhatsapp(e?: React.FormEvent) {
    e?.preventDefault();
    const digits = waPhone.replace(/\D/g, "");
    if (
      digits.length > 0 &&
      digits.length !== 9 &&
      !(digits.length === 11 && digits.startsWith("51"))
    ) {
      toast.info(
        "Ingresa un celular peruano de 9 dígitos (ej. 987654321) o déjalo vacío para elegir el chat en WhatsApp."
      );
      return;
    }
    const url = buildCareerWhatsappUrl(item, waPhone);
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Abriendo WhatsApp con la ficha lista para enviar.");
  }

  return (
    <div
      aria-label={`Detalle completo de ${c.nombre}`}
      className="overflow-hidden rounded-[20px] bg-white"
    >
      {/* Cabecera compacta coloreada edge-to-edge */}
      <div className={`${theme.headerBg} px-5 py-4 text-white sm:px-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 pr-14">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white">
              <CareerAreaIcon area={c.area} className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-white/80">
                {c.area} · {c.tipo}
              </p>
              <h3 className="text-xl font-extrabold leading-tight text-white sm:text-2xl">
                {c.nombre}
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-white/30 bg-white/12 px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-white/25 disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{exportingPdf ? "Generando..." : "Descargar PDF"}</span>
            </button>
            <button
              type="button"
              aria-expanded={waOpen}
              onClick={() => setWaOpen((v) => !v)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                waOpen
                  ? "border-[#86EFAC] bg-[#16A34A] text-white"
                  : "border-[#86EFAC]/45 bg-[#15803D] text-white hover:bg-[#16A34A]"
              }`}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleAskRumbo}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[#5EEAD4]/50 bg-[#0F766E] px-3 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-[#115E59]"
            >
              <MessageCircle className="h-4 w-4 text-[#99F6E4]" aria-hidden="true" />
              <span>Preguntar a Rumbo IA</span>
            </button>
            <button
              type="button"
              aria-pressed={isComparing}
              onClick={() => onToggleCompare(c.id)}
              className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-extrabold transition-colors ${
                isComparing
                  ? "border-[#16A34A] bg-[#16A34A] text-white"
                  : "border-white/30 bg-white/12 text-white hover:bg-white/25"
              }`}
            >
              {isComparing ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>En comparador</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Comparar</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Panel desplegable 100% en navegador para enviar la ficha por WhatsApp */}
        {waOpen && (
          <form
            onSubmit={handleSendWhatsapp}
            className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="wa-career-phone" className="text-xs font-bold text-white">
                Enviar ficha por WhatsApp:
              </label>
              <input
                id="wa-career-phone"
                type="tel"
                inputMode="numeric"
                maxLength={12}
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="Celular Perú opcional (9XXXXXXXX)"
                className="min-h-9 w-56 rounded-lg border border-white/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A] placeholder:text-[#475569] focus:border-[#86EFAC] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1 text-xs font-extrabold text-white transition-colors hover:bg-[#15803D]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Abrir WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={exportingPdf}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-white/30 bg-white/15 px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-white/25"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Descargar PDF para adjuntar</span>
              </button>
            </div>
            <p className="text-xs text-white/80">
              Privacidad: abre tu WhatsApp directo sin guardar ni enviar tu número a servidores.
            </p>
          </form>
        )}

        {/* 4 KPIs compactos en una sola franja */}
        <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Duración</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {c.duracion_anios} años
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Costo ref.</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {cost.chipText}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="text-xs font-semibold text-white/80">
              Ingreso inicial*
            </span>
            <p className="mt-0.5 text-sm font-extrabold tabular-nums text-white">
              {salary.label}
            </p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
              <TrendingUp className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
              <span>Señal 2030</span>
            </span>
            <p className="mt-0.5 text-sm font-extrabold text-[#86EFAC]">
              {market.senialCorta2030}
            </p>
          </div>
        </div>
      </div>

      {/* Cuerpo Bento de 3 columnas (todo visible en un solo pantallazo en escritorio) */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:p-5 md:grid-cols-2 xl:grid-cols-12">
        {/* COLUMNA 1 (4 cols): Día real + Mapa Radar individual */}
        <div className="flex flex-col gap-3.5 xl:col-span-4">
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Un día real en esta carrera
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
              {cleanUiCopy(item.diaReal || c.salidas_laborales.join(" · "))}
            </p>
            <p className="mt-2 border-t border-[#E2E8F0] pt-2 text-xs text-[#475569]">
              <strong className="text-[#0B1B3A]">Mientras estudias:</strong>{" "}
              {market.oportunidadesEstudiando}
            </p>
          </section>

          {/* Mapa Radar de la carrera (Realidad laboral / Competencias) */}
          <section className="flex flex-1 flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Mapa radar</span>
                </h4>
                <div
                  role="tablist"
                  aria-label="Vista del mapa radar"
                  className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={radarTab === "realidad"}
                    onClick={() => setRadarTab("realidad")}
                    className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-bold transition-colors ${
                      radarTab === "realidad"
                        ? "bg-[#0B1B3A] text-white"
                        : "text-[#475569] hover:text-[#0B1B3A]"
                    }`}
                  >
                    Realidad
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={radarTab === "competencias"}
                    onClick={() => setRadarTab("competencias")}
                    className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-bold transition-colors ${
                      radarTab === "competencias"
                        ? "bg-[#0B1B3A] text-white"
                        : "text-[#475569] hover:text-[#0B1B3A]"
                    }`}
                  >
                    Perfil
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                {radarTab === "realidad"
                  ? "Fortalezas laborales en 6 ejes (escala 1–5)."
                  : "Competencias que más pide esta carrera (1–5)."}
              </p>
            </div>

            <div className="mt-1 h-[205px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="68%">
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis
                    dataKey="eje"
                    tick={{ fill: "#0F172A", fontSize: 11, fontWeight: 700 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 5]}
                    tick={false}
                    axisLine={false}
                  />
                  <Radar
                    name={c.nombre}
                    dataKey="c0"
                    stroke={theme.hex}
                    fill={theme.hex}
                    fillOpacity={0.22}
                    strokeWidth={2.4}
                    dot={{ r: 3.5, fill: theme.hex }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* COLUMNA 2 (4 cols): Señales 2030 + Independencia/Exterior + IA */}
        <div className="flex flex-col gap-3.5 xl:col-span-4">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Oferta, demanda y proyección 2030
            </h4>
            <div className="mt-2 space-y-2">
              {market.senialesDemanda.map((sig) => (
                <div
                  key={sig.eje}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#0B1B3A]">
                      {sig.eje}
                    </span>
                    <span className="text-xs font-bold text-[#475569]">
                      {sig.fuente}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-[#334155]">
                    {sig.resumen}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1B3A]">
                  <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Independencia</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${theme.badgeSoft}`}
                >
                  {market.nivelIndependencia.nivel}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-[#334155]">
                {market.nivelIndependencia.resumen}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3">
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0B1B3A]">
                  <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Exterior</span>
                </span>
                <span className="rounded-full bg-[#EEF2F8] px-2 py-0.5 text-xs font-extrabold text-[#0B1B3A]">
                  {market.proyeccionExterior.nivel.split(" ")[0]}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-snug text-[#334155]">
                {market.proyeccionExterior.resumen}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider text-[#0B1B3A]">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Frente a la IA</span>
              </span>
              <span className={aiMeter.toneText}>{aiMeter.label}</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full rounded-full ${aiMeter.markerBg}`}
                style={{ width: `${aiMeter.positionPct}%` }}
              />
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <p className="font-bold text-[#475569]">Automatiza:</p>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[#475569]">
                  {item.automatiza.slice(0, 2).map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="flex items-center gap-1 font-bold text-[#15803D]">
                  <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Ventaja humana:</span>
                </p>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[#0F172A]">
                  {item.habilidadesHumanas.slice(0, 2).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        {/* COLUMNA 3 (4 cols): Competencias, Salidas, Requisitos, Alerta y Acciones */}
        <div className="flex flex-col justify-between gap-3.5 md:col-span-2 xl:col-span-4">
          <div className="space-y-3">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                Competencias y salidas en Perú
              </h4>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
                <ul className="space-y-1 text-xs font-medium text-[#0F172A]">
                  {market.competenciasClave.slice(0, 3).map((comp) => (
                    <li key={comp} className="flex items-start gap-1.5">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <span>{comp}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-[#E2E8F0] pt-2 sm:border-t-0 sm:pt-0 xl:border-t xl:pt-2">
                  <p className="text-xs font-bold text-[#475569]">
                    Salidas laborales:
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.salidas_laborales.map((s) => (
                      <span
                        key={s}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${theme.badgeSoft}`}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#334155]">
              <h4 className="flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-[#0B1B3A]">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                <span>Cursos y requisitos</span>
              </h4>
              <p className="mt-1.5">
                <strong className="text-[#0F172A]">Colegio:</strong>{" "}
                {c.cursos_relacionados.join(", ")}
              </p>
              <p className="mt-1">
                <strong className="text-[#0F172A]">Requisitos:</strong>{" "}
                {c.requisitos}
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 font-bold text-[#15803D]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Verifica licenciamiento MINEDU / SUNEDU.</span>
              </p>
            </section>

            <div className="rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] p-3 text-xs leading-snug text-[#78350F]">
              <p className="flex items-start gap-2">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-[#92400E]">Alerta honesta:</strong>{" "}
                  {market.alertaHonesta}
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleAskRumbo}
              className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-b-[3px] border-[#0D4F4B] bg-[#0F766E] px-4 py-2 text-sm font-extrabold text-white transition-all hover:bg-[#115E59] active:translate-y-[1px]"
            >
              <MessageCircle className="h-4 w-4 text-[#99F6E4]" aria-hidden="true" />
              <span>Consultar sobre esta carrera con Rumbo IA</span>
            </button>
            <Button
              variant="primary"
              size="default"
              onClick={onStartGuided}
              className="w-full"
            >
              <span>Contrastar con mis 3 rutas (4–5 min)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
