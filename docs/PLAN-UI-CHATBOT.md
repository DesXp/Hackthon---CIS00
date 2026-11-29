# Plan Maestro de Rediseño UI/UX y Chatbot Híbrido en Vivo (v2)

> **Estado:** Plan listo para aprobación antes de tocar código en `src/components/` o `src/app/`.  
> **Fuentes integradas:** `Diseño_UI_UX_y_Frontend_Next.js.docx` · [`docs/UI-GOVERNANCE.md`](./UI-GOVERNANCE.md) · [`docs/SPEC.md`](./SPEC.md) · [`docs/diagnostico-ux-y-flujo-chatbot.md`](./diagnostico-ux-y-flujo-chatbot.md).

---

## 1. Arquitectura de Dos Vistas Continuas (Landing-a-App Productiva)

En lugar de un formulario estático o una portada vacía, **Rumbo v2** opera como una secuencia fluida pensada para escritorio **16:9** (demo de 60 s y auditorio UNI) y totalmente adaptable a móvil:

```mermaid
flowchart LR
  subgraph V1["Vista 1: Portada Productiva (0 a 5 s)"]
    HERO["Hero 16:9 + Selector Dual: Estudiante / Familia"]
    CTA["Caja de Inicio Rapido + Conversar sin cuenta"]
    GAL["Galeria Visual: Historias Reales del Peru P01-P10"]
    HERO --> CTA
    HERO --> GAL
  end

  subgraph V2["Vista 2: Espacio Hibrido 42% / 58%"]
    CHAT["Izquierda 42%: Chat IA en Vivo + Cartas SJT 1-2-3 + Living Breadcrumb"]
    CANVAS["Derecha 58%: Barras de Afinidad + Checklist Dinamica + 3 Rutas + Tuners En Vivo"]
    FAM["Pestana Modo Familia: Co-piloto WhatsApp + Ficha 1 Pag PNG/PDF"]
    CHAT <--> CANVAS
    CANVAS --> FAM
  end

  CTA -->|1 clic sin registro| CHAT
  GAL -->|Precarga historia real| CHAT
```

---

## 2. Qué Cambia Exactamente Frente a la v1

| Dimensión | Versión v1 (Base actual) | Versión v2 (Plan de Rediseño) |
| :--- | :--- | :--- |
| **Entrada / Portada** | Entra directo a formulario con tira técnica `P01..P10` arriba. | **Portada Hero-Workspace** (estilo v0 + Brilliant + Linear): promesa clara, **selector dual** (*"Soy estudiante"* / *"Soy mamá, papá o tutor"*), caja de inicio inmediato y **Galería de Historias del Perú** (tarjetas humanas con ciudad + conflicto real). |
| **Agente Conversacional** | Sin chat en vivo; solo formulario de 6 pasos. | **Chatbot Híbrido en Vivo (`POST /api/chat`)** a la izquierda (`42%`): burbujas cortas (2–3 frases), **cartas SJT táctiles embebidas** (con teclas `1, 2, 3`, `+ Me da energía`, `− Prefiero delegar`, `Nunca lo probé`), caja de texto libre siempre activa y **Co-piloto Modo Familia** para ensayar objeciones reales. |
| **Tiempos de Carga** | Spinner circular genérico `"Cargando..."`. | **Transparencia Agéntica** (Smashing Magazine 2026): **Living Breadcrumb** en chat, **Dynamic Checklist** al cruzar las 40 carreras y **Audit Trail (`Ver por qué`)** en cada tarjeta. |
| **Panel Visual Derecho** | Tarjetas solo al final, sin recálculo vivo. | **Lienzo vivo (`58%`)** estilo Claude Artifacts / Gemini Notebook: barras horizontales de afinidad actualizándose en vivo (sin gráficos de telaraña), **barra de Tuners "¿Qué pasa si...?"** (presupuesto, interruptor `Priorizar S/ 0`, ciudad con alerta mudanza `~S/ 1,260/mes`) y 3 tarjetas de paridad técnica/universitaria con 3 sub-pestañas (*Línea de tiempo Ley 30512* · *Radar IA estilo CareerExplorer* · *Micro-reto 7 días*). |
| **Exportación Familia** | Solo texto copiable + `window.print()`. | **Ficha Modo Familia de 1 página** exportable a **PNG nítido (`modern-screenshot`, compatible con Tailwind v4 `oklch()`)**, compartir directo vía `navigator.share` / WhatsApp y **PDF limpio A4 (`@media print`)**. |
| **Estética y Tacto** | Beige/crema plano con íconos `<Sparkles />`. | **Estética "Brújula Solar"** (WCAG AA/AAA, `#F8FAFC` + Cobalto `#1D4ED8` + Coral `#C2410C` + Esmeralda `#047857` exclusivo S/ 0 + **Bricolage Grotesque** + `tabular-nums` + bordes táctiles `border-b-[3px]` + animaciones `motion/react` a 60 fps + **0 íconos `Sparkles`**). |

---

## 3. Plan de Implementación en 4 Bloques Limpios (Estimado: ~1 jornada)

### Bloque 1 — Dependencias Seguras y Sistema de Diseño (`Brújula Solar` + Tokens `@theme inline`)
* Instalar únicamente librerías validadas para React 19 + Tailwind v4: `motion`, `sonner`, `modern-screenshot`, `@fontsource/bricolage-grotesque`.
* Configurar tokens WCAG AA/AAA en `src/app/globals.css` (`@theme inline`, `tabular-nums`, reglas `@page` A4 en `@media print`) y actualizar `src/app/layout.tsx`.
* **Verificación:** `npm run ui:guard` en verde.

### Bloque 2 — Endpoint Conversacional en Vivo (`POST /api/chat`) con Seguridad OWASP LLM
* Crear `src/lib/chat-agent.ts` + `src/app/api/chat/route.ts` conectados al motor determinista, `PII Shield Pre-LLM`, `Circuit-Breaker` de crisis (Línea 113/100) y cascada SLA (`Gemini 3.5 Flash-Lite → Groq → OpenRouter → Determinista Local`).
* Soportar 3 modos conversacionales anclados a las 40 carreras oficiales (0% alucinación):
  1. **Descubrimiento guiado:** responde empáticamente en 2–3 frases tras cada carta SJT o duda libre y traduce pasiones reales (*videojuegos, música, anime*) a carreras puente.
  2. **Preguntas post-resultados:** responde dudas concretas sobre las 3 rutas, costos, mudanza o licenciamiento MINEDU/SUNEDU.
  3. **Ensayo Modo Familia:** ante objeciones de padres (*"Quieren Medicina"*, *"Del arte no se vive"*, *"Técnica vale menos"*), redacta guiones respetuosos y mensajes listos para WhatsApp.
* Agregar tests en `tests/eval_benchmark.test.ts` cubriendo `/api/chat` (PII, crisis, anti-prescripción y anclaje CSV).

### Bloque 3 — Interfaz Híbrida Productiva (Componentes Modulares < 450 líneas c/u)
* `src/components/LandingHero.tsx`: Portada 16:9 con selector dual (*Estudiante / Familia*), inicio rápido sin registro y **Galería de Historias Reales del Perú (`P01`–`P10`)** con tarjetas humanas.
* `src/components/WorkspaceSplit.tsx`: Contenedor dividido `42% / 58%` en escritorio y pestañas fijas con contador de novedades en móvil + barra superior limpia con botón **"Borrar sesión"** y estado Zero-PII.
* `src/components/LiveChatPanel.tsx`: Hilo conversacional con burbujas cortas, **Living Breadcrumb**, **cartas SJT táctiles embebidas** (con atajos de teclado `1`, `2`, `3` y botón `"Nunca lo probé"`), chips de ensayo familiar y caja de texto siempre disponible.
* `src/components/LiveCanvasPanel.tsx`: Barras horizontales de afinidad en tiempo real, **Dynamic Checklist** de auditoría, barra **Tuners "¿Qué pasa si...?"** (presupuesto, `Priorizar S/ 0`, ciudad), las 3 `RouteCard` mejoradas (pestañas internas: *Línea de tiempo* / *Radar IA* / *Reto 7 días* + *Audit Trail*) y `FamilySheetPanel.tsx` con exportación PNG (`modern-screenshot`), WhatsApp (`navigator.share`) y PDF A4.

### Bloque 4 — Coreografía de Demo 60 s, Auditoría Playwright y Despliegue
* Verificar el recorrido exacto de 60 segundos: `0–5s` Portada + Historia (`P08`/`P03`) → `5–20s` Carta SJT + Chat vivo → `20–38s` Dynamic Checklist + 3 Rutas + Tuner `S/ 0` + Radar IA → `38–52s` Co-piloto Modo Familia WhatsApp → `52–60s` Exportar Ficha 1 pág + **"Borrar sesión"**.
* Correr `npm run ui:guard` + `npm run build` + auditoría visual **Playwright** (`1366×860` y `390×844`) asegurando `0` errores de consola/red y `0` *AI slop*.
* Subir a GitHub con commits en español y dejar listo para deploy en Vercel.
