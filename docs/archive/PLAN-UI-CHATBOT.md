# Plan Maestro de Rediseño UI/UX y Chatbot Híbrido en Vivo (v3.0)

> **Estado:** Especificación visual, funcional y de privacidad alineada para construir Rumbo v2 en Next.js 15 + React 19 + Tailwind CSS v4.

---

## 1. Principios de Diseño e Interacción de Rumbo

| Pilar de Producto | Especificación Concreta en Rumbo v2 |
| :--- | :--- |
| **Identidad visual viva sin saturación** | Cabecera hero en **Azul Marino Rumbo (`#0B1B3A`)** sobre lienzo suave (`#F8FAFC`) con tarjetas limpias (`#FFFFFF`), franjas superiores semánticas (**Verde de Éxito `#16A34A`** Técnica/`S/ 0`, **Cobalto** Universitaria, **Ámbar** Opción C) y botones CTA en **Naranja de Acción (`#F25C1F`)**. |
| **Cinética ágil y respuesta táctil** | Transiciones rápidas de **`60ms–160ms`** con curva **`cubic-bezier(0.19, 1, 0.22, 1)`** (solo `transform`/`opacity`), botones y tarjetas con borde táctil (`border-b-[3px]`) que bajan `2px` al presionar y sombras sutiles (*hairline*). |
| **Chat flotante / pop-up acoplable sincronizado** | Botón/ventana flotante compacta (*"Hablar con Rumbo"*) que con 1 clic se acopla en panel lateral y **actualiza en tiempo real el lienzo visual derecho** (gráficas, filtros y 3 rutas) conforme avanza la conversación. |
| **Descubrimiento conversacional lúdico (anti-formulario)** | Micro-tarjetas situacionales (SJT) embebidas en el chat con atajos **`1, 2, 3`** (`+ Me da energía`, `− Prefiero delegar`, `Nunca lo probé`), micro-reacciones empáticas de 2–3 frases y traductor de pasiones reales a carreras puente del catálogo. |
| **4 Visualizaciones clave legibles en 60 s** | 1. **Barras horizontales de afinidad** en vivo (Top 4 áreas).<br>2. **Línea de tiempo escalonada (`3 vs. 5–7 años`) + costo estimado** (con alerta de mudanza `~S/ 1,260/mes` y convalidación Ley 30512).<br>3. **Medidor doble Impacto IA vs. Ventaja Humana (2026–2030)**.<br>4. **Termómetro de ajuste al presupuesto** reaccionando en vivo al deslizador (`S/ 300–1,800`) y al interruptor **`Solo S/ 0`**. |
| **5 Patrones de transparencia agéntica** | 1. **Living Breadcrumb** en chat.<br>2. **Dynamic Checklist** en cruce de 40 carreras (`[Listo] · [En curso] · [Pendiente]`).<br>3. **Audit Trail (`Ver por qué`)** en cada ruta.<br>4. **Thinking Toggle** con bitácora sanitizada.<br>5. **Partial Success** sereno si se activa el motor determinista de respaldo. |
| **Cero Login + Continuidad Local Zero-PII** | Acceso en 1 clic sin registro ni datos personales de menores. Incluye **auto-guardado local en el navegador** (`localStorage` sanitizado), **Exportar / Importar avance (`.json` anónimo)** para retomar después sin repetir todo, exportación de resumen (**WhatsApp / PNG / PDF A4**) y botón fijo **"Borrar sesión"**. |
| **Segmentación dual desde portada** | Selector **"Soy estudiante" / "Soy mamá, papá o tutor"** + **Galería Visual de 10 Historias del Perú (`P01`–`P10`)** + sello visible **"Zero-PII · Sin cuentas · Ley 29733 Perú"**. |

---

## 2. Arquitectura de Dos Vistas y Chat Flotante / Acoplable

```mermaid
flowchart LR
  subgraph V1["Vista 1: Portada Viva 16:9 (0 a 5 s)"]
    HERO["Hero Azul Marino + Selector Estudiante/Familia + Sello Zero-PII"]
    GAL["Galeria Visual: 10 Historias del Peru P01-P10 + Retomar Avance JSON"]
    HERO --> GAL
  end

  subgraph V2["Vista 2: Lienzo Visual Dinamico + Chat Flotante/Acoplable"]
    CHAT["Chat Vivo POST /api/chat: Flotante Pop-up o Acoplado + Cartas SJT 1-2-3 + Guardar/Exportar Avance"]
    CANVAS["Lienzo Principal Derecho: 4 Graficas Vivas + Tuners S/ 0 + 3 Rutas + Audit Trail"]
    FAM["Modo Familia 1 Pag: Ensayo WhatsApp + PNG modern-screenshot + PDF A4"]
    CHAT <--> CANVAS
    CANVAS --> FAM
  end

  HERO -->|1 clic sin login| CANVAS
  GAL -->|Precarga historia| CHAT
```

---

## 3. Plan de Implementación en 4 Bloques (React 19 + Tailwind CSS v4)

### Bloque 1 — Dependencias Verificadas y Sistema de Diseño (`@theme inline`)
* Instalar paquetes open-source compatibles con React 19 y Tailwind v4:
  * `motion` (`motion/react` — 60 fps en `transform`/`opacity`)
  * `sonner` (notificaciones limpias)
  * `modern-screenshot` (captura PNG compatible con `oklch()`; prohibido `html2canvas`)
  * `tw-animate-css` (reemplazo oficial de `tailwindcss-animate`)
  * Tipografía auto-hospedada: `@fontsource/bricolage-grotesque` + `@fontsource/dm-sans` (cero errores CORS al exportar PNG).
* Configurar paleta **"Estudio Vivo Rumbo"** y variables de cinética en `src/app/globals.css`, `tabular-nums` en todas las cifras `S/` y años, y `@page { size: A4; margin: 12mm; }` en `@media print`.

### Bloque 2 — Agente Conversacional Real en Vivo (`POST /api/chat`) y Continuidad Local
* Crear `src/lib/chat-agent.ts` y `src/app/api/chat/route.ts` con:
  * **PII Shield Pre-LLM** + **Circuit-Breaker de crisis** (Línea 113 op. 5 / Línea 100) + **Rate limit** + **Zod**.
  * **Answer Piping:** cita explícitamente decisiones, presupuesto, ciudad y rol del usuario.
  * **3 modos en vivo:** (1) micro-reacciones empáticas + traductor de pasiones a carreras puente, (2) preguntas libres post-resultados ancladas 100% al catálogo oficial de 40 carreras (0% alucinación), y (3) **Co-piloto Modo Familia** (ensayo de objeciones reales + mensaje WhatsApp).
  * **Cascada SLA con *Partial Success*:** `Gemini 3.5 Flash-Lite → Groq → OpenRouter → Determinista Local`.
* Crear `src/lib/session-storage.ts` (100% en cliente, Zero-PII):
  * Auto-guardado en `localStorage` con sanitización previa (`redactPii`) antes de escribir.
  * Exportación e importación validada con Zod de archivo `mi-avance-rumbo.json` (solo respuestas SJT, filtros, historial de chat sanitizado y rutas).
  * Limpieza total en 1 clic con **"Borrar sesión"**.
* Agregar pruebas unitarias en `tests/eval_benchmark.test.ts` para `/api/chat` y serialización Zero-PII.

### Bloque 3 — Interfaz Modular (`src/components/`, < 500 líneas c/u)
* `LandingHero.tsx`: Portada `16:9` con banda superior **Azul Marino `#0B1B3A`**, selector dual (`Estudiante` / `Mamá o Papá`), sello Zero-PII, botón **"Retomar avance (.json)"** y **Galería Visual de 10 Historias (`P01`–`P10`)**.
* `WorkspaceShell.tsx`: Lienzo principal dinámico + barra superior de contexto, **Thinking Toggle** sanitizado, botón **"Guardar / Exportar avance"** y botón fijo **"Borrar sesión"**.
* `FloatingChatAssistant.tsx`: Ventana de chat **flotante/pop-up** con botón de acoplar al costado izquierdo (`1 clic` alterna entre pop-up flotante y panel lateral sincronizado), burbujas cortas (2–3 frases), **Living Breadcrumb**, **cartas SJT táctiles embebidas** (`1, 2, 3`), chips de Modo Familia e historial descargable.
* `LiveAnalyticsCanvas.tsx`: Las **4 gráficas clave en vivo** (barras horizontales de afinidad, línea de tiempo `3 vs. 5–7 años` + costo/mudanza, medidor doble IA vs. Humano, termómetro de presupuesto), **Dynamic Checklist**, barra **Tuners "¿Qué pasa si...?"** y las 3 `RouteCard` renovadas con *Audit Trail (`Ver por qué`)*.
* `FamilySheetPanel.tsx`: Ficha de 1 página lista para **WhatsApp**, descarga **PNG** (`modern-screenshot`) e impresión **PDF A4**.

### Bloque 4 — Coreografía de Demo 60 s, Auditoría Playwright y Push en Español
* Recorrido cronometrado: `0–5s` Portada viva + Historia real → `5–20s` Chat flotante/acoplado + Carta SJT (`1, 2, 3`) actualizando gráficas en vivo → `20–38s` *Dynamic Checklist* + 3 Rutas + *Tuner S/ 0* + *Radar IA* → `38–52s` Co-piloto Modo Familia WhatsApp → `52–60s` Exportar avance/PNG + **"Borrar sesión"**.
* Auditoría obligatoria: `npm run ui:guard` + `npm run build` + capturas **Playwright** (`1366×860` y `390×844`, `0` errores, `0` desborde).
