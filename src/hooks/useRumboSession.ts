"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { OrientarInput, OrientarResponse } from "@/lib/schemas";

const STORAGE_KEY = "rumbo_sesion_local_v2";
const LEGACY_SESSION_KEY = "rumbo_sesion_efimera_v1";

export function useRumboSession() {
  const [result, setResult] = useState<OrientarResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as OrientarResponse;
        if (parsed && Array.isArray(parsed.rutas) && parsed.rutas.length > 0) {
          setResult(parsed);
        }
      }
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  async function requestGuidance(
    payload: OrientarInput,
    callbacks?: { onStart?: () => void; onError?: () => void }
  ) {
    setIsLoading(true);
    setErrorMsg(null);
    callbacks?.onStart?.();

    try {
      const res = await fetch("/api/orientar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as OrientarResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo completar la orientación.");
      }

      setResult(data);

      if (data.estado !== "crisis_derivacion") {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {
          // Navegación privada estricta
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Hubo un problema de conexión. Intenta nuevamente."
      );
      callbacks?.onError?.();
    } finally {
      setIsLoading(false);
    }
  }

  function clearSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem("rumbo_misiones_v1");
      window.sessionStorage.removeItem(LEGACY_SESSION_KEY);
    } catch {
      // Sin acción requerida
    }
    setResult(null);
    setErrorMsg(null);
    toast.success(
      "Sesión borrada. Tus datos no se guardaron en ningún servidor."
    );
  }

  function exportSessionJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rumbo-avance-anonimo.json";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Avance exportado en tu dispositivo.");
  }

  function importSessionJson(file: File, onImported?: () => void) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as OrientarResponse;
        if (!parsed || !Array.isArray(parsed.rutas) || parsed.rutas.length === 0) {
          throw new Error("Formato no válido.");
        }
        setResult(parsed);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        } catch {
          // Sin acción requerida
        }
        onImported?.();
        toast.success("Avance importado correctamente.");
      } catch {
        toast.error("El archivo seleccionado no es un avance válido de Rumbo.");
      }
    };
    reader.readAsText(file);
  }

  function restoreSessionResult(recovered: OrientarResponse) {
    setResult(recovered);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recovered));
    } catch {
      // Sin acción requerida
    }
  }

  return {
    result,
    isLoading,
    errorMsg,
    clearError: () => setErrorMsg(null),
    requestGuidance,
    clearSession,
    exportSessionJson,
    importSessionJson,
    restoreSessionResult,
  };
}
