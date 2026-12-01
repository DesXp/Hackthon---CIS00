"use client";

import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_STUDENT_MEMORY,
  extractStudentSignalsFromText,
  mergeStudentMemory,
  removeStudentMemoryChip,
  sanitizeStoredMemory,
  STUDENT_MEMORY_EVENT,
  STUDENT_MEMORY_STORAGE_KEY,
  type ExploredCareerRef,
  type StudentMemory,
  type StudentMemoryChipKind,
} from "@/lib/student-memory";

function readStoredMemory(): StudentMemory {
  if (typeof window === "undefined") return EMPTY_STUDENT_MEMORY;
  try {
    const raw = window.localStorage.getItem(STUDENT_MEMORY_STORAGE_KEY);
    if (!raw) return EMPTY_STUDENT_MEMORY;
    return sanitizeStoredMemory(JSON.parse(raw));
  } catch {
    return EMPTY_STUDENT_MEMORY;
  }
}

function writeAndBroadcastMemory(next: StudentMemory) {
  if (typeof window === "undefined") return;
  try {
    if (next.updatedAt === 0) {
      window.localStorage.removeItem(STUDENT_MEMORY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        STUDENT_MEMORY_STORAGE_KEY,
        JSON.stringify(next)
      );
    }
  } catch {
    // Modo privado estricto: continúa en memoria durante la visita.
  }
  queueMicrotask(() => {
    window.dispatchEvent(
      new CustomEvent<StudentMemory>(STUDENT_MEMORY_EVENT, { detail: next })
    );
  });
}

export function clearStoredStudentMemory() {
  writeAndBroadcastMemory(EMPTY_STUDENT_MEMORY);
}

/**
 * Memoria local anónima compartida entre el chatbot IA, el flujo guiado, #evidencia y el Catálogo.
 * Solo guarda señales explícitamente confirmadas por el estudiante (nunca valores por defecto).
 */
export function useStudentMemory() {
  const [memory, setMemory] = useState<StudentMemory>(EMPTY_STUDENT_MEMORY);

  useEffect(() => {
    setMemory(readStoredMemory());

    const onMemoryEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<StudentMemory>).detail;
      if (detail) {
        setMemory(sanitizeStoredMemory(detail));
      } else {
        setMemory(readStoredMemory());
      }
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STUDENT_MEMORY_STORAGE_KEY) {
        setMemory(readStoredMemory());
      }
    };

    window.addEventListener(STUDENT_MEMORY_EVENT, onMemoryEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(STUDENT_MEMORY_EVENT, onMemoryEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const patchMemory = useCallback(
    (patch: Partial<StudentMemory>): StudentMemory => {
      const current = readStoredMemory();
      const next = mergeStudentMemory(current, patch);
      if (next !== current) {
        setMemory(next);
        writeAndBroadcastMemory(next);
      }
      return next;
    },
    []
  );

  const ingestChatText = useCallback(
    (rawText: string): StudentMemory => {
      const extracted = extractStudentSignalsFromText(rawText);
      const current = readStoredMemory();
      if (Object.keys(extracted).length === 0) return current;
      const next = mergeStudentMemory(current, extracted);
      setMemory(next);
      writeAndBroadcastMemory(next);
      return next;
    },
    []
  );

  const recordExploredCareer = useCallback(
    (career: ExploredCareerRef) => {
      patchMemory({ carrerasExploradas: [career] });
    },
    [patchMemory]
  );

  const recordExploredArea = useCallback(
    (area: string) => {
      patchMemory({ areasExploradas: [area] });
    },
    [patchMemory]
  );

  const removeChip = useCallback(
    (kind: StudentMemoryChipKind, value: string) => {
      const current = readStoredMemory();
      const next = removeStudentMemoryChip(current, kind, value);
      setMemory(next);
      writeAndBroadcastMemory(next);
    },
    []
  );

  const clearMemory = useCallback(() => {
    setMemory(EMPTY_STUDENT_MEMORY);
    writeAndBroadcastMemory(EMPTY_STUDENT_MEMORY);
  }, []);

  return {
    memory,
    patchMemory,
    ingestChatText,
    recordExploredCareer,
    recordExploredArea,
    removeChip,
    clearMemory,
  };
}
