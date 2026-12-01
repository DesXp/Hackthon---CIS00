"use client";

import React from "react";
import { ExternalLink, HeartHandshake, ShieldCheck, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ChatPrivacyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasMessages: boolean;
  onClearHistory: () => void;
}

const OFFICIAL_LINKS = [
  {
    label: "TUNI.PE (SUNEDU)",
    detail: "Universidades licenciadas y programas oficiales",
    href: "https://www.tuni.pe/",
  },
  {
    label: "Mi Carrera (MTPE)",
    detail: "Demanda laboral y remuneraciones referenciales en Perú",
    href: "https://micarrera.trabajo.gob.pe/",
  },
  {
    label: "PRONABEC (Beca 18)",
    detail: "Becas y créditos educativos del Estado peruano",
    href: "https://www.pronabec.gob.pe/",
  },
] as const;

export function ChatPrivacyDialog({
  open,
  onOpenChange,
  hasMessages,
  onClearHistory,
}: ChatPrivacyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2F8] text-[#0B1B3A]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <DialogTitle className="text-lg font-extrabold text-[#0B1B3A]">
              Privacidad y uso del chat
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-[#475569]">
              Rumbo es orientativo, gratuito y no requiere cuenta ni registro.
            </DialogDescription>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#334155]">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <p className="font-bold text-[#0B1B3A]">Tus datos y el historial</p>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              No escribas tu nombre, DNI, colegio ni datos de otras personas. Si
              hay un proveedor de IA habilitado, tu pregunta puede enviarse para
              generar la respuesta; antes intentamos quitar datos personales
              evidentes. El historial se guarda solo en este dispositivo y el
              código de recuperación conserva tus rutas, no la conversación.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3.5">
            <p className="font-bold text-[#0B1B3A]">
              Fuentes oficiales para contrastar en Perú
            </p>
            <ul className="mt-2 space-y-2">
              {OFFICIAL_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-[#F8FAFC]"
                  >
                    <span>
                      <strong className="text-[#0B1B3A] group-hover:text-[#1D4ED8]">
                        {item.label}
                      </strong>
                      <span className="block text-[#475569]">{item.detail}</span>
                    </span>
                    <ExternalLink
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475569] group-hover:text-[#1D4ED8]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] p-3 text-xs text-[#15803D]">
            <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              Si necesitas orientación emocional gratuita y confidencial en
              Perú, llama a la <strong>Línea 113 opción 5 (MINSA)</strong> o a
              la <strong>Línea 100 (MIMP)</strong> las 24 horas.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {hasMessages ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                onClearHistory();
                onOpenChange(false);
              }}
              className="text-[#B83B0B] hover:border-[#B83B0B] hover:bg-[#FFF4EE]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Borrar historial del chat</span>
            </Button>
          ) : (
            <span />
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Entendido
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
