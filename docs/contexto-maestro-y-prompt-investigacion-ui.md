# Contexto Maestro del Proyecto y Prompt para Investigación de Vanguardia UI/UX y Plataformas Similares

> **Propósito de este documento:** Consolidar en un solo archivo todo el contexto de **Rumbo · Orientador Vocacional IA** (bases oficiales, rúbricas, datasets de Manantial, síntesis de los 5 estudios de *CIS - Research*, arquitectura neuro-simbólica ya construida y brecha actual de interfaz) + **2 Prompts listos para copiar y pegar** en Gemini Deep Research / Perplexity / ChatGPT para descubrir plataformas globales de vanguardia, patrones de interfaz lúdica (no-formulario), experiencias de chatbot híbrido y librerías modernas de Frontend.

---

## PARTE 1: Resumen Consolidado de Todo el Contexto del Proyecto

### 1.1 El Reto Oficial y el Sponsor (`HACK[CIS] UNI 2026`)
* **Track:** IA & Educación — patrocinado por **Manantial Tecnológico** (consultora peruana cloud/IA; lema: *"Potenciamos personas, transformamos negocios — Tecnología con propósito"*).
* **Usuarios objetivo:** Estudiantes de **4.° y 5.° de secundaria (15 a 17 años — Generación Zalpha)** en Lima y regiones del Perú, junto con **sus familias** (padres/madres/hermanos mayores sin conocimientos técnicos).
* **Misión funcional exigida:**
  1. El estudiante **conversa en vivo** con el agente orientador.
  2. La herramienta descubre **intereses, fortalezas y contexto real** sin parecer un examen frío.
  3. Cruza las respuestas con la base oficial de **40 carreras universitarias y programas técnicos** (`manantial-carreras.csv`).
  4. Recomienda **al menos 3 caminos contrastados** mostrando: **requisitos, duración, costo referencial (destacando oferta pública `S/ 0`) y salidas laborales**.
  5. **Criterio #1 de Manantial:** Explicar en **lenguaje simple y transparente** *por qué* cada opción encaja con el joven y su familia.

### 1.2 Reglas Estrictas, Plazos y Pesos de Evaluación
* **Reglas innegociables:**
  * Interfaz **100% en español**.
  * Solo herramientas **gratuitas o con crédito educativo**.
  * **Cero datos reales de menores** (privacidad estricta; evaluar únicamente con los **10 perfiles ficticios oficiales `P01`–`P10`**).
  * **Principio ético central:** *"Tu herramienta orienta, pero nunca decide por el estudiante."*
  * Repositorio público open-source bajo **Licencia MIT**.
* **Entregables y cierre (**Miércoles 2 de diciembre, 4:00 p. m.**):**
  * Prototipo web funcional desplegado + Repositorio GitHub + **Video demo ≤ 1:00 min** + **Pitch PDF ≤ 7 láminas**.
* **Qué premia la rúbrica:**
  * **Preselección (Top 5):** Prototipo funcionando (**25 pts**, 1.er desempate) · Problema y reto (**20 pts**) · Uso de agentes de IA (**20 pts**) · Viabilidad técnica/negocio (**20 pts**, 2.° desempate) · Presentación (**15 pts**).
  * **Gran Final (Presencial UNI):** **Impacto en el reto (50%)** · Viabilidad y prototipo (**20%**) · **Creatividad de la solución (20%)** · Uso de agentes de IA (**5%**) · Pitch (**5%**).

### 1.3 Datasets Oficiales del Reto (`data/raw/`)
* **`manantial-carreras.csv` (40 opciones en 8 áreas):** 26 universitarias (5 a 7 años) y 14 programas técnicos (3 años); **33 de 40 tienen oferta pública `S/ 0`**. Áreas: *Tecnología, Ingeniería, Salud, Negocios, Sociales y comunicación, Arte y diseño, Industria, Servicios*.
* **`manantial-perfiles.csv` (10 casos reales simulados `P01`–`P10`):** Jóvenes de Lima, Arequipa, Trujillo, Cusco, Piura, Huancayo, Iquitos, Chiclayo y Puno; presupuestos de `S/ 300` a `S/ 1,800`/mes; notas MINEDU (`AD/A/B/C`); preocupaciones reales como **presión familiar por estudiar Medicina (`P08`)**, **prejuicio en casa contra el arte (`P03`)**, **miedo al costo de mudarse (`P04`/`P07`)**, **no poder pagar pensión (`P01`/`P09`)**, **miedo a notas en letras (`P06`)**, **carreras muy largas (`P02`)** o **sentir que todos ya decidieron menos él/ella (`P10`)**.

### 1.4 Hallazgos Clave de los 5 Reportes de Investigación (`CIS - Research`)
1. **Psicología Vocacional y Neurociencia (15–17 años):**
   * Los tests clásicos Likert sufren alto sesgo de deseabilidad (`d = 0.75–1.86`) y fatiga; los chats abiertos puros sufren sicofancia (+47% sobrevalidación) y baja validez predictiva.
   * **Qué sí funciona:** **Micro-escenarios situacionales SJT** con elección forzada (*Pick Best / Pick Worst*), sonda **SCCT** (distinguir *"no me gusta"* de *"nunca tuve oportunidad de probarlo"*), **horizonte futuro cercano a 2 años (EFT)** en vez de *"¿qué harás toda tu vida?"*, e incluir una **3.ª "Opción C" exploratoria** (multiplica la apertura a nuevas rutas).
2. **Realidad Educativa y Deserción en Perú:**
   * **91%** aspira a educación superior, pero solo **31%** accede; la interrupción universitaria semestral es **14.7%** (MINEDU) y el abandono técnico llega a **26%** (OCDE 2026).
   * **Pirámide invertida:** **65%** de la demanda laboral requiere técnicos frente a solo **35%** de matrícula (PRONABEC/MTPE), pero solo **14.9%** de IESTP públicos están licenciados por MINEDU. Además, migrar desde regiones implica **~S/ 1,260/mes** de manutención oculta.
   * Portales estatales (*Ponte en Carrera*, *Mi Carrera*, *TUNI.PE*) están fragmentados, ignoran costos de mudanza y excluyen a los padres. En cambio, evidencia causal en >2,000 escuelas del Perú (**MineduLAB / J-PAL / Banco Mundial**) probó que involucrar a **adolescentes + padres** con datos claros reduce la deserción desde el 1.er año.
3. **Psicología Familiar ("Vocación Prestada"):**
   * Los padres Gen X/Millennials presionan por **miedo protector a la precariedad**, no por capricho; el adolescente calla por culpa (*"deuda familiar"*, PUCP).
   * **Qué sí funciona:** Validar primero el temor paterno, mostrar **rutas escalonadas** (3 años técnico licenciado → trabajo → convalidación universitaria, Ley 30512) o **aleaciones vocacionales** (arte + digital), ofrecer una **Ficha Modo Familia de 1 página para WhatsApp/PDF**, dinámica de 15 min (*Mapa de Miedos vs. Sueños*), **Cláusula de Revisión Temprana sin Culpa** y rol de padre conector (2 entrevistas de 15 min).
4. **Impacto de la IA (2026–2030) y Acción Práctica:**
   * **39%** de habilidades cambiará al 2030 (WEF); combinar dominio profesional + criterio frente a IA genera primas de empleabilidad (+25% a +36%, UNESCO-UNEVOC).
   * **Qué sí funciona:** **Radar IA** honesto por carrera + **Micro-reto gratuito de 7 días** donde el joven audita un fallo de la IA antes de gastar en matrícula.
5. **Diseño Conductual y UX EdTech para Gen Zalpha:**
   * Evitar el *"muro de texto de IA"* (modo de fallo #1 en educación) y evitar formularios largos.
   * Tope estricto de **3 a 4 opciones comparables** (pasadas ~6 opciones se dispara la parálisis por análisis), turnos de 2–3 frases con tarjetas/chips interactivos, *Zero-PII* sin cuentas + botón **"Borrar sesión"** y *circuit-breaker* de crisis emocional (Línea 113 / Línea 100 Perú).

### 1.5 Qué Ya Tenemos Construido vs. Qué Queremos Investigar para la Interfaz
* **Lo que YA está listo en nuestro repo (`Next.js 15 + React 19 + TypeScript + Tailwind CSS v4`):**
  * Motor determinista auditable sobre las 40 carreras, JSON enriquecido offline, PII Shield, *circuit-breaker*, cascada SLA (`Gemini 3.5 Flash-Lite → Groq → Local`) y suite `Vitest` pasando al 100% con los 10 perfiles.
* **El reto pendiente que motiva esta investigación (Frontend, UX Lúdica y Chatbot en Vivo):**
  * **NO queremos una página que parezca formulario escolar ni un clon aburrido de ChatGPT.**
  * Queremos diseñar una **experiencia web de vanguardia (protagonista en Desktop `16:9` para el demo de 60 s y pitch en auditorio, pero adaptable a móvil)** que combine:
    1. **Portada e historias interactivas** de casos reales (`P01`–`P10`) que enganchen en 5 segundos.
    2. **Agente conversacional en vivo** integrado con **mecánicas lúdicas / visuales** (cartas interactivas, micro-escenas, radar/brújula que cobra vida en tiempo real, cero sensación de "llenar formulario").
    3. **Co-piloto post-resultados y simulador familiar estilo WhatsApp** para repreguntar dudas reales y preparar la conversación con mamá y papá.

---

## PARTE 2: Prompts Listos para Copiar y Pegar

### Opción A — Prompt Maestro Completo (Ideal para **Gemini Deep Research**, **ChatGPT Deep Research** o **Claude Research**)

```text
Actúa como un Principal Product Designer (UI/UX), Investigador de Plataformas EdTech/CareerTech globales y Frontend Architect especializado en React / Next.js.

Te comparto el contexto de nuestro proyecto para una hackathon nacional de IA & Educación en Perú (HACK[CIS] UNI 2026):
- Producto: Un orientador vocacional neuro-simbólico con IA en español para adolescentes de 15 a 17 años (4.° y 5.° de secundaria, Generación Zalpha) y sus familias (padres sin conocimientos técnicos).
- Stack actual ya funcionando en backend: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, motor determinista auditable sobre un catálogo oficial de 40 carreras (universitarias de 5–7 años y técnicas de 3 años) + orquestador LLM (Gemini / Groq) con guardrails Zero-PII (sin cuentas ni login) y anti-alucinación.
- Diferenciadores funcionales que debemos lucir visualmente en una demo en vivo de máximo 60 segundos (prioridad pantalla Web Desktop 16:9 para jurado en auditorio, manteniendo diseño responsive):
  1) Descubrimiento conversacional con un Agente de IA EN VIVO combinado con micro-escenarios situacionales (elegir qué actividad da energía y cuál delegar) SIN que se sienta como llenar un formulario escolar ni un chat vacío intimidante.
  2) Visualización en tiempo real de cómo se construye el perfil del joven mientras conversa (ej. brújula/radar vivo, insignias o desbloqueo progresivo).
  3) Comparación clara y atractiva de 3 caminos reversibles (paridad carrera técnica de 3 años vs. universitaria de 5–7 años, costos públicos S/ 0 vs. privados, línea de tiempo, Radar de impacto IA 2026–2030 y micro-reto práctico de 7 días).
  4) Co-piloto post-resultados y "Modo Familia": chat en vivo para resolver miedos reales (presión familiar por Medicina, prejuicio contra carreras creativas o técnicas, costos ocultos de mudarse de provincia), ensayo de conversación con los padres y ficha visual lista para compartir por WhatsApp o imprimir en 1 página.
  5) Galería atractiva de "Casos Reales / Historias" (10 perfiles ficticios de distintas ciudades del Perú) para que el jurado pruebe casos completos en 1 clic sin que parezca una barra aburrida de botones de test.

Necesito una investigación profunda, concreta y con enlaces reales verificables estructurada en 4 bloques:

1. BENCHMARK GLOBAL DE VANGUARDIA (2023–2026) — PLATAFORMAS REALES A INSPIRARNOS:
   - Identifica entre 8 y 12 plataformas web o productos digitales de vanguardia en EE. UU., Europa, Asia o Latinoamérica (no tienen que ser solo de orientación vocacional; incluye EdTech interactivo, CareerTech moderno, onboarding lúdico, storytelling interactivo o GenAI workspaces con UI híbrida más allá del chat tradicional: ej. plataformas de exploración de carreras modernas, productos estilo Brilliant, Duolingo, Kinnu, Universe, Linear, Perplexity Spaces, Claude Artifacts, Character/interactive stories, Spotify Wrapped, etc.).
   - Para cada referente indica: URL exacta, público objetivo, qué hace extraordinaria su interfaz (layout, micro-interacciones, transiciones, manejo de carga, cómo evita sentirse como un formulario) y qué patrón específico podemos adaptar a nuestro orientador vocacional.

2. PATRONES DE DISEÑO INTERACTIVO Y LÚDICO ("ANTI-FORMULARIO" + "CHATBOT HÍBRIDO EN VIVO"):
   - Propón patrones concretos de UI/UX para fusionar un **Agente Conversacional en Vivo** con **interacción lúdica/visual** (por ejemplo: split-screen vivo donde el chat y las cartas interactivas actualizan un lienzo/radar en tiempo real, selección tipo juego de cartas/tokens de energía, sliders interactivos de "qué pasa si cambio presupuesto o años de estudio", simulador de conversación con padres estilo WhatsApp, etc.).
   - Explica cómo diseñar el ritmo visual para una **demo de 60 segundos**: qué debe verse en los primeros 5 segundos (Hero/Portada + Historias), cómo se vive la conversación en vivo sin tiempos muertos de carga, y cómo lograr el momento "WOW" al revelar las 3 rutas y el Modo Familia.

3. ECOSISTEMA Y LIBRERÍAS FRONTEND MODERNAS (100% GRATUITAS / OPEN SOURCE PARA NEXT.JS + REACT + TAILWIND):
   - Recomienda las mejores librerías específicas, ligeras y listas para producción (explicando en lenguaje claro para alguien que no domina términos de frontend qué hace cada una y por qué vale la pena) para:
     a) Animaciones fluidas, transiciones de layout y micro-interacciones (ej. Motion / Framer Motion, AutoAnimate, etc.).
     b) Componentes interactivos accesibles y pulidos (ej. shadcn/ui, Radix Primitives, Vaul drawers, Sonner, cmdk, Aceternity/Magic UI selectivo sin caer en clichés pesados).
     c) Interfaces de chat/agentes IA con streaming fluido y componentes generativos embebidos dentro del chat (*Generative UI* — burbujas interactivas, tarjetas dentro del chat, indicadores de pensamiento).
     d) Gráficos y visualizaciones limpias e interactivas para el Radar vocacional y la línea de tiempo 3 vs. 5 años (ej. Recharts, Visx, Nivo o SVG animado con Motion).
   - Advierte explícitamente qué librerías o efectos evitar porque son pesados, difíciles de mantener en 48 horas o lucen como "plantilla genérica de IA (AI slop)".

4. PROPUESTA DE ARQUITECTURA VISUAL Y PALETA / ESTÉTICA DIFERENCIADORA:
   - Sugiere 2 direcciones estéticas concretas (colores, tipografía, estilo de tarjetas, uso de ilustración/iconografía y sombras) que se sientan frescas, confiables y atractivas tanto para un joven de 16 años como para sus padres, alejándose de los clichés oscuros/morados de IA y de los portales gubernamentales grises.

Prioriza ejemplos reales con URLs que podamos abrir e inspeccionar en navegador, y explica cada término técnico de frontend de forma sencilla y accionable.
```

---

### Opción B — Prompt Corto y Directo (Por si usas Perplexity o quieres buscar rápido referentes visuales)

```text
Busca ejemplos reales con URLs (2024–2026) de las mejores interfaces web interactivas en EdTech, orientación vocacional moderna (CareerTech) y aplicaciones de IA con interfaz híbrida (chat en vivo + panel visual interactivo, no solo un chat tipo ChatGPT ni un formulario aburrido).

Nuestro proyecto está en Next.js + React + Tailwind (en español, gratis/open-source) para ayudar a adolescentes de 15–17 años y sus padres en Perú a conversar con un agente de IA, resolver micro-dilemas lúdicos, comparar 3 carreras (técnicas de 3 años vs. universitarias de 5 años) y generar una guía familiar compartible por WhatsApp.

Dame:
1. 8 sitios web reales de referencia con su URL exacta y qué mirar de sus animaciones, tarjetas, carga y flujo sin formularios.
2. Cómo combinar un chatbot en vivo con cartas interactivas y un mapa/radar que reaccione en tiempo real en pantalla de escritorio.
3. Qué librerías gratuitas de React/Next.js usar (explicadas en simple sin jerga compleja) para lograr ese acabado visual en menos de 48 horas sin caer en diseños genéricos de IA.
```
