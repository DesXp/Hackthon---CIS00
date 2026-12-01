# Sistema de Diseño y Arquitectura Visual — Rumbo Vocacional IA (`DESIGN.md`)

> **Producto:** Rumbo Vocacional IA — Orientación vocacional libre, sin registro y sin fines de lucro para escolares de 4.º y 5.º de secundaria en Perú (15–17 años) y sus familias.  
> **Estado:** v3.0 — Fuente Única de Verdad (SSOT) de Diseño y Experiencia de Usuario.  
> **Documentos complementarios en `docs/`:** [`SPEC.md`](./docs/SPEC.md) · [`UI-REQUIREMENTS.md`](./docs/UI-REQUIREMENTS.md) · [`UI-CORE.md`](./docs/UI-CORE.md) · [`UI-GOVERNANCE.md`](./docs/UI-GOVERNANCE.md) · [`evidencia-investigacion.md`](./docs/evidencia-investigacion.md)

---

## 1. Identidad del Producto y Norte Visual

Rumbo resuelve la crisis de orientación en el Perú con un diseño que combina dos ritmos intencionales:

1. **Página de Inicio / Landing (Estructura y Confianza estilo Cloudflare):**
   * Alternancia rítmica de bandas profundas en Azul Marino (`#0B1B3A`) y lienzos claros (`#FFFFFF` / `#F8FAFC`).
   * Titulares de impacto editorial (`40–60px`), generoso espacio en blanco (`py-16 sm:py-24`), puente de métricas clave flotante superpuesto al corte de sección y diagrama visual de 3 pasos.
2. **Flujos Internos de Interacción (Energía Táctil estilo Duolingo & Brilliant):**
   * En preguntas, pantalla de carga, resultados y catálogo: micro-decisiones táctiles sin sobrecarga mental.
   * Botones redondeados con labio inferior táctil sólido (`border-b-4`), íconos grandes de área ocupacional, barra de progreso animada, microcopias cortas en lenguaje cercano y celebraciones breves al completar hitos.

### Libertad Creativa Moderna (Efectos, Transiciones y Profundidad)
Se retiran las restricciones estéticas rígidas previas para permitir una interfaz memorable y moderna de alto impacto:
* **Transiciones y cinética moderna (`motion/react`):** Se permiten físicas *spring* fluidas (`stiffness`/`damping`), transiciones `AnimatePresence` entre vistas y audiencias, pills con `layoutId` compartido y micro-interacciones expresivas (respetando `prefers-reduced-motion`).
* **Profundidad y atmósfera:** Se permite *glassmorphism* limpio (`backdrop-blur-md`/`xl`), capas translúcidas con contraste WCAG AA/AAA garantizado, degradados ambientales suaves, iluminación sutil en bandas oscuras y fotografía documental / ilustraciones editoriales propias.
* **Visualizaciones interactivas:** Se permiten líneas de tiempo animadas (ej. Ruta Modular 3 → 5 años), simuladores en vivo y micro-gráficos que clarifiquen decisiones reales.

### Guardrails Innegociables (Seguridad, Ética y Accesibilidad — Se Mantienen)
* Cero lenguaje prescriptivo (*"tu carrera ideal es"*), cero datos personales de menores (Zero-PII / sin login), protocolo de crisis intacto (**Línea 113 op. 5 / Línea 100**), cero XSS (`dangerouslySetInnerHTML`) y contraste legible WCAG AA/AAA en móvil y escritorio.

---

## 2. Sistema de Color (Disciplina Semántica Estricta)

Toda la aplicación utiliza exclusivamente tres roles de color semántico más una escala de neutros con alto contraste (WCAG AA/AAA):

### A. Paleta Canónica y Tokens CSS (`src/app/globals.css`)

| Rol | Token CSS | Hex | Uso Autorizado |
| :--- | :--- | :--- | :--- |
| **Primario (Marca / Estructura)** | `--color-brand-950`<br>`--color-brand-900`<br>`--color-brand-800`<br>`--color-brand-50` | `#071228`<br>**`#0B1B3A`**<br>`#162C59`<br>`#EEF2F8` | Bandas oscuras del hero, encabezados de carrera, navegación principal, tarjetas activas y **Plan A**. |
| **Acento de Acción (CTA)** | `--color-accent-700`<br>`--color-accent-600`<br>`--color-accent-500`<br>`--color-accent-50` | `#B83B0B`<br>`#D94A12`<br>**`#F25C1F`**<br>`#FFF4EE` | **Todos los botones principales de acción** (`Empezar`, `Continuar`, `Ver ruta`, `Explorar`) y **Plan C**. |
| **Éxito y Oferta Pública S/ 0** | `--color-success-700`<br>`--color-success-600`<br>`--color-success-500`<br>`--color-success-50` | `#166534`<br>`#15803D`<br>**`#16A34A`**<br>`#F0FDF4` | Barra de avance, estados completados, badge de **"Opción pública gratuita S/ 0"** y **Plan B**. |
| **Neutros y Superficie** | `--color-surface`<br>`--color-canvas`<br>`--color-subtle`<br>`--color-border`<br>`--color-ink`<br>`--color-muted` | `#FFFFFF`<br>`#F8FAFC`<br>`#F1F5F9`<br>`#E2E8F0`<br>`#0F172A`<br>`#475569` | Superficies de tarjeta, fondos de página, bordes sutiles y textos con contraste accesible (nunca menor a `#475569` sobre blanco ni `#CBD5E1` sobre azul marino). |

### B. Color Fijo y Semántico por Ruta (Consistente en Tarjetas, Chips y Tablas)

| Ruta | Color Sólido | Fondo Suave | Tinta | Significado Psicométrico y Práctico |
| :--- | :--- | :--- | :--- | :--- |
| **Plan A** | `#0B1B3A` | `#EEF2F8` | `#0B1B3A` | **Mayor afinidad global:** coincidencia óptima entre intereses RIASEC y fortalezas académicas. |
| **Plan B** | `#16A34A` | `#F0FDF4` | `#15803D` | **Puente práctico / alternativa ágil:** programa técnico (3 años) o menor barrera económica para inserción temprana. |
| **Plan C** | `#F25C1F` | `#FFF4EE` | `#B83B0B` | **Opción exploratoria:** amplía el horizonte vocacional hacia áreas adyacentes o desatendidas por falta de exposición. |

---

## 3. Tipografía, Escala y Geometría

### A. Tipografía
* **Familia principal:** `Inter` auto-hospedado (`@fontsource/inter`, pesos `400–800`), con respaldo en fuentes del sistema para garantizar carga 100% offline y cero fallos de red en auditorios o colegios.
* **Números y cifras oficiales:** Siempre aplicar clase Tailwind `tabular-nums` en montos en Soles (`S/`), años de duración y métricas para alineación visual perfecta.

### B. Escala Tipográfica
* **H1 (Display de Hero):** `40px` móvil → `60px` escritorio (peso `800`, interlineado `1.08`, tracking `-0.025em`).
* **H2 (Sección / Paso del test):** `24px` → `32px` (peso `800`, interlineado `1.18`).
* **H3 (Nombre de carrera en tarjetas y diálogos):** `24px` fijo (peso `800`, interlineado `1.25`).
* **Cuerpo de texto base:** **`16px` mínimo** (peso `400–500`, interlineado `1.60`). Prohibido cuerpo general menor a 16px.
* **Texto auxiliar, chips y metadatos:** **`14px`** (peso `600–700`, interlineado `1.40`). Ningún elemento menor a `12px`.

### C. Radios y Sombras
* **Tarjetas y paneles:** `20px` (`rounded-[20px]`), sombra suave única `0 6px 24px -8px rgba(11, 27, 58, 0.08)`, máximo 1 nivel de borde (`border-[#E2E8F0]`). Evitar cajas anidadas; priorizar separación por aire y fondos suaves (`#F8FAFC`).
* **Botones táctiles:** `12px` (`rounded-xl`), labio inferior táctil sólido `border-b-4`, efecto de presión `active:translate-y-[2px]`, altura mínima de toque `48px` (cumple estándar de accesibilidad `>= 44px`).
* **Chips, píldoras y barras de progreso:** Píldora completa `9999px` (`rounded-full`).

---

## 4. Reglas de UX Writing y Contexto Peruano

1. **Tono humano, respetuoso y no prescriptivo:**
   * Hablar de tú (tuteo respetuoso), frases breves y directas, sin slang forzado.
   * Prohibido el lenguaje determinista: *"Explora 3 caminos para evaluar en casa"*, nunca *"Tu carrera ideal es..."* ni *"Tienes 98% de compatibilidad"*.
2. **Cero jerga técnica en la interfaz de cara al usuario:**
   * Prohibido mostrar en pantallas públicas: `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `P01–P10`, `C01–C40` o `100% CSV`.
   * En su lugar usar copy claro: *"Sin registro, tus datos no se guardan"*, *"Basado en datos oficiales de 40 carreras en Perú"*.
3. **Transparencia económica en Soles (`S/`):**
   * Distinguir siempre con precisión:
     * `"Opción pública gratuita (S/ 0) · Privada hasta S/ X/mes"`
     * `"Pensión referencial: S/ X – S/ Y/mes"` (aclarando siempre que son costos referenciales, no tarifas fijadas).
   * Alerta de costos de mudanza regional (~`S/ 1,260/mes` ref. Beca 18) en el simulador familiar.

---

## 5. Arquitectura de Pantallas Core

```mermaid
flowchart TD
    NAV["Navbar: Logo + Empezar + Catálogo + Exportar/Importar + Borrar sesión"]
    LANDING["1. Landing Page (/)\nHero con switch Estudiante/Familia -> Puente de métricas -> Carrusel 40 carreras -> Cómo funciona -> Confianza"]
    TEST["2. Exploración Guiada en 6 Pasos (/)\n1 decisión por pantalla -> Barra verde táctil -> Micro-escenarios SJT -> SCCT autoeficacia 1-4 -> Horizonte 2 años + Valores -> Realidad S/"]
    LOAD["3. Pantalla de Carga Neuro-Simbólica\nChecklist dinámico de 5 pasos -> Cero spinner genérico -> Latencia < 1s"]
    RESULTS["4. Panel de 3 Rutas Reversibles (/)\nHero celebración -> 3 Tarjetas Plan A/B/C -> Tabla comparativa -> Modo Familia & ROI -> Modal Metodología"]
    CATALOG["5. Explorador del Catálogo (40 Carreras)\nFiltros rápidos (Técnicas, Públicas S/ 0, Universitarias) -> Detalle modal con un martes típico y Radar IA"]
    DEMO["6. Vista de Casos de Evaluación (/demo)\n10 perfiles oficiales P01-P10 + 3 perfiles sintéticos propios S01-S03"]

    NAV --> LANDING
    LANDING -->|CTA Principal| TEST
    LANDING -->|Enlace secundario| CATALOG
    LANDING -.->|Footer discreto| DEMO
    TEST --> LOAD --> RESULTS
    DEMO --> RESULTS
```

---

## 6. Diagnóstico Honesto y Ruta de Mejora Continua

### Lo que funciona con excelencia hoy
* **Jerarquía de decisión inmediata:** las 3 rutas (`Plan A / B / C`) se distinguen al instante por color, duración y costo en Soles.
* **Rigor metodológico visible:** modal de Metodología y fuentes con respaldo en Holland (RIASEC), SCCT (Lent et al.), Dawis & Lofquist y datos oficiales (MINEDU/MTPE).
* **Robustez técnica comprobada:** `0 Issues` en Next.js dev, `0` errores de consola, `0` desbordes en móviles (`360px`, `390px`) y `100%` de tests Vitest en verde.

### Oportunidades Clave para Seguir Mejorando
1. **Activos visuales propios (Ilustraciones vectoriales peruanas):** Reducir la dependencia de rectángulos blancos incorporando más micro-escenas vectoriales sobrias en SVG/WebP (estudiantes en taller técnico, laboratorio, mesa familiar).
2. **Interactividad dinámica en el switch del Hero:** Que al alternar entre *"Soy estudiante"* y *"Madre, padre o tutor"* no solo cambie el texto, sino que la ilustración hero refleje la perspectiva de la familia revisando el presupuesto.
3. **Simulador de convalidación modular en vivo:** Visualizar en un mini-diagrama interactivo cómo un egresado técnico (3 años) puede insertarse a trabajar y convalidar créditos hacia la universidad (5 años).
