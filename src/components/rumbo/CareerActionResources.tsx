"use client";

import React, { useEffect, useState } from "react";
import { BookOpenCheck, CheckCircle2, Circle, ExternalLink, Share2 } from "lucide-react";
import type { RutaRecomendada } from "@/lib/schemas";
import { Card, CardContent } from "@/components/ui/card";
import { LottieVisual } from "@/components/rumbo/LottieVisual";

interface CareerActionResourcesProps {
  rutas: RutaRecomendada[];
  ciudad: string;
}

const ACTION_STEPS = [
  {
    id: "explora",
    title: "1. Explora 1 micro-reto gratis",
    desc: "Prueba una actividad real de 7 días de tu Plan A, B o C.",
  },
  {
    id: "verifica",
    title: "2. Verifica una fuente oficial",
    desc: "Confirma licenciamiento en TUNI.PE o ingresos en Mi Carrera (MTPE).",
  },
  {
    id: "conversa",
    title: "3. Conversa en casa",
    desc: "Comparte la guía de presupuesto y becas de Modo Familia.",
  },
  {
    id: "revisa",
    title: "4. Revisa cómo te fue",
    desc: "Anota qué te gustó y qué descartarías antes de postular.",
  },
] as const;

const STORAGE_KEY_PREFIX = "rumbo_action_checklist_v1_";

const OFFICIAL_PERU_LINKS = [
  {
    name: "TUNI.PE (SUNEDU)",
    desc: "Verifica universidades licenciadas y carreras en tu región.",
    href: "https://www.tuni.pe/",
  },
  {
    name: "Institutos licenciados (MINEDU)",
    desc: "Consulta IEST/EEST licenciados y convalidación (Ley 30512).",
    href: "https://www.gob.pe/institucion/minedu/informes-publicaciones/4718331-lista-de-105-institutos-superiores-tecnologicos-licenciados-por-el-minedu",
  },
  {
    name: "Mi Carrera (MTPE)",
    desc: "Consulta ingresos y demanda laboral formal en Perú.",
    href: "https://micarrera.trabajo.gob.pe/",
  },
  {
    name: "Beca 18 (PRONABEC)",
    desc: "Requisitos y cronograma para beca integral + manutención.",
    href: "https://www.pronabec.gob.pe/beca-18/",
  },
];

export function CareerActionResources({
  rutas,
  ciudad,
}: CareerActionResourcesProps) {
  const storageKey = `${STORAGE_KEY_PREFIX}${rutas.map((r) => r.carreraId).join("_")}`;
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCompleted(parsed.filter((item): item is string => typeof item === "string"));
          return;
        }
      }
      setCompleted([]);
    } catch {
      setCompleted([]);
    }
  }, [storageKey]);

  function toggleStep(id: string) {
    setCompleted((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignorar errores de cuota de almacenamiento local
      }
      return next;
    });
  }

  function handleShareChecklistWhatsapp() {
    const routeNames = rutas
      .map((r, idx) => `${idx + 1}. ${r.datosOficialesCsv.nombre} (${r.datosOficialesCsv.duracion_anios} años)`)
      .join("\n");
    const stepsLines = ACTION_STEPS.map((s) => {
      const done = completed.includes(s.id) ? "[x]" : "[ ]";
      return `${done} ${s.title}`;
    }).join("\n");
    const msg =
      `Mi plan semanal de exploración vocacional en Rumbo (${ciudad}):\n` +
      `${routeNames}\n\n` +
      `Avance (${completed.length}/${ACTION_STEPS.length}):\n${stepsLines}\n\n` +
      `Micro-reto Plan A (7 días): ${rutas[0]?.pasoWoop ?? ""}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(msg)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  if (rutas.length === 0) return null;

  return (
    <Card className="border-[#E2E8F0] bg-white">
      <CardContent className="space-y-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
              Guía práctica para decidir con hechos
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-[#0B1B3A] sm:text-xl">
              Qué implica cada opción y tus recursos gratuitos en {ciudad}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
              Antes de matricularte, prueba 1 micro-reto gratuito de 7 días y verifica el licenciamiento oficial.
            </p>
          </div>
          <LottieVisual
            src="/lottie/books.lottie"
            className="hidden h-20 w-20 shrink-0 sm:block"
          />
        </div>

        {/* Qué implica cada una de tus 3 rutas */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {rutas.map((r) => {
            const c = r.datosOficialesCsv;
            const isTech = c.tipo === "Programa técnico";
            return (
              <div
                key={r.carreraId}
                className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="space-y-2">
                  <p className="text-sm font-extrabold text-[#0B1B3A]">
                    {c.nombre}
                  </p>
                  <p className="text-xs leading-relaxed text-[#475569]">
                    <strong>Qué implica:</strong> {r.alertaRealidad}
                  </p>
                  <div className="rounded-xl bg-white p-2.5 text-xs text-[#0F172A] ring-1 ring-[#E2E8F0]">
                    <p className="flex items-center gap-1 font-extrabold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Micro-reto 7 días (gratis):</span>
                    </p>
                    <p className="mt-1 leading-snug text-[#475569]">
                      {r.pasoWoop}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Secuencia accionable y rastreable de 4 pasos (guardada en este dispositivo) */}
        <div className="rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
              Tu plan práctico de esta semana
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#15803D] ring-1 ring-[#16A34A]/30">
                {completed.length}/{ACTION_STEPS.length} completados
              </span>
              <button
                type="button"
                onClick={handleShareChecklistWhatsapp}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#16A34A] px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-[#15803D]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Compartir avance por WhatsApp</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ACTION_STEPS.map((step) => {
              const isDone = completed.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  aria-pressed={isDone}
                  onClick={() => toggleStep(step.id)}
                  className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                    isDone
                      ? "border-[#16A34A]/40 bg-[#F0FDF4]"
                      : "border-[#E2E8F0] bg-white hover:border-[#0B1B3A]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    <span
                      className={`block text-xs font-bold ${
                        isDone ? "text-[#15803D] line-through" : "text-[#0B1B3A]"
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-snug text-[#475569]">
                      {step.desc}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Portales oficiales verificados en Perú */}
        <div className="border-t border-[#E2E8F0] pt-4">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0B1B3A]">
            <BookOpenCheck className="h-4 w-4 text-[#0B1B3A]" aria-hidden="true" />
            <span>Portales oficiales para validar hoy</span>
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {OFFICIAL_PERU_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#0B1B3A]">
                    {link.name}
                  </span>
                  <ExternalLink
                    className="h-3.5 w-3.5 text-[#475569] group-hover:text-[#F25C1F]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs leading-snug text-[#475569]">
                  {link.desc}
                </p>
              </a>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
