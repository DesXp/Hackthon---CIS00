"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, Circle, Compass, ShieldCheck } from "lucide-react";

interface LoadingChecklistProps {
  totalCareers: number;
}

const STEPS = [
  {
    id: "pii",
    title: "Verificando privacidad Zero-PII y protocolo de seguridad",
    detail: "Sanitización local + circuit-breaker emocional pre-LLM.",
  },
  {
    id: "score",
    title: "Calculando afinidad determinista sobre 40 carreras oficiales",
    detail: "Cruce RIASEC + SCCT + notas MINEDU + presupuesto en soles.",
  },
  {
    id: "parity",
    title: "Validando paridad técnica (3 años) vs. universitaria y opción S/ 0",
    detail: "Redacción explicable trazable sin alucinaciones.",
  },
];

export function LoadingChecklist({ totalCareers }: LoadingChecklistProps) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setActiveIdx(1), 380);
    const t2 = setTimeout(() => setActiveIdx(2), 950);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Proceso transparente de análisis vocacional"
      className="mx-auto max-w-xl rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#122B5B] text-white">
          <Compass className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
            Living Breadcrumb · Motor Neuro-Simbólico
          </p>
          <h2 className="text-lg font-extrabold text-[#0F172A]">
            Contrastando tus señales con {totalCareers} carreras oficiales
          </h2>
        </div>
      </div>

      <ol className="mt-6 space-y-3">
        {STEPS.map((st, idx) => {
          const isDone = idx < activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <motion.li
              key={st.id}
              initial={{ opacity: 0.65, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: [0.19, 1, 0.22, 1] }}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${
                isDone
                  ? "border-[#059669]/35 bg-[#ECFDF5]/60"
                  : isCurrent
                    ? "border-[#1D4ED8]/45 bg-[#EFF6FF]/65"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                ) : isCurrent ? (
                  <span className="block h-4 w-4 rounded-full border-2 border-[#1D4ED8] bg-[#1D4ED8]/20" />
                ) : (
                  <Circle className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#0F172A] sm:text-sm">{st.title}</p>
                  <span
                    className={`shrink-0 text-[10px] font-bold uppercase tracking-wider ${
                      isDone
                        ? "text-[#047857]"
                        : isCurrent
                          ? "text-[#1E40AF]"
                          : "text-[#64748B]"
                    }`}
                  >
                    {isDone ? "Listo" : isCurrent ? "En curso" : "Pendiente"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#475569]">{st.detail}</p>
              </div>
            </motion.li>
          );
        })}
      </ol>

      <p className="mt-5 flex items-center gap-1.5 text-xs text-[#475569]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
        Si un proveedor de IA externo demora, el motor determinista oficial entrega tus 3 rutas sin cortes.
      </p>
    </section>
  );
}
