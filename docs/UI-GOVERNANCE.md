# Reglas de Gobernanza Visual y Guardián Anti-Slop v2 (`UI-GOVERNANCE.md`)

> **Propósito:** Blindar la calidad visual, accesibilidad WCAG AA/AAA, compatibilidad técnica (Next.js 15 + React 19 + Tailwind CSS v4) y carácter peruano auténtico de **Rumbo · Orientador Vocacional IA**, evitando tanto el *AI slop cosmético* como el *AI slop estructural* cada vez que un humano o un agente edite `src/components/` o `src/app/`.
>
> **Base:** Investigación validada en `Diseño_UI_UX_y_Frontend_Next.js.docx` + benchmark de 12 plataformas de vanguardia (Linear, v0, Duolingo, Brilliant, SchooLinks, CareerExplorer, roadmap.sh, Gemini Notebook, Perplexity Projects, Tally, Granola, The Pudding).

---

## 1. Reglas Anti-Slop (Cosméticas y Estructurales)

Cualquier intervención en la interfaz **DEBE** cumplir estas 8 reglas estrictas:

1. **Ediciones Quirúrgicas (Cero Reescritura Innecesaria):**
   * Mantener componentes modulares (< 500 líneas por archivo) y modificar solo el bloque objetivo.
2. **Modo Diurno de Alto Contraste (WCAG 2.1 AA / AAA):**
   * **Prohibido:** fondos oscuros con morado/neón, *glassmorphism* borroso, textos con gradiente CSS (`bg-clip-text text-transparent`), sombras luminosas o efectos 3D pesados (Three.js/shaders).
   * **Prohibido también el cliché por rebote:** evitar copiar el combo genérico *"crema + serif + terracota"* sin justificación de contraste.
3. **Cero Íconos Mágicos Decorativos (`Sparkles` / `✨`):**
   * Eliminar `Sparkles` y emojis de estrellitas en botones o cabeceras. Usar iconografía lineal sobria (`lucide-react`, trazo `1.75px`) con sentido funcional real.
4. **Cero *Over-Pilling* ni Tarjetas Anidadas (*Shadcn Slop*):**
   * No encerrar cada dato en una pastilla de color ni anidar tarjetas dentro de tarjetas (>2 niveles).
   * Reservar pastillas cromáticas **exclusivamente** para las 3 señales vitales: **`Oferta pública S/ 0`**, **`Duración 3 años / 5–7 años`** y **`Radar IA`**.
5. **Cero Muro de Texto en el Chat y Cero Gráficos de Araña/Radar Confusos:**
   * Máximo **2–3 frases por burbuja del agente**; mover cifras y comparativas al panel visual derecho.
   * Para perfiles de afinidad y tiempos, usar **barras horizontales limpias con etiquetas siempre visibles** y **nodos de línea de tiempo**, nunca gráficos de telaraña/radar difíciles de leer en una demo rápida.
6. **Transparencia Agéntica (Prohibido *Spinners* Genéricos `"Cargando..."`):**
   * Reemplazar cualquier círculo giratorio genérico por los 3 patrones de transparencia IA:
     * **Living Breadcrumb** (chat rápido 1–2 s): *"Revisando catálogo oficial Manantial…"* → *"Redactando respuesta simple…"*.
     * **Dynamic Checklist** (cruce de 40 carreras): lista viva de pasos `[Listo] · [En curso] · [Pendiente]`.
     * **Audit Trail (`Ver por qué`)**: recibo trazable en cada una de las 3 tarjetas de carrera.
7. **"Cicatrices Reales" del Contexto Peruano Siempre Visibles:**
   * Todas las cifras en soles (`S/`) y duraciones deben usar `tabular-nums`.
   * Mostrar explícitamente oferta pública `S/ 0`, alerta de manutención al migrar (`~S/ 1,260/mes`), verificación de licenciamiento **MINEDU/SUNEDU**, botón fijo **"Borrar sesión"** (Zero-PII) y protocolo **Línea 113 / Línea 100**.
8. **Accesibilidad DOM, Fronteras Server/Client y Móvil:**
   * `<html lang="es">`, único `<h1>`, 100% de inputs/selects/textareas con `<label>` o `aria-label`, `0` desborde horizontal en móvil (`390×844` px) y `"use client"` únicamente en islas interactivas.

---

## 2. Direcciones Estéticas Verificadas (WCAG 2.1 AA / AAA)

Definir la paleta elegida en `@theme inline` de `src/app/globals.css`:

### Dirección Recomendada — **"Brújula Solar" (Estudio Productivo Diurno 16:9)**
Ideal para proyectores de auditorio (Final UNI), video demo de 60 s y sensación de web app comercial de primer nivel:
* **Lienzo y texto:** Fondo `#F8FAFC` · Tarjetas `#FFFFFF` · Tinta `#0F172A` *(17.06:1 AAA)* · Secundario `#475569` *(7.24:1 AAA)*.
* **Acentos semánticos:**
  * **Azul Cobalto** `#1D4ED8` *(6.70:1 AA; `#1E40AF` sobre `#EFF6FF` 8.01:1 AAA)* → foco del workspace y rutas universitarias.
  * **Coral Solar** `#C2410C` *(5.18:1 AA)* → acción principal (CTA) y señales de energía.
  * **Esmeralda** `#047857` *(5.21:1 AA sobre `#ECFDF5`)* → **exclusivo** para `Oferta pública S/ 0` y rutas técnicas de 3 años.
  * **Ámbar** `#92400E` *(6.84:1 AA)* → alertas de mudanza y costos ocultos (`~S/ 1,260/mes`).
* **Bordes táctiles:** Inputs `#64748B` *(4.55:1 AA)* · Foco `#1D4ED8` · Borde inferior táctil (`border-b-[3px]`) en cartas SJT y botones con hundimiento de `1px` al clic.
* **Tipografía (auto-hospedada sin errores CORS al exportar PNG):** **Bricolage Grotesque** (titulares) + **DM Sans** (interfaz/chat).

### Dirección Alternativa — **"Cuaderno de Ruta" (Editorial Cálido Sereno)**
* **Lienzo y texto:** Papel cálido `#FAF8F3` · Tarjetas `#FFFFFF` · Tinta `#1C1917` *(16.48:1 AAA)* · Secundario `#57534E` *(7.19:1 AAA)*.
* **Acentos:** Verde Bosque `#0F5C4E` *(7.89:1 AAA)* + Azul Pizarra `#1E40AF` + Ocre `#9A4208` puntual + Alerta `#B91C1C`.
* **Tipografía:** **Fraunces** (titulares) + **Plus Jakarta Sans** (interfaz/chat).

---

## 3. Reglas de Dependencias Frontend (React 19 + Tailwind CSS v4 — Nov 2026)

| Capa | ✅ Permitido / Recomendado (Gratis MIT) | ❌ Prohibido (Deprecado o Roto en 2026) |
| :--- | :--- | :--- |
| **Animaciones** | `motion` (importar desde `motion/react`, solo `transform`/`opacity` a 60 fps) | `framer-motion` legado, `Three.js`, shaders pesados |
| **UI Base y Avisos** | Componentes accesibles Radix / `shadcn/ui` + `lucide-react` + `sonner` + `tw-animate-css` | `tailwindcss-animate` (deprecado), `toast` antiguo, `vaul` (sin mantenimiento) |
| **Chat y Streaming** | Endpoint `/api/chat` + renderizado incremental limpio (o Vercel AI SDK + `Streamdown`) | `elements.ai-sdk.dev` (deprecado nov 2026), `react-markdown` sin soporte streaming |
| **Visualizaciones** | SVG limpio animado con `motion` (barras horizontales + línea de tiempo) | Gráficos radar/telaraña, `Recharts v2` (rompe React 19), `Visx` |
| **Exportar Modo Familia** | `modern-screenshot` (soporta `oklch()`) + `navigator.share` + `@media print` A4 | `html2canvas` (**falla con `oklch()` de Tailwind v4**) |

---

## 4. Verificación Obligatoria Antes de Cada `git push`

```bash
# 1. Auditar reglas anti-slop, dependencias prohibidas, TypeScript y tests P01-P10
npm run ui:guard

# 2. Revisar alcance exacto del cambio
git diff --stat src/
```

Adicionalmente, cualquier cambio de layout debe validarse con capturas en **Playwright Chromium** en escritorio (`1366×860`) y móvil (`390×844`) verificando `0` errores de consola, `0` peticiones HTTP ≥ 400 y `0` desborde horizontal.
