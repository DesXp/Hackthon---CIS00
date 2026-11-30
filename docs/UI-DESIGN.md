# Sistema de Diseño y Arquitectura Visual — Rumbo Vocacional IA (`UI-DESIGN.md`)

> **Metodología:** SDD / TSDD (*Spec-Driven & Test-Driven Development*)  
> **Estado:** v2.0 — Fotografía fiel del diseño implementado en Fase 2 + Diagnóstico honesto de evolución  
> **Documentos hermanos:** [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) · [`UI-CORE.md`](./UI-CORE.md)

---

## 1. Dirección Visual y Principios

El diseño combina dos lenguajes complementarios con una sola familia tipográfica y paleta estricta:

1. **Landing (Estructura estilo Cloudflare):**
   * Alternancia rítmica de bandas oscuras (`#0B1B3A`) y claras (`#FFFFFF` / `#F8FAFC`).
   * Titulares muy grandes (`40–60px`), generoso espacio en blanco (`py-16 sm:py-24`), métricas destacadas limpias y diagrama simple de 3 pasos.
2. **Flujo Interno (Energía estilo Duolingo):**
   * Interacción viva, táctil y clara en preguntas, carga, resultados y catálogo.
   * Botones redondeados con sombra inferior sólida (`border-b-4`), íconos grandes de área, barra de progreso animada, microcopias cortas y micro-celebración al completar hitos.

---

## 2. Tokens del Sistema de Diseño

Definidos en [`src/app/globals.css`](../src/app/globals.css) y cargados con `Plus Jakarta Sans` + `Inter` en [`src/app/layout.tsx`](../src/app/layout.tsx).

### A. Paleta de Color (3 roles semánticos + neutros)

| Rol | Token CSS | Hex | Uso Permitido |
| :--- | :--- | :--- | :--- |
| **Primario (Marca)** | `--color-brand-950` / `--color-brand-900` / `--color-brand-800` / `--color-brand-50` | `#071228` / **`#0B1B3A`** / `#162C59` / `#EEF2F8` | Bandas oscuras, encabezados de carrera, navegación, pestaña activa y **Plan A**. |
| **Acento (Acción)** | `--color-accent-700` / `--color-accent-600` / `--color-accent-500` / `--color-accent-50` | `#B83B0B` / `#D94A12` / **`#F25C1F`** / `#FFF4EE` | **Todos los CTA principales** (`Empezar`, `Continuar`, `Ver ruta`) y **Plan C**. |
| **Éxito** | `--color-success-700` / `--color-success-600` / `--color-success-500` / `--color-success-50` | `#166534` / `#15803D` / **`#16A34A`** / `#F0FDF4` | Estados completados, barra de progreso, **"Opción pública gratuita"** y **Plan B**. |
| **Neutros** | `--color-surface` / `--color-canvas` / `--color-subtle` / `--color-border` / `--color-ink` / `--color-muted` | `#FFFFFF` / `#F8FAFC` / `#F1F5F9` / `#E2E8F0` / `#0F172A` / `#475569` | Superficies, fondos de sección, bordes hairline y textos con contraste AA/AAA. |

### B. Color Fijo por Ruta (Consistente en Tarjetas, Chips y Tabla)

| Ruta | Color Sólido | Fondo Suave | Tinta | Significado |
| :--- | :--- | :--- | :--- | :--- |
| **Plan A** | `#0B1B3A` | `#EEF2F8` | `#0B1B3A` | Mayor afinidad principal. |
| **Plan B** | `#16A34A` | `#F0FDF4` | `#15803D` | Alternativa ágil (técnica de 3 años o puente). |
| **Plan C** | `#F25C1F` | `#FFF4EE` | `#B83B0B` | Opción exploratoria para ampliar la mirada. |

### C. Tipografía (`Plus Jakarta Sans`, respaldo `Inter`)

| Nivel | Tamaño Móvil → Escritorio | Peso | Interlineado | Uso |
| :--- | :--- | :---: | :---: | :--- |
| **H1 (Landing Display)** | `40px` → `60px` | `800` | `1.08` | Único `<h1>` del Hero. |
| **H2 (Sección / Paso)** | `24px` → `32px` | `800` | `1.18` | Encabezados de banda y pasos del test. |
| **H3 (Carrera / Tarjeta)** | `24px` fijo | `800` | `1.25` | Nombre de carrera en `RouteCard`, `RouteDetailDialog` y Catálogo. |
| **Cuerpo base** | `16px` mínimo | `400–500` | `1.60` | Descripciones, respuestas, acordeones y guías. |
| **Auxiliar / Chips** | `14px` *(nada < 12px)* | `600–700` | `1.40` | `StatChip`, etiquetas, notas y metadatos (`tabular-nums` en `S/`). |

### D. Radios, Sombras, Espaciado y Movimiento

* **Radios:** Tarjetas y paneles `20px` (`rounded-[20px]`); botones e inputs `12px` (`rounded-xl`); chips y progreso `9999px` (`rounded-full`).
* **Sombras:**
  * Tarjetas: `0 6px 24px -8px rgba(11, 27, 58, 0.08)` (hover: `0 14px 32px -10px rgba(11, 27, 58, 0.14)`), máximo 1 nivel de borde (`border-[#E2E8F0]`).
  * Botones (táctil Duolingo): sombra inferior sólida `border-b-4` + hundimiento `active:translate-y-[2px]`, altura mínima `48px`.
* **Espaciado:** Escala estricta múltiplos de `4px / 8px`; separación interna por aire y fondos suaves (`#F8FAFC`) en lugar de cajas anidadas.
* **Movimiento (`motion/react`):** Scroll reveal suave (`once: true`), elevación en hover (`y: -4px`), transiciones de vista/pestaña y respeto estricto a `@media (prefers-reduced-motion: reduce)`.

---

## 3. Mapa de Pantallas y Flujo Visual

```mermaid
flowchart LR
    H["Header Minimalista<br/>Logo + Empezar + Exportar + Menu"]
    L["Landing Cloudflare (/)<br/>Oscuro -> Metricas -> 3 Pasos -> Confianza"]
    Q["Flujo 6 Pasos (Duolingo)<br/>Barra verde + 1 decision/pantalla"]
    C["Pantalla de Carga<br/>Animacion amigable + 3 frases"]
    R["Resultados<br/>3 Rutas A/B/C -> Comparativa -> Stepper -> Tabs"]
    CAT["Catalogo (40 carreras)<br/>Lista + Detalle/Hoja movil + Acordeones"]
    DEMO["/demo (Evaluadores)<br/>10 casos ficticios aparte"]

    H --- L
    L --> Q
    L --> CAT
    Q --> C --> R
    L -. "Footer discreto" .-> DEMO
    DEMO --> R
```

---

## 4. Diagnóstico Honesto del Estado Actual *(Foto del Momento — Nov 2026)*

> [!NOTE]
> Esta sección documenta con autocrítica real qué mejoró tras la Fase 2 y **por qué la interfaz aún se percibe algo simplista o monótona**, para guiar las iteraciones de Fase 3, Fase 4 y exploración en herramientas visuales (Google Stitch / Mobbin / Figma).

### Qué mejoró claramente en Fase 2
1. **Jerarquía inmediata en Resultados:** las 3 rutas (`Plan A / B / C`) ahora mandan desde el primer vistazo con `24px`, 3 chips claros y detalle bajo demanda (`Ver ruta`).
2. **Claridad del lenguaje y datos:** cero jerga técnica en Landing y Resultados, costo diferenciado (`Opción pública gratuita · Priv. hasta S/ X` vs `Sin opción pública`) y sueldos referenciales Perú.
3. **Estabilidad y accesibilidad:** `0 Issues` en Next.js dev, `0` errores de consola y `0` desborde horizontal en `360px` y `1280px`.

### Qué sigue viéndose simplista o monótono (Deuda Visual a Resolver)
1. **Falta de riqueza visual / arte propio:** hoy dependemos casi 100% de texto + cajas limpias + íconos genéricos de Lucide (`Code2`, `Compass`, `Users`). Faltan **ilustraciones editoriales/vectoriales sobrias**, escenas o micro-gráficos propios que den personalidad memorable (como Koji en Brilliant o las ilustraciones de CareerExplorer/Duolingo) sin caer en relleno decorativo.
2. **Ritmo repetitivo de tarjetas:** tanto el Hero derecho, como "Cómo funciona", como el bloque de Confianza y las 3 Rutas repiten el mismo patrón visual de rectángulo blanco con badges horizontales.
3. **Estandarización de tokens en todo el sistema:** se unificaron todos los tokens a la paleta canónica (`#0B1B3A`, `#F25C1F`, `#16A34A`), eliminando tokens antiguos, eliminando códigos `C01` en catálogo y suprimiendo textos técnicos en la interfaz.
4. **Poca diferenciación emocional entre modo Estudiante y modo Familia:** hoy el switch solo cambia titulares y subcopia; falta que el componente visual acompañante también cambie de escena (ej. estudiante viendo rutas vs. familia viendo presupuesto real).

### Próximos Experimentos Visuales Recomendados (Fase 3–4 + Stitch/Figma/Mobbin)
* Diseñar 1 **ilustración hero / sistema de escenas vectoriales** coherente en Google Stitch o Figma (en nuestra paleta `#0B1B3A`, `#F25C1F`, `#16A34A`) y exportarla como SVG limpio o componente.
* Reemplazar la tarjeta repetitiva del Hero derecho por un **artefacto interactivo distinto** (ej. mini-simulador visual de `3 años vs. 5 años` o bento compacto asimétrico) que no repita la tarjeta de la Banda 4.
* Completar la Fase 3 (Catálogo con hoja inferior móvil y 4 acordeones + Pantalla de carga animada amigable + Preguntas con energía Duolingo y celebración real a mitad de camino).
