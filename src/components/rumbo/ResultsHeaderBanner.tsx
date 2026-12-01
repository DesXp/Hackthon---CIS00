"use client";

import React from "react";
import {
  BookmarkCheck,
  BookmarkPlus,
  FileCode2,
  Printer,
  RotateCcw,
  Share2,
} from "lucide-react";
import type { OrientarResponse } from "@/lib/schemas";
import { Button } from "@/components/ui/button";

interface ResultsHeaderBannerProps {
  result: OrientarResponse;
  savedLocally: boolean;
  onShareWhatsapp: () => void;
  onDownloadHtml: () => void;
  onPrintPdf: () => void;
  onSaveLocalProfile: () => void;
  onRestart: () => void;
}

export function ResultsHeaderBanner({
  result,
  savedLocally,
  onShareWhatsapp,
  onDownloadHtml,
  onPrintPdf,
  onSaveLocalProfile,
  onRestart,
}: ResultsHeaderBannerProps) {
  const sourceLabel =
    result.proveedorUsado === "gemini" || result.proveedorUsado === "openrouter"
      ? "Catálogo oficial Perú · Apoyo IA"
      : "Catálogo oficial Perú";

  return (
    <div className="rounded-[24px] bg-[#0B1B3A] p-6 text-white shadow-md sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#86EFAC]">
            <img
              src="/images/noto/clap.webp"
              alt=""
              aria-hidden="true"
              className="h-4 w-4 object-contain"
            />
            <span>
              Basado en las 40 opciones oficiales · {result.resumenPerfil.ciudad}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold leading-tight text-white sm:text-4xl">
            Tus 3 caminos para explorar
          </h1>
          <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            {result.introduccionEmpatica}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <Button variant="success" size="sm" onClick={onShareWhatsapp}>
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Enviar por WhatsApp</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onDownloadHtml}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <FileCode2 className="h-4 w-4" aria-hidden="true" />
            <span>Descargar HTML</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onPrintPdf}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>PDF</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onSaveLocalProfile}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            {savedLocally ? (
              <BookmarkCheck
                className="h-4 w-4 text-[#86EFAC]"
                aria-hidden="true"
              />
            ) : (
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{savedLocally ? "Guardado" : "Guardar perfil"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onRestart}
            className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Nueva exploración</span>
          </Button>
        </div>
      </div>

      {result.resumenPerfil.ejesEtiquetas.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#CBD5E1]">
              Tu brújula destaca:
            </span>
            {result.resumenPerfil.ejesEtiquetas.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white/12 px-3 py-1 text-xs font-bold text-white"
              >
                {tag}
              </span>
            ))}
          </div>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-[#E2E8F0]">
            {sourceLabel}
          </span>
        </div>
      )}
    </div>
  );
}
