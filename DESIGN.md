# DESIGN.md — Rumbo Vocacional IA (Perú)

## 1. Product Identity & Visual North Star
- **Product:** Rumbo Vocacional IA — Free, zero-registration vocational guidance web app for 4th & 5th year high school students in Peru (ages 15–17) and their families.
- **Core Promise:** Explore 3 reversible career pathways (University 5–7 yrs, Technical 3 yrs, Exploratory) backed by official Peruvian career data (MINEDU / SUNEDU) with real monthly costs in Soles (`S/`), referential starting salaries, AI impact insights, and a Family Conversation Mode.
- **Visual Direction (Anti-Monotony, High Craft):**
  - **Landing Page:** Inspired by **Cloudflare.com** architectural rhythm — bold alternating dark navy (`#0B1B3A`) and crisp light (`#FFFFFF` / `#F8FAFC`) bands, oversized editorial headlines (`40–60px`), generous whitespace, subtle dot/grid atmospheric texture in dark bands, floating metric bridge overlapping section boundaries, tactile horizontal career preview carousel, and a clean 3-step visual diagram.
  - **Internal Flows (Questions, Loading, Results, Catalog):** Inspired by **Duolingo** & **Brilliant.org** tactile energy — vibrant but disciplined color meaning, rounded tactile buttons with solid `4px` bottom shadow (`border-b-4`), expressive large icons / custom flat-editorial illustrations in our 3-color palette, animated progress bars, friendly short micro-copy, and subtle step-completion celebrations.
- **Strict Visual Bans:** No generic AI templates, no purple/violet neon gradients, no gradient text, no radar/spider charts, no decorative sparkle emojis (`✨`), no dark-mode neon gaming look, no walls of small gray text, and no repeated identical white boxes everywhere.

## 2. Color System (Strict Semantic Discipline)
- **Primary Brand (Structure, Dark Bands, Plan A):**
  - Deep Navy `#0B1B3A` (Darker edge `#071228`, Elevated `#162C59`, Soft tint `#EEF2F8`)
- **Action Accent (ALL Primary CTAs, Plan C):**
  - Vibrant Orange `#F25C1F` (Hover `#D94A12`, Tactile bottom edge `#B83B0B`, Soft tint `#FFF4EE`)
- **Success & Public Free Option (Progress, Celebrations, "Opción pública gratuita S/ 0", Plan B):**
  - Emerald Green `#16A34A` (Accessible ink `#15803D`, Tactile bottom edge `#15803D`, Soft tint `#F0FDF4`)
- **Neutrals (WCAG AA/AAA Contrast):**
  - Surface `#FFFFFF`, Canvas `#F8FAFC`, Subtle `#F1F5F9`, Hairline Border `#E2E8F0`, Strong Border `#CBD5E1`, Primary Ink `#0F172A`, Secondary Ink `#475569` (never lighter than `#475569` on white; `#CBD5E1` on dark navy).
- **Fixed Pathway Colors (Consistent everywhere — cards, badges, comparison table):**
  - **Plan A (Mayor afinidad):** Navy `#0B1B3A` / `#EEF2F8`
  - **Plan B (Técnica 3 años / Alternativa ágil):** Green `#16A34A` / `#F0FDF4`
  - **Plan C (Exploratoria):** Orange `#F25C1F` / `#FFF4EE`

## 3. Typography & Layout Geometry
- **Font Family:** `Plus Jakarta Sans` (primary display & UI), `Inter` (fallback). Use `tabular-nums` for all Soles (`S/`) amounts and years.
- **Type Scale:**
  - Landing H1: `40px` mobile → `60px` desktop (`800` weight, `1.08` line-height, `-0.025em` tracking).
  - Section / Question H2: `24px` → `32px` (`800` weight).
  - Career / Card H3: `24px` (`800` weight).
  - Body text: **`16px` minimum** (`1.6` line-height).
  - Chips & metadata: **`14px` minimum** (nothing smaller than `12px`).
- **Border Radii & Elevation:**
  - Cards & Panels: `20px` radius, single soft shadow `0 6px 24px -8px rgba(11, 27, 58, 0.08)`, max 1 border level (`1px solid #E2E8F0`), prefer spacing & tinted backgrounds (`#F8FAFC`) over nested boxes.
  - Tactile Buttons: `12px` radius, solid `border-b-4` bottom lip, minimum `48px` height (`>= 44px` touch target).
  - Chips & Progress Bars: full pill (`9999px`).

## 4. UX Writing & Peruvian Context Rules (Spanish — Perú)
- **Language:** 100% natural, warm Peruvian Spanish (tuteo), short sentences, zero pressure, non-prescriptive (*"Explora 3 caminos reales"*, never *"Tu carrera ideal es"*).
- **Zero Technical Jargon:** Never display `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `Living Breadcrumb`, `Audit Trail`, `C01`/`C05`, `P01–P10`, or `100% CSV`.
- **Trust & Privacy Copy:** *"Sin registro, tus datos no se guardan"*, *"Basado en datos oficiales del MINEDU y SUNEDU"*.
- **Unambiguous Cost Labels:** Always distinguish `"Opción pública gratuita · Priv. hasta S/ 900/mes"` vs `"Sin opción pública · S/ 900 – S/ 2,500/mes"`. Highlight regional relocation cost (`~S/ 1,260/mes`) in Family Mode.

## 5. Core Screens Architecture
1. **Header:** Ultra-clean — Logo (`Rumbo`) + `Empezar` / `Nueva exploración` (orange tactile) + `Exportar` + compact menu (`Catálogo`, `Importar`, `Borrar sesión`).
2. **Landing Page:**
   - Band 1 (Dark `#0B1B3A` with subtle grid texture): Audience switch (`Soy estudiante` / `Padre, madre o tutor`), huge H1, 1-sentence subtitle, Orange primary CTA + dark-outline secondary CTA, plus a rich editorial visual showcase on the right (student pathway illustration / interactive preview card).
   - Floating Metric Bridge (`-mt-10` white card overlapping dark/light seam): `40` carreras en Perú · `33 de 40` con opción pública `S/ 0` · `3 min` sin registro.
   - Band 2 (White): Tactile horizontal career preview carousel (6 real Peruvian careers with area icon, duration, cost in `S/`).
   - Band 3 (Soft `#F8FAFC`): 3-Step visual "Cómo funciona" flow with large expressive icons and directional connectors.
   - Band 4 (Dark `#0B1B3A`): Family & Trust spotlight with 3 green checkmarks + visual Family Mode preview + Orange CTA.
3. **Results Dashboard:**
   - Top hero celebration badge (`¡Listo! Basado en datos oficiales del MINEDU y SUNEDU`) + immediate 3 large Route Cards (`Plan A`, `Plan B`, `Plan C`) with big area icon, `24px` career title, 3 clear chips (Duration, Real Cost, Referential Salary `S/`), and full-width Orange `"Ver ruta"` button.
   - Friendly non-invasive Family Mode nudge (`"¿Quieres conversarlo en casa? Mira el Modo Familia."`).
   - Clean Comparison Table (Duration, Monthly Cost, Referential Salary, Job Outcomes) — no confusing bar/radar charts.
   - Compact 4-step weekly ProgressStepper + clean Tabs for **Modo Familia (What-If Budget & Relocation Simulator + WhatsApp/PNG/PDF)** and **Si tienes dudas al elegir**.
4. **Catalog (40 Careers):** Search bar + filter chips (`Todas`, `Técnicas`, `Universitarias`, `Con opción pública`), left clean list (no `C01` codes) + right sticky visual career header (`#0B1B3A`) with 3 chips and 4 collapsible accordions (`Un martes típico`, `Salidas laborales`, `Requisitos`, `Habilidades que ganan valor frente a la IA`).
5. **6-Step Focus Flow & Friendly Loading:** Distraction-free Duolingo-style single-decision screens with animated green progress bar, `[1]`–`[3]` tactile cards, midpoint celebration, and warm human loading phrases (*"Analizando tus intereses…"*, *"Comparando 40 carreras en Perú…"*, *"Armando tus 3 rutas…"*).
