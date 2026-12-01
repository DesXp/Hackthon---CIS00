"use client";

import React, { useEffect, useRef } from "react";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  MessageCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import {
  cleanUiCopy,
  getCareerCostInfo,
  getCareerSalaryRange,
  getPlanTheme,
} from "@/lib/career-ui-meta";
import { dispatchAskCareer } from "@/hooks/useChatCareerAsk";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatChip } from "@/components/rumbo/StatChip";
import { CareerAreaIcon } from "@/components/rumbo/CareerAreaIcon";
import { ModularPathTimeline } from "@/components/rumbo/ModularPathTimeline";
import { InteractiveMicroChallenge } from "@/components/rumbo/InteractiveMicroChallenge";

interface RouteDetailDialogProps {
  ruta: RutaRecomendada | null;
  open: boolean;
  initialFocus?: "overview" | "challenge";
  onOpenChange: (open: boolean) => void;
  onChallengeTried?: (carreraId: string) => void;
}

export function RouteDetailDialog({
  ruta,
  open,
  initialFocus = "overview",
  onOpenChange,
  onChallengeTried,
}: RouteDetailDialogProps) {
  const challengeSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || initialFocus !== "challenge" || !ruta) return;
    const timer = window.setTimeout(() => {
      challengeSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [open, initialFocus, ruta]);

  if (!ruta) return null;

  const c = ruta.datosOficialesCsv;
  const theme = getPlanTheme(ruta.rol);
  const cost = getCareerCostInfo(
    c.pension_mensual_min_soles_ref,
    c.pension_mensual_max_soles_ref
  );
  const salary = getCareerSalaryRange(ruta.carreraId);
  const isTech = c.tipo === "Programa técnico";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="space-y-6">
        {/* Encabezado limpio con color fijo del plan */}
        <div className="flex items-start gap-4">
          <span
            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.iconBg}`}
          >
            <CareerAreaIcon area={c.area} className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <Badge
              variant={
                theme.key === "A"
                  ? "solidBrand"
                  : theme.key === "B"
                    ? "solidSuccess"
                    : "solidAccent"
              }
            >
              {theme.shortTitle} · {theme.subtitle}
            </Badge>
            <DialogTitle className="mt-2">{c.nombre}</DialogTitle>
            <DialogDescription>
              {c.area} · {isTech ? "Programa técnico" : "Carrera universitaria"}
            </DialogDescription>
          </div>
        </div>

        {/* 3 chips consistentes */}
        <div className="flex flex-wrap gap-2">
          <StatChip
            icon={<Clock className="h-4 w-4" aria-hidden="true" />}
            label={`${c.duracion_anios} años`}
            variant="brand"
          />
          <StatChip
            icon={<Wallet className="h-4 w-4" aria-hidden="true" />}
            label={cost.chipText}
            variant={cost.hasPublic ? "success" : "neutral"}
          />
          <StatChip
            icon={<Briefcase className="h-4 w-4" aria-hidden="true" />}
            label={`Sueldo ref. ${salary.label}`}
            variant="neutral"
          />
        </div>

        {/* Por qué encaja */}
        <div className="rounded-2xl bg-[#F8FAFC] p-5">
          <h3 className="text-base font-extrabold text-[#0B1B3A]">
            ¿Por qué te sugerimos esta ruta?
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[#0F172A]">
            {cleanUiCopy(ruta.porQueEncaja)}
          </p>
        </div>

        {/* Ruta Modular Escalonada interactiva (3 años -> empleo -> convalidación 5 años) */}
        {ruta.rutaModular.carreraRelacionadaNombre && (
          <ModularPathTimeline
            currentName={c.nombre}
            isTechnical={isTech}
            relatedName={ruta.rutaModular.carreraRelacionadaNombre}
            notaHonesta={cleanUiCopy(ruta.rutaModular.notaHonesta)}
            checklist={ruta.rutaModular.checklistConvalidacion}
          />
        )}

        {/* Tu primer paso esta semana */}
        <div className="rounded-2xl bg-[#F0FDF4] p-5">
          <h3 className="text-base font-extrabold text-[#15803D]">
            Tu primer paso esta semana
          </h3>
          <p className="mt-1.5 text-base leading-relaxed text-[#0F172A]">
            {cleanUiCopy(ruta.pasoWoop)}
          </p>
        </div>

        {/* Secciones colapsables limpias */}
        <Accordion type="multiple" defaultValue={["dia", "ia"]} className="space-y-3">
          <AccordionItem value="dia">
            <AccordionTrigger>Un martes típico y salidas laborales</AccordionTrigger>
            <AccordionContent className="space-y-3">
              <p className="leading-relaxed text-[#0F172A]">
                <strong>Cómo es el día a día:</strong> {ruta.diaReal}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#0F172A]">En qué trabajarías:</strong>{" "}
                {c.salidas_laborales.join(" · ")}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#0F172A]">Qué te piden al postular:</strong>{" "}
                {c.requisitos}
              </p>
              <p className="leading-relaxed">
                <strong className="text-[#0F172A]">Para tener en cuenta:</strong>{" "}
                {ruta.alertaRealidad}
              </p>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="ia">
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <Cpu className="h-5 w-5 text-[#0B1B3A]" aria-hidden="true" />
                Cómo cambia con la IA y reto gratis de 7 días
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-4">
              <div>
                <p className="font-bold text-[#0F172A]">
                  Habilidades humanas que ganan valor:
                </p>
                <ul className="mt-2 space-y-2">
                  {ruta.radarIa.habilidadesHumanas.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-[#0F172A]">
                      <CheckCircle2
                        className="mt-1 h-4 w-4 shrink-0 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-bold text-[#0F172A]">
                  Tareas que hoy apoya o automatiza la IA:
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5">
                  {ruta.radarIa.automatiza.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div
                ref={challengeSectionRef}
                className={
                  initialFocus === "challenge"
                    ? "rounded-2xl ring-2 ring-[#F25C1F]/40 ring-offset-2"
                    : undefined
                }
              >
                <InteractiveMicroChallenge
                  carreraId={ruta.carreraId}
                  careerName={c.nombre}
                  area={c.area}
                  titulo={ruta.radarIa.microReto7Dias.titulo}
                  duracionHoras={ruta.radarIa.microReto7Dias.duracionHoras}
                  pasos={ruta.radarIa.microReto7Dias.pasos}
                  onChallengeTried={onChallengeTried}
                />
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="porque">
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />
                Cómo verificamos esta información
              </span>
            </AccordionTrigger>
            <AccordionContent className="space-y-3">
              <ul className="space-y-1.5">
                {ruta.trazabilidad.map((t) => (
                  <li key={t}>• {cleanUiCopy(t)}</li>
                ))}
              </ul>
              {ruta.rutaModular.carreraRelacionadaNombre && (
                <p className="rounded-xl bg-[#EEF2F8] p-3.5 text-sm text-[#0B1B3A]">
                  <strong>Opción de convalidación relacionada:</strong>{" "}
                  {ruta.rutaModular.carreraRelacionadaNombre}.{" "}
                  {cleanUiCopy(ruta.rutaModular.notaHonesta)}
                </p>
              )}
              <p className="text-sm text-[#475569]">
                Antes de matricularte, verifica siempre el licenciamiento vigente de la universidad o instituto en SUNEDU o MINEDU. Los sueldos son rangos referenciales iniciales en Perú (MTPE / Mi Carrera).
              </p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        {/* Puente práctico directo al Agente IA con esta carrera */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0B1B3A]/15 bg-[#EEF2F8]/70 p-4">
          <p className="text-sm font-bold text-[#0B1B3A]">
            ¿Tienes dudas específicas sobre {c.nombre}?
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              onOpenChange(false);
              dispatchAskCareer({
                careerId: ruta.carreraId,
                careerName: c.nombre,
                careerArea: c.area,
                prompt: `Sobre ${c.nombre}, explícame en simple cómo saber si me gustaría de verdad, qué costos ocultos debo prever y cómo conversarlo con mi familia.`,
              });
            }}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Preguntar a Rumbo</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
