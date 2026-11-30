# Brief de Producto, Propuesta de Valor y Prompts para Google Stitch (`STITCH-UI-BRIEF-Y-PROMPTS.md`)

> **Propósito:** Reunir en un solo documento la investigación validada, las propuestas de valor diferenciales y las reglas de diseño de **Rumbo · Orientador Vocacional IA (Perú)**, junto con **prompts listos para usar en Google Stitch** (`stitch.withgoogle.com` o vía MCP) para explorar variantes de UI más expresivas, memorables y juveniles sin perder rigor ni accesibilidad.
>
> **Fuentes consolidadas:** [`notas-brainstorming-y-enfoque.md`](./notas-brainstorming-y-enfoque.md) · [`evidencia-investigacion.md`](./evidencia-investigacion.md) · [`UI-DESIGN.md`](./UI-DESIGN.md) · [`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md) · [`UI-GOVERNANCE.md`](./UI-GOVERNANCE.md)

---

## 1. Resumen Ejecutivo para Diseño (Qué es Rumbo y Por Qué Existe)

### El problema real en Perú
* **Paradoja aspiración vs. culminación:** El **91%** de escolares peruanos de 15 años aspira a educación superior, pero la culminación a tiempo cae a **40%** en universidades y apenas **19%** en institutos técnicos (OCDE, 2026).
* **Deserción temprana y costos:** **14.7%** de interrupción semestral universitaria (MINEDU) y **55.1%** de abandono por barreras económicas (BID/ENAHO), donde el **61%** del costo recae directamente en la familia.
* **Indecisión masiva pese a tests clásicos:** **39%** de adolescentes de 15 años no tiene claridad vocacional aunque **64%** ya hizo un test tradicional (PISA). Además, **~6 de cada 10** jóvenes eligen sin información laboral real y **>61%** se concentra en 10 carreras tradicionales.
* **Brecha técnica y regional:** **65%** de la demanda laboral busca perfiles técnicos frente a **31%–35%** de matrícula; **45.6%** de becarios Beca 18 debe migrar de región (manutención referencial **~S/ 1,260/mes**).
* **Rol de la familia y acceso móvil:** **47%** de jefes de hogar tiene secundaria como máximo y decide junto a sus hijos (GRADE), y **91.8%** accede principalmente desde celular (INEI).

### Persona Objetivo
* **Usuario primario (Lucía, 16 años, 5.° de secundaria):** Quiere entender opciones reales en Perú sin sentir la presión de un examen frío ni leer publicidad engañosa de universidades. Navega desde celular (`360px`–`390px`).
* **Usuario secundario (Mamá / Papá / Tutor):** Necesita claridad en soles (`S/`), saber qué opciones son gratuitas (`S/ 0` pública / Beca 18), verificar licenciamiento **MINEDU/SUNEDU** y conversar en casa sin discusiones.

---

## 2. Propuestas de Valor que la UI Debe Hacer Evidentes

1. **Siempre 3 caminos reversibles (nunca un "veredicto único"):**
   * **Plan A (Principal):** Ruta de mayor afinidad.
   * **Plan B (Técnica / Puente 3 años):** Paridad jerárquica real (3 años, ingreso rápido al empleo, opción pública `S/ 0` o escalera modular hacia universidad).
   * **Plan C (Exploratoria / Aleación):** Amplía el horizonte combinando intereses con habilidades digitales o áreas poco exploradas por falta de exposición.
2. **Flujo anti-ansiedad en 6 pasos (~3 min):** Micro-escenarios reales (*¿qué te da energía vs. qué preferirías delegar?*), horizonte cercano a 2 años (no a 20 años) y notas escolares MINEDU (`AD / A / B / C`).
3. **Transparencia económica peruana:** Costo mensual en `S/`, distinción clara entre **opción pública `S/ 0`** y **privada hasta `S/ X/mes`**, alerta de mudanza regional (`~S/ 1,260/mes`) y sueldo inicial referencial (MTPE / Mi Carrera).
4. **Radar IA 2026–2030 + Micro-Reto de 7 días:** Qué automatiza la IA en cada carrera, qué habilidades humanas ganan valor y un reto gratuito de 1 semana para probar antes de matricularse.
5. **Modo Familia (1 página compartible):** Simulador interactivo *What-If* (presupuesto, beca/pública, mudanza), traductor de objeciones comunes (*estigma técnico, prejuicio contra el arte, licenciamiento*) y exportación a **WhatsApp / PNG / PDF**.
6. **Privacidad Zero-PII y Ética:** Sin login, sin cuentas de menores, persistencia 100% local + botón **"Borrar sesión"** y protocolo visible de ayuda humana gratuita (**Línea 113 op. 5 MINSA**, **Línea 100 MIMP**).

---

## 3. Reglas Visuales y Anti-Slop (Límites Obligatorios para Stitch)

Antes de generar o elegir pantallas en Google Stitch, respeta estas reglas del repositorio:

* **Modo diurno con alto contraste (WCAG AA/AAA):**
  * Fondo lienzo: `#F5F7FA` / `#F8FAFC` · Tarjetas limpias: `#FFFFFF` con borde `#E2E8F0`.
  * Banda Hero / Primario oscuro: Azul Marino `#0B1B3A` o `#122B5B` con texto `#FFFFFF`.
  * CTA principal (acción / energía): Naranja Coral `#E04F16` / `#F25C1F` con relieve táctil (`border-b-4`).
  * Esmeralda (técnica 3 años / `S/ 0` / progreso): `#059669` / `#16A34A`.
  * Cobalto (universitaria / foco): `#1D4ED8`.
  * Ámbar (Opción C / alerta mudanza `~S/ 1,260/mes`): `#D97706`.
* **Prohibido (*Anti-Slop*):**
  * Cero fondos oscuros con morado/neón, cero *glassmorphism* borroso, cero gradientes en texto.
  * Cero emojis `✨` o íconos decorativos de estrellitas.
  * Cero gráficos de radar/telaraña confusos y cero *over-pilling* (máximo **3 chips vitales** por tarjeta de carrera: duración, costo en `S/`, sueldo o Radar IA).
  * Cero login/registro y cero jerga técnica visible en la UI (`neuro-simbólico`, `Zero-PII`, `Living Breadcrumb`, `circuit-breaker`, códigos `C01–C40` o `P01–P10`).
* **Qué queremos mejorar respecto a la UI actual:**
  * Romper la monotonía de "cajas blancas rectangulares repetidas".
  * Incorporar ilustraciones editoriales/vectoriales sobrias (estilo Brilliant / Duolingo / CareerExplorer) que diferencien visualmente el modo **Soy estudiante** del modo **Soy familia o tutor**.
  * Mantener `mobile-first` (`390px`) y escritorio (`1280px`–`1366px`) con respiración generosa.

---

## 4. Prompts Listos para Google Stitch

> **Cómo usarlos:**
> * **En Stitch Web (`stitch.withgoogle.com`):** Pega primero el **Prompt Maestro** para fijar el sistema visual y luego usa cualquiera de los **Prompts por Pantalla** pidiendo *2 o 3 variantes*.
> * **Vía MCP desde Antigravity:** Pídele al agente *"Usa el MCP de Stitch con el Prompt X de `docs/STITCH-UI-BRIEF-Y-PROMPTS.md` para generar 3 opciones de UI"* (una vez configurada tu `STITCH_API_KEY`).

### Prompt Maestro (Contexto + Sistema Visual Base)
```text
Design a modern, clean, day-mode web application UI in Spanish (Peru) called "Rumbo · Orientador Vocacional".
Target users:
1) Peruvian high-school students (15–17 years old, 4th–5th grade) browsing mostly on mobile (390px), often anxious or undecided about what to study.
2) Their parents or tutors (desktop & mobile) who need clear monthly costs in Peruvian Soles (S/), public free options (S/ 0), MINEDU/SUNEDU licensing clarity, and zero technical jargon.

Core value proposition:
- No login, no account creation, 100% anonymous local session with a visible "Borrar sesión" button.
- Never dictates a single career; always presents 3 reversible paths with equal dignity: Plan A (high affinity), Plan B (3-year technical/bridge route with S/ 0 public option), and Plan C (exploratory/creative-tech blend).
- Guided 6-step anti-anxiety flow (~3 min) instead of long 40-question exams.
- Real Peruvian economics: S/ 0 public options, private monthly tuition ranges in S/, relocation alert (~S/ 1,260/month), 2026–2030 AI transformation meter, and a 7-day free micro-challenge.

Visual & Design System Rules:
- Aesthetic: Editorial clarity (Cloudflare/Brilliant) + tactile playful energy on interactive controls (Duolingo-style 3D tactile buttons with solid bottom border).
- Palette: Deep Navy (#0B1B3A / #122B5B) for hero & authority, Warm Ice Canvas (#F5F7FA), Crisp White cards (#FFFFFF, 20px radius, 1px #E2E8F0 border), Vibrant Coral Orange (#E04F16) for primary CTAs, Emerald Green (#059669) for 3-year technical routes & S/ 0 public options, Cobalt Blue (#1D4ED8) for university routes, Amber (#D97706) for exploratory Plan C & relocation alerts.
- Typography: Plus Jakarta Sans / Bricolage Grotesque for expressive headings + DM Sans for clean UI & tabular numerals (S/ amounts and years).
- Strict Anti-Slop: NO dark purple/neon themes, NO glassmorphism, NO gradient text, NO sparkles/magic icons, NO radar/spider charts, NO login buttons, NO more than 3 data pills per career card.
- Break the monotony of plain white boxes by using clean custom flat/editorial vector illustrations, asymmetric layouts, and clear visual hierarchy.
```

---

### Prompt 1 — Landing Page (3 Opciones de Hero + Propuesta de Valor)
```text
Using the "Rumbo · Orientador Vocacional" design system in Spanish (Peru), generate 3 distinct UI layout options for the Landing Page (desktop 1280px and mobile 390px):

Required elements above the fold:
- Minimalist top header: Rumbo compass logo, primary CTA "Empezar gratis (3 min)", and subtle "Explorar carreras" link. No login/signup.
- Audience toggle switch: "Soy estudiante" vs "Padre, madre o tutor".
- Single H1 headline (40–56px) + 1-sentence subtitle that adapts to the selected audience.
- Primary tactile Coral button ("Empezar exploración (3 min)") + Secondary button ("Explorar 40 carreras y S/").
- 3 clean metric highlights with tabular numerals: "40 carreras oficiales", "33 con opción S/ 0", "3 min · Sin registro".
- Right/visual side of the Hero: DO NOT use another plain white card with 3 stacked rows. Instead, explore 3 different visual concepts across the variants:
  * Option 1: An interactive asymmetric bento preview comparing "Ruta Técnica 3 años (S/ 0)" vs "Universitaria 5 años" with a clean editorial illustration of a Peruvian teen.
  * Option 2: A connected visual roadmap showing the 3 steps (Tus señales → 3 Caminos A/B/C → Hoja para casa) with warm vector spot illustrations.
  * Option 3: A split-screen editorial Hero where switching "Soy estudiante" / "Soy familia" changes both the headline and an illustrated scene (student exploring vs. family reviewing real S/ costs together).

Below the Hero:
- Clean "Cómo funciona en 3 pasos" section on #F5F7FA / #FFFFFF.
- Trust & Family band highlighting MINEDU/SUNEDU licensing, zero personal data, and WhatsApp/PDF family summary.
- NO demo profile buttons (P01–P10) on the main landing page.
```

---

### Prompt 2 — Flujo Guiado Anti-Ansiedad (6 Pasos Táctiles)
```text
Design the 6-step Guided Exploration Flow ("Modo Enfoque") for "Rumbo · Orientador Vocacional" in Spanish (Peru), optimized for 390px mobile and 1280px desktop.

Requirements:
- Distraction-free focus shell: clean top bar with "Salir", animated Emerald progress bar ("Paso 2 de 6 · ~2.5 min"), and zero footer clutter.
- Step 1 (Triage): 3 large tactile cards with keyboard shortcut badges [1], [2], [3] ("Quiero descubrir desde cero", "Tengo 2–3 ideas y quiero comparar", "Siento presión o bloqueo").
- Step 2 & 3 (Situational Mini-Scenarios): A short relatable school/community scenario with 3 activity cards. Each card lets the user pick "+ Me da energía" (Coral/Emerald) and "- Prefiero delegar" (Slate), preventing the same card from being both.
- Step 5 (2-Year Horizon + School Grades): Short prompt ("Imagina una mañana dentro de 2 años...") with quick-tap inspiration chips + clean MINEDU grade selector (AD / A / B / C) for key subjects.
- Step 6 (Peruvian Reality): City selector, monthly budget slider in Soles (S/ 0 – S/ 2,500+) with live relocation alert (~S/ 1,260/mes if outside Lima), and family pressure toggle.
- Visual goal: Energetic, friendly, tactile (Duolingo-inspired cards with border-b-4 press state), generous spacing, and zero walls of text. Generate 2 visual variations (one ultra-minimalist centered card, one split layout with a subtle companion illustration/tip).
```

---

### Prompt 3 — Resultados: 3 Rutas A/B/C + Simulador Modo Familia
```text
Design the Results Screen for "Rumbo · Orientador Vocacional" in Spanish (Peru), prioritized above the fold for a 16-year-old student and their parents.

Requirements:
- Top section (Hero of Results): 3 prominent side-by-side route cards (stacked on mobile 390px):
  * Plan A (Navy #0B1B3A accent): University route (e.g., Ingeniería de Software · 5 años).
  * Plan B (Emerald #059669 accent): 3-year Technical route (e.g., Desarrollo de Software · 3 años · Opción pública S/ 0).
  * Plan C (Amber #D97706 accent): Exploratory / Hybrid route (e.g., Diseño Digital / Negocios).
  * Each card MUST have: Area icon, Career Title (24px bold), ONLY 3 clean chips (Duration, Clear Cost e.g. "Pública S/ 0 · Priv. hasta S/ 1,800/mes", and Ref. Initial Salary S/), a compact horizontal AI Transformation vs. Human Advantage bar, and a tactile Coral "Ver ruta" button.
- Middle section: Clean side-by-side comparison table (desktop) / stacked comparison cards (mobile) + compact 4-step "Tu plan esta semana" progress tracker.
- Bottom Tabs ("Modo Familia y costos" | "Si tienes dudas al elegir"):
  * Inside "Modo Familia": Interactive What-If Financial Simulator (monthly budget slider in S/, toggle "Opción pública / Beca 18", toggle "Necesita mudarse (+S/ 1,260/mes)") + 1-page printable summary card with "Copiar para WhatsApp", "Descargar PNG", and "Imprimir PDF A4" buttons.
- Generate 2 layout options: one clean SaaS-style structured dashboard, and one warmer magazine-style layout with visual hierarchy cues.
```

---

### Prompt 4 — Explorador del Catálogo (40 Carreras sin Jerga)
```text
Design the Career Explorer ("Explorar 40 carreras en Perú") screen for "Rumbo · Orientador Vocacional" in Spanish, for desktop (1280px) and mobile (390px).

Requirements:
- Search bar with friendly placeholder ("Busca por interés: programación, salud, diseño, gratis...") + filter chips ("Todas (40)", "Técnicas (3 años)", "Universitarias (5–7 años)", "Con opción S/ 0") + Area dropdown.
- Master-detail layout on desktop (scrollable list on the left, rich detail panel on the right) and bottom-sheet / focused modal detail on mobile.
- NO internal IDs like C01, C11, C40 anywhere in the UI.
- Detail panel shows: Area icon, Career Title, 3 vital chips (Duration, Cost with public vs private clarity, AI Impact level), and 4 clean collapsible accordions:
  1. "Un martes típico en esta carrera"
  2. "Salidas laborales en Perú"
  3. "Requisitos y cursos clave"
  4. "Qué automatiza la IA y tu ventaja humana + Reto de 7 días"
- CTA at bottom of detail: "Comparar con mis señales (3 min)".
```

---

## 5. Checklist Antes de Pasar Cualquier Diseño de Stitch a Código

1. ¿Respeta la paleta diurna y mantiene contraste WCAG AA/AAA?
2. ¿Tiene **0** datos personales, **0** login/registro y botón visible **"Borrar sesión"**?
3. ¿Muestra máximo **3 chips vitales** por tarjeta de carrera y `tabular-nums` en montos `S/`?
4. ¿Usa lenguaje 100% humano sin jerga interna (`neuro-simbólico`, `Living Breadcrumb`, `Zero-PII`, `C01–C40`)?
5. ¿Pasa `npm run ui:guard` + `npm run build` + prueba en `360px` / `1280px` sin desborde horizontal?
