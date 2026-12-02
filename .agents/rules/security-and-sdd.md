# Reglas de Seguridad, Privacidad y SDD/TDD — Rumbo Vocacional IA

## 1. Privacidad de Menores (Ley 29733 Perú) y Seguridad Web/LLM
- **Sin cuentas ni PII:** No solicitar nombre, DNI, correo, teléfono ni colegio. Continuidad únicamente local (`localStorage` sanitizado + exportar/importar `.json` anónimo + botón fijo **"Borrar sesión"**).
- **PII Shield doble:** Aviso preventivo en cliente antes de enviar texto libre + redacción obligatoria en servidor (`src/lib/security.ts`) antes de cualquier llamada a LLM.
- **Secretos solo en servidor:** `GEMINI_API_KEY`, `GROQ_API_KEY` y `OPENROUTER_API_KEY` viven solo en `.env.local` (gitignored), nunca con prefijo `NEXT_PUBLIC_`, y se envían por cabeceras HTTP (ej. `x-goog-api-key`), nunca en query string.
- **Headers y API Hardening:** Mantener `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` en las respuestas de API, `Strict-Transport-Security`, `Cache-Control: no-store` en `/api/*` y validación de `Origin` en `POST /api/orientar`. La página puede habilitar `microphone=(self)` para dictado iniciado por el estudiante; no se permiten otros orígenes.

## 2. Disciplina SDD / TSDD
- Cuando se modifique un flujo, token o componente core de UI, actualizar el documento correspondiente en `docs/UI-REQUIREMENTS.md`, `DESIGN.md` o `docs/UI-CORE.md`.
- Toda corrección de bug o regla de seguridad debe quedar cubierta por test en `tests/eval_benchmark.test.ts` o guardrail en `scripts/ui-guard.mjs`.
