# Arquitectura Core de UI y Matriz TDD/SDD (`UI-CORE.md`)

> **Metodología:** SDD / TSDD (*Spec-Driven & Test-Driven Development*)  
> **Estado:** v2.0 — Arquitectura frontend real sincronizada con `src/`  
> **Documentos hermanos:** [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) · [`UI-DESIGN.md`](./UI-DESIGN.md) · [`SPEC.md`](./SPEC.md)

---

## 1. Frontera Arquitectónica (Qué NO se toca vs. Capa UI)

El rediseño respeta una separación estricta entre el **Core de Dominio/Datos** (inmutable) y la **Capa de Presentación UI** (evolucionable por fases):

| Capa | Archivos | Regla de Gobernanza |
| :--- | :--- | :--- |
| **Core de Datos Oficiales** | `data/raw/manantial-carreras.csv`, `data/raw/manantial-perfiles.csv`, `data/processed/carreras-enriquecimiento.json` | **No tocar.** Fuente oficial intacta (`C01`–`C40`, `P01`–`P10`). |
| **Core de Cálculo y Seguridad** | `src/lib/scoring-engine.ts`, `src/lib/llm-orchestrator.ts`, `src/lib/security.ts`, `src/lib/schemas.ts`, `src/app/api/orientar/route.ts` | **No alterar lógica ni privacidad.** Sin registro, sin BD de usuarios, PII Shield + Circuit-Breaker intactos. |
| **Adaptador de Presentación UI** | `src/lib/career-ui-meta.ts`, `src/lib/utils.ts` | Traduce datos del core a presentación humana: costos sin ambigüedad (`getCareerCostInfo`), sueldos referenciales MTPE separados (`getCareerSalaryRange`), colores fijos por plan (`getPlanTheme`) y limpieza de códigos internos (`cleanUiCopy`). |
| **Sistema de Primitivas (`shadcn/ui`)** | `src/components/ui/*` (`button`, `card`, `badge`, `tabs`, `accordion`, `dialog`, `progress`, `tooltip`) | Primitivas accesibles sobre Radix UI + CVA + Tailwind v4. Cero duplicación de estilos. |
| **Componentes de Dominio** | `src/components/rumbo/*` (`CareerAreaIcon`, `SectionHeader`, `StatChip`, `ProgressStepper`, `RouteDetailDialog`) | Bloques reutilizables compartidos entre Landing, Resultados, Catálogo y `/demo`. |
| **Pantallas y Orquestación** | `src/app/page.tsx` (Server), `src/app/demo/page.tsx` (Server), `src/components/OrientadorApp.tsx`, `LandingHero.tsx`, `ResultsView.tsx`, `RouteCard.tsx`, `FamilySimulator.tsx`, `DemoProfilesView.tsx`, `GuidedFlow.tsx`, `CareerExplorerPanel.tsx`, `LoadingChecklist.tsx` | Server Components cargan datasets; `"use client"` vive únicamente en islas interactivas. |

---

## 2. Inventario de Componentes Core (`src/components/`)

### A. Primitivas Reutilizables (`src/components/ui/`)
* **`Button` (`button.tsx`):** Variantes `primary` (`#F25C1F` + `border-b-4`), `secondary` (`#0B1B3A` + `border-b-4`), `success` (`#16A34A` + `border-b-4`), `outline`, `outlineDark`, `ghost`. Altura táctil mínima `48px` (`min-h-12`).
* **`Card` (`card.tsx`):** `forwardRef` compatible con exportación PNG (`modern-screenshot`), radio `20px`, sombra única suave y borde hairline `#E2E8F0`.
* **`Badge` (`badge.tsx`):** Pastillas `rounded-full` en `14px` (`neutral`, `brand`, `success`, `accent`, `solidBrand`, `solidSuccess`, `solidAccent`).
* **`Tabs` (`tabs.tsx`), `Accordion` (`accordion.tsx`), `Dialog` (`dialog.tsx`), `Progress` (`progress.tsx`), `Tooltip` (`tooltip.tsx`):** Basados en `@radix-ui/react-*` con accesibilidad por teclado, ARIA completo y soporte de hoja inferior en móvil para `Dialog`.

### B. Componentes de Dominio (`src/components/rumbo/`)
* **`CareerAreaIcon`:** Asigna íconos vectoriales consistentes según el área profesional (`Tecnología`, `Ingeniería`, `Salud`, `Negocios`, `Arte/Diseño`, `Derecho/Sociales`, `Construcción`, `Técnica`).
* **`SectionHeader`:** Jerarquía uniforme `H2 (24–32px)` + subtítulo `16px` para fondos claros y oscuros.
* **`StatChip`:** Envoltorio semántico de `Badge` con ícono y `tabular-nums`.
* **`ProgressStepper`:** Stepper interactivo de 4 pasos persistido en `localStorage` (`rumbo_misiones_v1`).
* **`RouteDetailDialog`:** Modal/hoja enfocado al pulsar `"Ver ruta"` en cualquier `RouteCard`.
* **`RumboAgentRail`:** Agente `/api/chat` accesible en la app principal y `/demo`; restaura localmente hasta 20 mensajes con PII evidente redactada. El código de recuperación del servidor guarda las rutas, pero no el chat.

### C. Adaptador de Datos UI (`src/lib/career-ui-meta.ts`)
* **`getCareerCostInfo(min, max)`:** Resuelve el bug histórico de texto repetido `"Pública S/ 0 disponible"`, devolviendo `publicBadge` (`"Opción pública gratuita disponible"` vs `"Sin opción pública"`), `privateDetail` (`"En privada: hasta S/ X/mes"`) y `chipText` diferenciado por carrera.
* **`getCareerSalaryRange(id)`:** Provee rangos salariales referenciales iniciales en Perú (MTPE / Mi Carrera) para `C01`–`C40` sin modificar `manantial-carreras.csv`.
* **`cleanUiCopy(text)`:** Elimina códigos internos como `(C11)` o menciones a `"CSV oficial"` en la capa de visualización sin tocar `scoring-engine.ts`.

---

## 3. Correcciones Técnicas Clave Documentadas

| Problema | Causa Raíz Identificada | Solución Aplicada | Archivo |
| :--- | :--- | :--- | :--- |
| **`1 Issue` en Next.js Dev** | 1) `CSP` bloqueaba WebSockets HMR (`connect-src 'self'` sin `ws: wss:` en dev).<br/>2) `useState(() => Date.now())` impuro en hidratación.<br/>3) Salto automático de vista al leer `localStorage` en el primer `useEffect`. | Habilitado `ws: wss:` solo en `development`; movido timestamp a `useRef` + `useEffect`; mantenido `landing` estable con acceso `"Ver mis rutas"`. Verificado: **`0 Issues`**. | `next.config.ts`, `GuidedFlow.tsx`, `OrientadorApp.tsx` |
| **Dato repetido `"Pública S/ 0 disponible"`** | 33 de 40 carreras tienen `min === 0`, pero la UI ocultaba `max` (`S/ 900` vs `S/ 2,400` vs `S/ 4,500`) e imprimía el mismo string fijo. | Implementado `getCareerCostInfo(min, max)` mostrando siempre estado público + tope real en privada. | `src/lib/career-ui-meta.ts`, `RouteCard.tsx`, `ResultsView.tsx` |
| **Error de build limpio `/_not-found`** | Next.js 15.5 exigía entrada directa `not-found.tsx` al limpiar `.next`. | Creada página `src/app/not-found.tsx` alineada al sistema de diseño. | `src/app/not-found.tsx` |

---

## 4. Estrategia TDD / SDD y Matriz de Trazabilidad

Cada cambio en la UI debe pasar obligatoriamente las **3 puertas de verificación**:

```bash
# 1. Guardián Anti-Slop + TypeScript estricto + Suite Vitest (P01-P10, PII, crisis, equidad)
npm run ui:guard

# 2. Compilación de producción Next.js 15
npm run build

# 3. Verificación visual e interactiva en navegador real (360px, 768px, 1280px)
#    -> 0 Issues Next.js, 0 ConsoleErrors, 0 HTTP >= 400, 0 desborde horizontal
```

### Matriz Requerimiento → Componente → Verificación

| ID | Requerimiento | Componentes Responsables | Verificación Automatizada / QA | Estado |
| :-: | :--- | :--- | :--- | :---: |
| **RF-01** | Landing Cloudflare + sin `P01–P10` | `LandingHero.tsx`, `HeroVisualShowcase.tsx`, `LandingSectionNav.tsx` | QA visual `360px` / `1280px` + `ui:guard` + Playwright | ✅ Verificado |
| **RF-02** | Flujo enfocado 6 pasos + brújula viva | `GuidedFlow.tsx`, `SjtScenarioStep.tsx`, `GuidedStepContext.tsx`, `AgentTurnBubble.tsx` | QA interactivo + `layout-audit.spec.ts` + `ui:guard` | ✅ Verificado |
| **RF-03** | Pantalla de carga amigable | `LoadingChecklist.tsx`, `LottieVisual.tsx` | Rediseño sin jerga + `ui:guard` | ✅ Verificado |
| **RF-04** | 3 Rutas arriba + requisitos/salidas + `Ver ruta` + micro-reto 30 s | `ResultsView.tsx`, `RouteCard.tsx`, `RouteDetailDialog.tsx`, `InteractiveMicroChallenge.tsx`, `career-ui-meta.ts` | QA visual `/demo` + `vitest` + `e2e.spec.ts` + `ui:guard` | ✅ Verificado |
| **RF-05** | Tabla comparativa + Stepper + Modo Familia | `ResultsView.tsx`, `ResultsComparePanel.tsx`, `ProgressStepper.tsx`, `MilestoneCelebration.tsx`, `FamilySimulator.tsx` | QA móvil tarjetas / desktop tabla + `layout-audit.spec.ts` | ✅ Verificado |
| **RF-06** | Catálogo sin `C01` + detalle/comparador + táctil `>= 44px` | `CareerExplorerPanel.tsx`, `CatalogCareerDetail.tsx`, `CatalogCompareGrid.tsx` | QA catálogo/comparador + `e2e.spec.ts` + `layout-audit.spec.ts` | ✅ Verificado |
| **RF-07** | Header minimalista + continuidad local y borrado completo | `OrientadorApp.tsx`, `SiteNavbar.tsx`, `useRumboSession.ts` | QA menú desplegable + `Borrar sesión` (`rumbo_*`) | ✅ Verificado |
| **RF-08** | Ruta `/demo` separada con ficha de perfil | `src/app/demo/page.tsx`, `DemoProfilesView.tsx`, `DemoProfileSummaryCard.tsx` | QA `/demo` (`P01–P10` + sintéticos) + `layout-audit.spec.ts` | ✅ Verificado |
| **RF-09** | Chat IA grounded + puente a 3 rutas | `RumboAgentRail.tsx`, `ChatQuickRouteCard.tsx`, `ChatStarterPrompts.tsx`, `src/app/api/chat/route.ts` | QA chat + política OpenRouter/Gemini + `layout-audit.spec.ts` | ✅ Verificado |

---

## 5. Integración con Herramientas Externas de Diseño (Google Stitch / Figma / Mobbin)

Para iterar la estética más allá de lo funcional (añadir ilustraciones propias, mayor contraste emocional y evitar monotonía):
* **Google Stitch (`stitch.withgoogle.com`):** puede usarse desde la web **o conectado directamente a Antigravity vía MCP** (`mcp_config.json` con `@_davideast/stitch-mcp` + `STITCH_API_KEY`) para generar variantes visuales y traerlas directamente al código usando los tokens de [`UI-DESIGN.md`](./UI-DESIGN.md).
* **Regla al importar diseños externos:** cualquier pantalla generada en Stitch, Figma o inspirada en Mobbin debe respetar siempre los contratos de [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) (sin login, cero jerga, datos fieles al CSV, `npm run ui:guard` en verde).
