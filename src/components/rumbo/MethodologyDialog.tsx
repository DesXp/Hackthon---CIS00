"use client";

import React from "react";
import { BookOpenCheck, Calculator, Database, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface MethodologyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MethodologyDialog({
  open,
  onOpenChange,
}: MethodologyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Metodología, fuentes y alcance exploratorio</DialogTitle>
        <DialogDescription>
          Cómo calcula Rumbo tus 3 rutas reversibles con transparencia, respaldo teórico y sin caja negra.
        </DialogDescription>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#334155]">
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0B1B3A]">
              <BookOpenCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3>1. Constructos psicológicos (Tamizaje breve)</h3>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Intereses modernos SETPOINT + RIASEC ultrabreve:</strong> combinamos las 8 dimensiones de intereses de <strong>SETPOINT</strong> (<em>Su et al., 2019; validaciones breves 2023–2025</em>) con micro-escenarios situacionales (<strong>SJT</strong>) de elección forzada inspirados en <strong>18REST-2</strong> (<em>Martins et al., 2025</em>; <em>Lee et al., 2025</em>) que reducen el sesgo de deseabilidad social frente a tests Likert largos.
              </li>
              <li>
                <strong>Fortalezas aplicadas y autoeficacia (SCCT · Lent, Brown &amp; Hackett):</strong> prioriza 8 dominios de habilidades transferibles (alineados a <strong>O*NET Cross-Functional Skills</strong>) y distingue entre desinterés real y falta de exposición o duda de capacidad, sin castigar áreas entrenables (en línea con <em>Faz-Tapia et al., 2026</em>).
              </li>
              <li>
                <strong>Horizonte cercano (EFT 2 años) y valores ocupacionales (Dawis &amp; Lofquist):</strong> pondera estabilidad temprana, profundidad técnica, autonomía creativa o impacto social para contrastar Plan A, Plan B y Plan C.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0B1B3A]">
              <Calculator className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3>2. Motor neuro-simbólico auditable (0% alucinación)</h3>
            </div>
            <p className="mt-1.5">
              La IA generativa <strong>nunca</strong> inventa carreras ni calcula puntajes. Un motor matemático determinista traduce tus intereses <strong>SETPOINT</strong>, fortalezas <strong>SCCT</strong> y escenarios <strong>SJT</strong> a un perfil <strong>RIASEC</strong> y evalúa las 40 opciones del catálogo base mediante: <strong>Afinidad del perfil (40 pts)</strong> + <strong>Cursos MINEDU AD/A/B/C (25 pts)</strong> + <strong>Intereses SETPOINT, fortalezas y horizonte a 2 años (20 pts)</strong> + <strong>Viabilidad económica y valores (15 pts)</strong>, garantizando paridad técnica (3 años) y universitaria.
            </p>
          </section>

          <section className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center gap-2 font-extrabold text-[#0B1B3A]">
              <Database className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3>3. Separación transparente de fuentes</h3>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong>Catálogo base (Manantial · 40 opciones C01–C40):</strong> nombre, tipo, duración, requisitos, cursos, salidas laborales y <em>pensiones mensuales referenciales</em> (la modalidad pública sin pensión no elimina gastos de admisión, materiales, pasajes ni titulación).
              </li>
              <li>
                <strong>Datos oficiales de Perú (capa verificada con alcance explícito):</strong> demanda formal proyectada en empresas privadas de 20+ trabajadores (<strong>MTPE Mi Carrera / EDO 2025</strong>), informalidad nacional 69,3% / juvenil 84,0% y tasa de actividad por nivel educativo (<strong>INEI Empleo Nacional, II Trim. 2026</strong>), transición demográfica 2040 / 24,1% al 2050 (<strong>INEI Lib1852 / CEPLAN</strong>) y licenciamiento + vacantes públicas (<strong>MINEDU 2025–2026</strong>: 51 institutos públicos licenciados de 246 totales; 343 IEST públicos con 48 000 vacantes sin pensión).
              </li>
              <li>
                <strong>Contexto global de habilidades al 2030 (separado de Perú):</strong> <strong>WEF Future of Jobs Report 2025</strong> (encuesta a más de 1 000 grandes empleadores globales: 39% recambio de habilidades y +78M empleos netos). Se presenta solo como referencia global complementaria, no como predicción de empleo formal en Perú.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#D97706]/30 bg-[#FFFBEB] p-4 text-[#78350F]">
            <div className="flex items-center gap-2 font-extrabold text-[#92400E]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <h3>4. Alcance ético y limitaciones</h3>
            </div>
            <p className="mt-1.5">
              Rumbo es una <strong>herramienta de tamizaje exploratorio inicial</strong>, no un diagnóstico psicológico ni clínico. A los 15–17 años los intereses son dinámicos y entrenables. Para una evaluación integral, acude a <strong>SOVIO (MTPE, gratuito)</strong> o al psicólogo/a de tu colegio. En fase de escalamiento se contempla validación de contenido con psicólogos educativos (<em>V de Aiken</em>) y prueba piloto escolar.
            </p>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
