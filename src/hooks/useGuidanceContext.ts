import { useEffect, useState } from "react";

/** Contexto temporal del cuestionario compartido con el panel conversacional. */
export function useGuidanceContext() {
  const [context, setContext] = useState("");

  useEffect(() => {
    const onContext = (event: Event) => {
      const detail = (event as CustomEvent<unknown>).detail;
      setContext(typeof detail === "string" ? detail.slice(0, 360) : "");
    };
    window.addEventListener("rumbo:guidance-context", onContext);
    return () => window.removeEventListener("rumbo:guidance-context", onContext);
  }, []);

  return context;
}
