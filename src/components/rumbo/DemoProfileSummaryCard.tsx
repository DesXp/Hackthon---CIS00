"use client";

import React from "react";
import { Award, Compass, FlaskConical, HeartHandshake, MapPin, MessageCircle, UserCheck, Wallet } from "lucide-react";
import type { DemoProfileCsvRow } from "@/lib/schemas";
import type { SyntheticStressProfile } from "@/lib/sjt-content";
import { Button } from "@/components/ui/button";

interface DemoProfileSummaryCardProps {
  profile?: DemoProfileCsvRow | null;
  synthetic?: SyntheticStressProfile | null;
  onAskAgentAsProfile?: (prompt?: string) => void;
}

export function DemoProfileSummaryCard({
  profile,
  synthetic,
  onAskAgentAsProfile,
}: DemoProfileSummaryCardProps) {
  if (!profile && !synthetic) return null;

  if (profile) {
    const topCourses = Object.entries(profile.notas)
      .filter(([, grade]) => grade === "AD" || grade === "A")
      .sort((a, b) => (a[1] === "AD" ? -1 : b[1] === "AD" ? 1 : 0))
      .map(([course, grade]) => `${course} (${grade})`);

    return (
      <section
        aria-label={`Resumen del perfil ficticio ${profile.id}`}
        className="mb-6 rounded-[20px] border border-[#0B1B3A]/20 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1B3A] px-3 py-1 text-xs font-extrabold text-white">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Perfil ficticio oficial · {profile.id}</span>
            </span>
            <span className="text-sm font-bold text-[#0F172A]">
              {profile.edad} años · {profile.grado}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2F8] px-3 py-1 text-[#0B1B3A]">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {profile.ciudad}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-3 py-1 tabular-nums text-[#15803D]">
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              Presupuesto S/ {profile.presupuesto_mensual_soles.toLocaleString("es-PE")}/mes
            </span>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Compass className="h-3.5 w-3.5 text-[#F25C1F]" aria-hidden="true" />
              <span>Intereses declarados</span>
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
              {profile.intereses.join(" · ")}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              <Award className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
              <span>Fortalezas</span>
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
              {profile.fortalezas.join(" · ")}
            </dd>
          </div>

          <div className="rounded-xl bg-[#F8FAFC] p-3">
            <dt className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
              Cursos destacados (AD / A)
            </dt>
            <dd className="mt-1 text-sm font-semibold text-[#0F172A]">
              {topCourses.length > 0
                ? topCourses.join(" · ")
                : "Rendimiento equilibrado (B)"}
            </dd>
          </div>

          <div className="rounded-xl bg-[#FFF4EE]/70 p-3">
            <dt className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#B83B0B]">
              <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Meta y preocupación</span>
            </dt>
            <dd className="mt-1 text-sm text-[#0F172A]">
              <strong className="font-semibold">{profile.preferencia}</strong>
              <span className="block text-xs text-[#475569]">
                Preocupación: {profile.preocupacion}
              </span>
            </dd>
          </div>
        </dl>

        {onAskAgentAsProfile && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
            <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onAskAgentAsProfile()}
                className="h-auto max-w-full whitespace-normal py-2.5 text-left"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Conversar con Rumbo</span>
              </Button>
              <button
                type="button"
                onClick={() =>
                  onAskAgentAsProfile(
                    `Soy de ${profile.ciudad}, mi presupuesto es S/ ${profile.presupuesto_mensual_soles}/mes y me preocupa "${profile.preocupacion}". ¿Cómo puedo explicarle estas 3 rutas a mi familia en lenguaje simple?`
                  )
                }
                className="min-h-9 max-w-full cursor-pointer rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-left text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#0B1B3A] hover:bg-[#EEF2F8]"
              >
                Probar repregunta familiar en vivo
              </button>
              <button
                type="button"
                onClick={() =>
                  onAskAgentAsProfile(
                    `Con mis fortalezas (${profile.fortalezas.slice(0, 2).join(", ")}) y presupuesto de S/ ${profile.presupuesto_mensual_soles}/mes en ${profile.ciudad}, ¿qué diferencia real hay entre empezar por la opción técnica de 3 años o ir directo a universidad?`
                  )
                }
                className="min-h-9 max-w-full cursor-pointer rounded-full border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-left text-xs font-bold text-[#0B1B3A] transition-colors hover:border-[#16A34A] hover:bg-[#F0FDF4]"
              >
                Comparar técnico vs. universidad
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  if (!synthetic) return null;

  return (
    <section
      aria-label={`Resumen del caso sintético ${synthetic.id}`}
      className="mb-6 rounded-[20px] border border-[#D97706]/35 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] px-3 py-1 text-xs font-extrabold text-[#92400E] ring-1 ring-[#D97706]/30">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Caso sintético propio · Prueba de estrés</span>
          </span>
          <h2 className="text-base font-extrabold text-[#0B1B3A]">
            {synthetic.etiqueta}
          </h2>
        </div>

        <span className="rounded-full bg-[#EEF2F8] px-3 py-1 text-xs font-bold text-[#1D4ED8]">
          {synthetic.escenario}
        </span>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
        {synthetic.descripcion}
      </p>

      {onAskAgentAsProfile && (
        <div className="mt-4 border-t border-[#E2E8F0] pt-3.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onAskAgentAsProfile()}
            className="h-auto max-w-full whitespace-normal py-2.5 text-left"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Abrir chat IA con este caso</span>
          </Button>
        </div>
      )}
    </section>
  );
}
