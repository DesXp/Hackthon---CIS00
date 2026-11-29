# Plan Maestro de Rediseño UI/UX y Chatbot Híbrido en Vivo (v2.1 — Verificado en Vivo)

> **Estado:** Plan validado contra el documento `Diseño_UI_UX_y_Frontend_Next.js.docx` **y** contra la inspección directa en Chromium Headless + lectura de 11 sitios de referencia reales (`v0.app`, `roadmap.sh`, `tally.so`, `granola.ai`, `shapeof.ai`, `brilliant.org`, `careerexplorer.com`, `v1.animate-ui.com`, `schoolinks.com`, `pudding.cool`, `smashingmagazine.com`).

---

## 1. Hallazgos Verificados al Inspeccionar los Referentes en Vivo

| Patrón Verificado en Vivo | Referente Real Inspeccionado | Aplicación Exacta en Rumbo v2 |
| :--- | :--- | :--- |
| **Micro-transiciones ágiles y sombras sutiles** | `v0.app`, `tally.so`, `granola.ai`, `roadmap.sh`, `animate-ui.com` | Usar transiciones rápidas de **`120ms–180ms cubic-bezier(0.4, 0, 0.2, 1)`** (nunca lentas de 500 ms) y sombras *hairline* (`0 1px 1px rgba(0,0,0,0.02), 0 4px 10px -2px rgba(0,0,0,0.05)`). |
| **Taxonomía completa *The Shape of AI*** | `shapeof.ai` (`Wayfinders`, `Inputs`, `Tuners`, `Governors`, `Trust builders`, `Identifiers`) | • **Wayfinders:** Galería visual de 10 Historias (`P01`–`P10`) + chips de inicio en portada.<br>• **Inputs:** Cartas SJT táctiles embebidas en el chat (`1, 2, 3` + `Nunca lo probé`) + texto libre.<br>• **Tuners:** Barra "¿Qué pasa si...?" (presupuesto, interruptor `S/ 0`, ciudad).<br>• **Governors:** "Orienta sin decidir" + "Borrar sesión" siempre visible.<br>• **Trust builders:** *Dynamic Checklist*, *Audit Trail*, *Thinking Toggle* y sello CSV oficial.<br>• **Identifiers:** Etiqueta persistente de IA y modo activo. |
| **Segmentación dual + Sello de privacidad en portada** | `brilliant.org` (`I'm a learner` / `I'm a parent or teacher` + `kidSAFE`) | Selector dual **"Soy estudiante" / "Soy mamá, papá o tutor"** + sello visible **"Zero-PII · Sin cuentas · Ley 29733 Perú"** en la primera pantalla `16:9`. |
| **5 Patrones de Transparencia Agéntica** | `smashingmagazine.com` (Victor Yocco, may. 2026) | 1. **Living Breadcrumb** (chat rápido 1–2 s).<br>2. **Dynamic Checklist** (cruce de 40 carreras `[Listo] · [En curso] · [Pendiente]`).<br>3. **Audit Trail (`Ver por qué`)** en cada ruta.<br>4. **Thinking Toggle (`Ver proceso del motor`)** con logs sanitizados (sin exponer secretos).<br>5. **Partial Success / Disentangling:** si el LLM externo falla (`429`/timeout), mostrar con calma *"Catálogo oficial auditado [Listo] · Respaldo determinista activado"* (nunca un error rojo alarmista). |
| **Answer Piping + Recálculo Instantáneo** | `tally.so` | El agente cita explícitamente lo que eligió el joven en el turno anterior (*"Como te da energía X y tu presupuesto es S/ 500 en Cusco..."*) y los *Tuners* recalculan alertas y orden al instante. |
| **Impacto IA vs. Ventaja Humana** | `careerexplorer.com` | Dentro de la pestaña *Radar IA* de cada ruta: mostrar par visual **Exposición IA (`0–100`) vs. Ventaja Humana (`0–100`)**, separando tareas **↑ automatizadas** vs. **↓ protegidas**. |
| **Onboarding con atajos + micro-reacción** | `duolingo.com` (Screenrove) + `schoolinks.com` | Teclas **`1, 2, 3`** en cartas SJT + reacción empática de 1–2 frases inmediata tras cada selección + paridad visual absoluta entre 3 años técnicos y 5–7 años universitarios. |
| **Cero tooltips solo-hover ni steppers ocultos** | `pudding.cool` | Etiquetas siempre visibles en barras horizontales (sin gráficos de telaraña) y en móvil pestañas fijas superiores (`Conversación` / `Mis 3 rutas`) con contador en vivo. |

---

## 2. Arquitectura de Dos Vistas y Componentes Modulares (< 450 líneas c/u)

```mermaid
flowchart LR
  subgraph V1["Vista 1: Portada Productiva 16:9 (0 a 5 s)"]
    HERO["Hero + Selector Dual: Estudiante / Familia + Sello Zero-PII"]
    GAL["Galeria Visual: Historias Reales del Peru P01-P10"]
    HERO --> GAL
  end

  subgraph V2["Vista 2: Espacio Hibrido 42% / 58%"]
    CHAT["Izquierda 42%: Chat Vivo POST /api/chat + Cartas SJT 1-2-3 + Living Breadcrumb"]
    CANVAS["Derecha 58%: Barras Horizontales + Dynamic Checklist + Tuners + 3 Rutas + Audit Trail"]
    FAM["Modo Familia 1 Pag: Ensayo WhatsApp + PNG modern-screenshot + PDF A4"]
    CHAT <--> CANVAS
    CANVAS --> FAM
  end

  HERO -->|1 clic sin registro| CHAT
  GAL -->|Precarga caso real| CHAT
```

---

## 3. Plan de Implementación en 4 Bloques (React 19 + Tailwind CSS v4)

### Bloque 1 — Dependencias Verificadas y Sistema de Diseño (`@theme inline`)
* Instalar paquetes open-source 100% compatibles con React 19 y Tailwind v4:
  * `motion` (`motion/react` — 60 fps en `transform`/`opacity`)
  * `sonner` (notificaciones limpias)
  * `modern-screenshot` (captura PNG compatible con `oklch()`; prohibido `html2canvas`)
  * `tw-animate-css` (reemplazo oficial de `tailwindcss-animate`)
  * Tipografía auto-hospedada (`@fontsource/bricolage-grotesque` + `@fontsource/dm-sans` para **Brújula Solar**, o `@fontsource/fraunces` + `@fontsource/plus-jakarta-sans` para **Cuaderno de Ruta** — cero errores CORS al generar PNG).
* Opcional para streaming fluido en el chat: `streamdown` (con `@source "../node_modules/streamdown/dist/*.js";` en `globals.css`) o renderizado incremental seguro sin `dangerouslySetInnerHTML`.
* Definir tokens WCAG AA/AAA en `src/app/globals.css`, `tabular-nums` en todas las cifras `S/` y años, y `@page { size: A4; margin: 12mm; }` en `@media print`.

### Bloque 2 — Agente Conversacional Real en Vivo (`POST /api/chat`)
* Crear `src/lib/chat-agent.ts` y `src/app/api/chat/route.ts` con:
  * **PII Shield Pre-LLM** + **Circuit-Breaker de crisis** (Línea 113 / Línea 100) + **Rate limit** + **Zod**.
  * **Answer Piping** (recibe estado actual de SJT, presupuesto, ciudad, rol estudiante/familia y las 3 rutas calculadas del CSV).
  * **3 modos en vivo:** (1) micro-reacciones empáticas + traductor de pasiones reales (*videojuegos, música, anime*) a carreras puente, (2) respuestas post-resultados ancladas 100% al CSV (0% alucinación), y (3) **Co-piloto Modo Familia** para ensayar objeciones reales y redactar mensaje WhatsApp.
  * **Cascada SLA con *Partial Success* transparente:** `Gemini 3.5 Flash-Lite → Groq → OpenRouter → Determinista Local`.
* Agregar pruebas unitarias en `tests/eval_benchmark.test.ts` para `/api/chat`.

### Bloque 3 — Interfaz Híbrida Productiva (`src/components/`)
* `LandingHero.tsx`: Portada 16:9 con selector dual, caja de inicio rápido, sello Zero-PII y **Galería Visual de Historias (`P01`–`P10`)**.
* `WorkspaceSplit.tsx`: Layout `42% / 58%` (escritorio) + pestañas fijas con contador (móvil) + barra de contexto activo estilo Linear + **Thinking Toggle** sanitizado + botón fijo **"Borrar sesión"**.
* `LiveChatPanel.tsx`: Burbujas cortas (2–3 frases), **Living Breadcrumb**, **cartas SJT táctiles embebidas** (atajos `1, 2, 3`, `+ Me da energía`, `− Delegar`, `Nunca lo probé`), chips de ensayo familiar y caja de texto siempre abierta.
* `LiveCanvasPanel.tsx`: Barras horizontales de afinidad animadas con `motion`, **Dynamic Checklist**, barra de **Tuners "¿Qué pasa si...?"** (presupuesto, `Priorizar S/ 0`, ciudad con alerta mudanza `~S/ 1,260/mes`) y 3 `RouteCard` renovadas (*Ruta escalonada Ley 30512* · *Radar IA estilo CareerExplorer* · *Micro-reto 7 días* + *Audit Trail*).
* `FamilySheetPanel.tsx`: Ficha de 1 página con botón **Compartir WhatsApp / Descargar PNG** (`modern-screenshot` + `navigator.share` con respaldo descarga PC) y **Imprimir / PDF A4**.

### Bloque 4 — Coreografía de Demo 60 s, Auditoría Playwright y Push en Español
* Recorrido cronometrado: `0–5s` Portada + Historia (`P08`/`P03`) → `5–20s` Carta SJT (`1, 2, 3`) + Chat vivo → `20–38s` *Dynamic Checklist* + 3 Rutas + *Tuner S/ 0* + *Radar IA* → `38–52s` Co-piloto Modo Familia WhatsApp → `52–60s` Exportar Ficha PNG/PDF + **"Borrar sesión"**.
* Auditoría obligatoria: `npm run ui:guard` (incluyendo verificación anti-`Sparkles` y anti-spinner genérico) + `npm run build` + capturas **Playwright** (`1366×860` y `390×844`, `0` errores, `0` desborde).
