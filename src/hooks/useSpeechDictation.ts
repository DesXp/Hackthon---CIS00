"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

export function useSpeechDictation(onTranscript: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const callbackRef = useRef(onTranscript);
  callbackRef.current = onTranscript;

  const toggleVoiceInput = useCallback(() => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!RecognitionCtor) {
      toast.info("Tu navegador no soporta dictado por voz. Escribe tu pregunta abajo.");
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = "es-PE";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          callbackRef.current(transcript);
        }
      };
      recognition.onerror = (event) => {
        setListening(false);
        const messages: Record<string, string> = {
          "not-allowed": "Permite el micrófono para este sitio en tu navegador y vuelve a intentarlo.",
          "service-not-allowed": "El navegador bloqueó el dictado por voz. Revisa los permisos del sitio.",
          "audio-capture": "No encontramos un micrófono disponible. Puedes escribir tu pregunta.",
          network: "El servicio de dictado no está disponible. Puedes escribir tu pregunta.",
          "no-speech": "No escuché una consulta. Inténtalo de nuevo cuando estés listo.",
          "language-not-supported": "Este navegador no admite dictado en español. Puedes escribir tu pregunta.",
        };
        toast.info(
          messages[event.error ?? ""] ??
            "No se pudo iniciar el dictado por voz. Revisa los permisos del micrófono o escribe tu pregunta."
        );
      };
      recognition.onend = () => setListening(false);
      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      toast.info(
        "No se pudo iniciar el dictado por voz. Revisa los permisos del micrófono o escribe tu pregunta."
      );
    }
  }, [listening]);

  return { listening, toggleVoiceInput };
}
