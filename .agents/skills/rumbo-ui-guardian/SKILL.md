---
name: rumbo-ui-guardian
description: Reglas estrictas anti-slop v2 y verificación obligatoria cada vez que se edite la interfaz visual (src/components/ o src/app/) de Rumbo Vocacional IA.
---
# Rumbo UI Guardian v2 (Anti-Slop Cosmético/Estructural & Gobernanza Visual)

Usa siempre este protocolo antes y después de cualquier cambio en `src/components/` o `src/app/`:

1. **Cambio quirúrgico y modular:** Edita solo los bloques necesarios; mantén cada archivo UI por debajo de 500–620 líneas y respeta la frontera Server/Client de Next.js 15 (`"use client"` solo en islas interactivas).
2. **Estética verificada WCAG AA/AAA (`docs/UI-GOVERNANCE.md`):**
   - Modo diurno de alto contraste (**Brújula Solar**: `#F8FAFC` / `#FFFFFF` / `#0F172A` / Cobalto `#1D4ED8` / Coral `#C2410C` / Esmeralda `#047857` solo para S/ 0 y técnicas / Ámbar `#92400E` para mudanza; o **Cuaderno de Ruta** si el equipo lo elige).
   - Tipografía auto-hospedada (`@fontsource` — cero fallos CORS al exportar PNG con `modern-screenshot`) + `tabular-nums` en montos `S/` y años.
3. **Prohibiciones estrictas Anti-Slop:**
   - Cero gradientes en texto (`bg-clip-text text-transparent`), cero morado/neón en fondo oscuro, cero `Sparkles` / `✨` decorativos, cero *over-pilling* (solo 3 badges vitales), cero tarjetas anidadas, cero gráficos de telaraña/radar, cero *spinners* genéricos `"Cargando..."` (usar *Living Breadcrumb*, *Dynamic Checklist* y *Audit Trail*).
   - Cero librerías rotas/deprecadas en React 19 / Tailwind v4: prohibido instalar `html2canvas`, `tailwindcss-animate`, `vaul` o `elements.ai-sdk.dev`.
   - Cero `dangerouslySetInnerHTML` / `.innerHTML` y cero lenguaje prescriptivo (*"tu carrera ideal es"*).
4. **Cicatrices reales del Perú y accesibilidad:**
   - `<html lang="es">`, único `<h1>`, 100% inputs/selects con `<label>` o `aria-label`, botón **"Borrar sesión"** visible siempre, costos en `S/`, alerta mudanza `~S/ 1,260/mes`, licenciamiento MINEDU/SUNEDU y protocolo Línea 113 / 100.
5. **Verificación obligatoria post-cambio:**
   - Correr `npm run ui:guard` (audita reglas + paquetes prohibidos + `tsc --noEmit` + `vitest`).
   - Revisar `git diff --stat` y capturar evidencia en Playwright (`1366×860` y `390×844`) cuando cambie el layout.
