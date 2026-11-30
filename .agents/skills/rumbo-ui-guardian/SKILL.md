---
name: rumbo-ui-guardian
description: Reglas estrictas anti-slop v3 y verificación obligatoria cada vez que se edite la interfaz visual (src/components/ o src/app/) de Rumbo Vocacional IA.
---
# Rumbo UI Guardian v3 (Anti-Slop Cosmético/Estructural & Gobernanza Visual)

Usa siempre este protocolo antes y después de cualquier cambio en `src/components/` o `src/app/`:

1. **Cambio quirúrgico y modular:** Edita solo los bloques necesarios; mantén cada archivo UI por debajo de 500–620 líneas y respeta la frontera Server/Client de Next.js 15 (`"use client"` solo en islas interactivas).
2. **Estética oficial "Estudio Vivo Rumbo" (`docs/UI-GOVERNANCE.md`):**
   - Modo diurno con vida y sin saturar (WCAG AA/AAA): Hero Azul Marino `#0B1B3A`, lienzo `#F8FAFC`, tarjetas `#FFFFFF`, CTA Naranja de Acción `#F25C1F` (`#D94A12` hover, borde `#B83B0B`), Verde de Éxito `#16A34A`/`#15803D` (3 años y `S/ 0`), Cobalto `#1D4ED8` (universitaria), Ámbar `#D97706`/`#92400E` (Opción C y alertas de mudanza).
   - Cinética ágil (`60ms–160ms cubic-bezier(0.19, 1, 0.22, 1)` solo en `transform`/`opacity`) y botones táctiles (`border-b-[3px]`, hundimiento `2px`).
   - Tipografía auto-hospedada (`@fontsource/bricolage-grotesque` + `@fontsource/dm-sans`) + `tabular-nums` en montos `S/` y años.
3. **Prohibiciones estrictas Anti-Slop:**
   - Cero gradientes en texto (`bg-clip-text text-transparent`), cero morado/neón en fondo oscuro, cero `Sparkles` / `✨` decorativos, cero *over-pilling* (solo 3 badges vitales), cero tarjetas anidadas, cero gráficos de telaraña/radar, cero *spinners* genéricos `"Cargando..."` (usar *Living Breadcrumb*, *Dynamic Checklist*, *Audit Trail* y *Partial Success*).
   - Cero librerías rotas/deprecadas en React 19 / Tailwind v4: prohibido instalar `html2canvas`, `tailwindcss-animate`, `vaul` o `elements.ai-sdk.dev`.
   - Cero `dangerouslySetInnerHTML` / `.innerHTML` y cero lenguaje prescriptivo (*"tu carrera ideal es"*).
4. **Privacidad Zero-PII, Sin Login y Contexto Peruano:**
   - Sin login ni cuentas de menores; continuidad 100% local (`localStorage` sanitizado + Exportar/Importar `.json` anónimo + PNG/PDF/WhatsApp) y botón fijo **"Borrar sesión"**.
   - `<html lang="es">`, único `<h1>`, 100% inputs/selects con `<label>` o `aria-label`, costos en `S/`, alerta mudanza `~S/ 1,260/mes`, licenciamiento MINEDU/SUNEDU y protocolo Línea 113 op. 5 / Línea 100.
5. **Verificación obligatoria post-cambio:**
   - Correr `npm run ui:guard` (audita reglas + paquetes prohibidos + `tsc --noEmit` + `vitest`).
   - Revisar `git diff --stat` y capturar evidencia en Playwright (`1366×860` y `390×844`) cuando cambie el layout.
