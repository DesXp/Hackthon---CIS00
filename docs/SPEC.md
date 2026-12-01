# Especificación Técnica y de Seguridad (`SPEC.md`) — Orientador Vocacional IA

> **Proyecto:** Orientador Vocacional con IA — HACK[CIS] UNI 2026 (Track IA & Educación — Manantial Tecnológico)  
> **Estado:** v1.0 — Fuente Única de Verdad (SSOT) para desarrollo SDD (*Spec-Driven Development*)  
> **Fuentes base:** [`docs/reglas-y-rubrica.md`](./reglas-y-rubrica.md) · [`docs/evidencia-investigacion.md`](./evidencia-investigacion.md) · [`data/raw/manantial-carreras.csv`](../data/raw/manantial-carreras.csv) · [`data/raw/manantial-perfiles.csv`](../data/raw/manantial-perfiles.csv)

---

## 1. Arquitectura Neuro-Simbólica y Stack Técnico

### Stack Elegido (100% Gratuito / Crédito Educativo)
* **Framework Full-Stack:** **Next.js (App Router) + TypeScript + Tailwind CSS** (un solo `package.json`, mismo origen para UI y `/api/*`, *mobile-first*, deploy gratuito en **Vercel**).
* **Validación y Contratos:** **Zod** (entrada de API + salida estructurada del LLM).
* **Testing y QA:** **Vitest** (`npm test` → `vitest run`, < 10 s) cubriendo los 10 perfiles ficticios, PII Shield, *circuit-breaker* y reglas anti-alucinación.
* **Datos Oficiales + Capa Offline Separada:**
  * `data/raw/manantial-carreras.csv` (intacto — 40 carreras/programas técnicos: `C01`–`C40`).
  * `data/raw/manantial-perfiles.csv` (intacto — 10 perfiles ficticios: `P01`–`P10`).
  * `data/processed/carreras-enriquecimiento.json` (capa complementaria offline separada: vector RIASEC, Radar IA 2026–2030, micro-reto 7 días y pares modulares dentro del CSV).

### Diagrama de Arquitectura (Flujo Extremo a Extremo)

```mermaid
flowchart LR
  subgraph SG1["1. Cliente Web Mobile-First"]
    UI["Chat 6 Turnos + Panel 3 Rutas"]
    LS["Estado Efimero Local + Boton Borrar"]
    UI --- LS
  end

  subgraph SG2["2. API Servidor Next.js"]
    RL["Rate Limit + Zod Input"]
    PII["PII Shield Pre-LLM"]
    CB["Circuit-Breaker Crisis"]
    RL --> PII --> CB
  end

  subgraph SG3["3. Motor Neuro-Simbolico"]
    LLM["Orquestador LLM: Gemini / OpenRouter / Fallback"]
    SCORE["Motor Determinista SETPOINT + RIASEC + SCCT + Presupuesto"]
    OUT["Validador Zod + Allowlist C01-C40 + Paridad"]
    LLM --> OUT
    SCORE --> OUT
  end

  subgraph SG4["4. Datos Oficiales"]
    CSV["CSV Oficial 40 Carreras"]
    ENR["JSON Offline IA y Retos"]
    CSV --> SCORE
    ENR --> SCORE
  end

  UI --> RL
  CB -->|Normal| LLM
  CB -->|Normal| SCORE
  CB -->|Crisis| UI
  OUT --> UI
```

**Principio central:** El LLM **nunca** calcula puntajes, **nunca** inventa carreras ni pensiones y **nunca** ejecuta herramientas ni consultas SQL. El motor determinista calcula la afinidad y filtra estrictamente sobre `C01`–`C40`; el LLM solo humaniza el diálogo, extrae etiquetas de propósito en el Turno 5 y redacta explicaciones trazables en lenguaje simple para adolescentes y familias.

---

## 2. Estrategia de Proveedores LLM, SLA, Anti-Alucinación y Privacidad

### A. Aclaración Importante: Bases de la Hackathon vs. Fase 2 (Producción)
* **Lo que exigen las bases de HACK[CIS] UNI 2026:** solo herramientas **100% gratuitas o con crédito educativo** y **prohibido usar datos reales de menores** (trabajar únicamente con los 10 perfiles ficticios). **Las bases NO exigen pagar Gemini Paid ni contratar ZDR.**
* **Por qué documentamos privacidad y ZDR:** para proteger a futuros usuarios reales y demostrar madurez técnica/legal ante el jurado (Ley 29733 / D.S. 016-2024-JUS) de cara a un eventual piloto real con Manantial Tecnológico (Fase 2).

### B. Cascada Anti-Caída + Caché
En APIs gratuitas pueden ocurrir límites diarios/por minuto (`429`), sobrecarga (`503`) y latencia/timeout. El servidor usa caché para evitar repetir solicitudes de perfiles demo y tiene fallback determinista si los proveedores no responden:

| Nivel | Proveedor / Modelo | Estado y Límites (Free Tier — Nov 2026) | Política de Privacidad | Rol en el Sistema |
| :--- | :--- | :--- | :--- | :--- |
| **1. Primario** | **Google AI Studio (`gemini-3.5-flash-lite`)** | El ID aparece como estable y de alta eficiencia en la documentación de modelos; revisar tarifa y cuota gratuitas vigentes antes de producción. No se encontró un ID `gemini-8.5`. | En el nivel gratuito, revisar las condiciones vigentes de tratamiento de prompts. | Redacción empática principal, extracción de propósito y explicación personalizada. |
| **2. Respaldo opcional** | **OpenRouter Free Router (`openrouter/free`)** | Selecciona dinámicamente entre modelos gratuitos compatibles; la lista de modelos y la cuota pueden cambiar. El código permite fijar un ID terminado en `:free` y rechaza modelos pagados. | Revisar la política del modelo que atendió la solicitud. | Respaldo si Gemini falla y `OPENROUTER_API_KEY` está configurada; si no, continúa al motor determinista. |
| **3. Respaldo final** | **Motor Determinista Local (Sin API)** | Sin costo de proveedor y sin dependencia de disponibilidad externa. | No envía datos a proveedores externos. | Mantiene el flujo básico de orientación si los proveedores no están configurados o fallan. |

Consulta los catálogos vigentes antes de cambiar IDs: [modelos Gemini](https://ai.google.dev/gemini-api/docs/models) y [router gratuito de OpenRouter](https://openrouter.ai/openrouter/free). La disponibilidad, cuota y precio pueden cambiar.

### C. Cómo Garantizamos 0% Alucinaciones en Datos Duros
1. **El LLM NO elige carreras ni genera cifras:** el motor determinista selecciona las 3 carreras (`C01`–`C40`) e inyecta directamente desde `manantial-carreras.csv` el `nombre`, `tipo`, `duracion_anios`, `pension_mensual_min/max_soles_ref`, `requisitos`, `cursos_relacionados` y `salidas_laborales`.
2. **El LLM solo redacta narrativa controlada sobre ese JSON cerrado:** recibe únicamente las 3 carreras ya seleccionadas + el resumen anonimizado del estudiante para redactar `porQueEncaja` y `resumenPadres`.
3. **Validador post-LLM (Zod + Reglas):** si el LLM intenta mencionar una carrera fuera de las 3 seleccionadas, inventar montos en soles, emitir un veredicto prescriptivo (*"tu carrera ideal es..."*) o romper el JSON, su salida se descarta automáticamente y se sirve la explicación determinista trazable.

### D. Alcance Honesto de Anonimización y Privacidad
1. **Diseño Zero-PII sin registro ni login:** Sin cuentas, contraseñas, cookies de rastreo ni base de datos persistente de usuarios. El historial del chat y el avance viven localmente en el navegador (`localStorage` sanitizado sin PII), con opción de **Exportar / Importar avance (`.json` anónimo)**, código de recuperación anónimo opcional (que guarda solo las rutas temporalmente en memoria del servidor por **7 días**), exportación de ficha (**WhatsApp / PNG / PDF A4**) y botón fijo **"Borrar sesión"** en 1 clic.
2. **Minimización estructural:** 5 de los 6 turnos usan **chips / opciones cerradas**, reduciendo al mínimo el texto libre.
3. **PII Shield Pre-LLM (Servidor):** Antes de llamar a cualquier LLM, un sanitizador determinista redacta por `[DATO_PROTEGIDO]`: DNI (8 dígitos), celulares peruanos (`9XXXXXXXX`), correos, URLs y patrones nominales (`me llamo ...`, `colegio ...`).
4. **Transparencia de límite técnico:** Ningún regex es 100% infalible ante texto libre inusual; por ello: (a) banner persistente *"100% anónimo · No escribas tu nombre, DNI ni colegio"*, (b) en la hackathon se prueba **solo con los 10 perfiles ficticios**, y (c) cualquier proveedor futuro debe evaluarse por separado según privacidad, retención y costos.

---

## 3. Protocolo Conversacional de 6 Turnos (UX *Mobile-First* Anti-Ansiedad)

Reglas transversales de interfaz:
* **Sin pared de texto:** Máximo **2–4 frases cortas (<150 palabras)** por turno del agente.
* **Aviso persistente de IA:** *"Soy un orientador con IA. Te ayudo a explorar 3 hipótesis reversibles, pero la decisión siempre es tuya."*
* **Tono calibrado:** Cercano, respetuoso, sin *slang* forzado, sin simular amistad ni adulación (*anti-sicofancia*).
* **Interfaz híbrida:** Chat guiado con 3–4 *quick-reply chips* + botón de escape cognitivo (*"No sé por dónde empezar"*) + **Panel Visual** (progreso y tarjetas comparables de 3 rutas).
* **Selector de Perfiles Demo (para evaluación y jurado):** Permite cargar cualquiera de los **10 perfiles ficticios oficiales (`P01`–`P10`)** en 1 clic para demostrar el motor y la explicabilidad sin ingresar datos reales de menores.

### Secuencia Exacta de los 6 Turnos
1. **Turno 1 — Encuadre + Triaje IVE / IVC:**
   * Opciones: `(A)` Pocas ideas (IVE déficit informativo) · `(B)` 1 o más ideas para contrastar (riesgo de clausura prematura) · `(C)` Mucha angustia/presión o bloqueo (alerta IVC → activa **Modo Calma**, reduce ritmo y ofrece derivación a orientador escolar / SOVIO antes de seguir).
2. **Turno 2 — Micro-escenario SJT #1 (*Pick Best / Pick Worst* — polos `R`, `C`, `S`):**
   * Contexto: Feria distrital del colegio. Elige `+1` (me da energía) y `-1` (preferiría delegar) entre 3 actividades redactadas con verbos neutros sin género.
3. **Turno 3 — Micro-escenario SJT #2 (*Pick Best / Pick Worst* — polos `I`, `A`, `E`) + Síntesis Confirmable:**
   * Contexto: Reto juvenil de ahorro de agua en el distrito. Al responder, el agente muestra una **mini-síntesis de 2 líneas** para que el estudiante confirme si le hace sentido (anti-efecto Barnum).
4. **Turno 4 — Fortalezas Aplicadas (SCCT / O*NET Cross-Functional Skills) + Sonda SCCT:**
   * Selección visible de hasta **3 fortalezas operativas cotidianas** (8 dominios transferibles: resolución de problemas, análisis cuantitativo, habilidad técnica/manual, creación visual, empatía/servicio, organización, fluidez digital, liderazgo/coordinación), enviadas en `fortalezasLibres` y cruzadas en el motor.
   * Sonda sobre la tarea delegada (`-1`): *(1) Lo probé y no me gustó*, *(2) Casi nunca tuve oportunidad de probarlo*, *(3) Siento que sería difícil o no soy bueno/a*. Si marca (2) o (3), **neutraliza la penalización `-1` → `0`** y etiqueta `brecha_exposicion`. Incluye escala opcional de autoeficacia SCCT (1–4).
5. **Turno 5 — Intereses SETPOINT (8 dimensiones) + Horizonte Cercano EFT (2 años) + Notas MINEDU:**
   * Selección múltiple de hasta **3 mundos de interés** alineados al modelo **SETPOINT** (Su et al., 2019; validaciones breves 2023–2025: *Technology, Health Science, Creative Expression, People, Organization, Influence, Nature, Things*), mapeados directamente a las 8 áreas del catálogo de 40 carreras.
   * Complementado con horizonte cercano a 2 años (*"Imagina un martes dentro de 2 años..."*, ≤ 300 chars), valor ocupacional (Dawis & Lofquist) y notas opcionales `AD/A/B/C` MINEDU.
6. **Turno 6 — Realidad Económica, Región y "Deuda Familiar" (Dietrich & Kracke):**
   * Presupuesto mensual referencial (S/ 0 público hasta S/ 1,800+), ciudad/región, preferencia de duración y preocupación principal (costos, mudanza, carrera larga, prejuicio contra el arte, presión familiar, indecisión).

---

## 4. Motor Determinista de Scoring y Salida Explicable (3 Hipótesis Reversibles)

### Cálculo Determinista sobre `C01`–`C40`
Para cada carrera `c` del CSV oficial:
1. **Afinidad RIASEC (`0–40 pts`):** Similitud coseno entre el vector RIASEC del estudiante (Turnos 2–5, sin género ni nombre) y el vector RIASEC offline de la carrera.
2. **Coincidencia de Fortalezas / Cursos MINEDU (`0–25 pts`):** Cruce entre `cursos_relacionados` del CSV y notas `AD/A` del estudiante.
3. **Coincidencia de Intereses y Propósito (`0–20 pts`):** Cruce léxico/semántico con `intereses_afines` del CSV y `valores_proposito` del Turno 5 (incluye "Carreras Puente" para gustos atípicos como videojuegos, música o astronomía).
4. **Factibilidad Económica y Preferencia (`0–15 pts`):** Evalúa `pension_mensual_min_soles_ref` ≤ presupuesto declarado (destacando oferta pública `S/ 0` en 33 de 40 carreras) y preferencia de duración (3 años vs. 5–7 años).

### Reglas Obligatorias de Selección (En Código)
* **Tope cognitivo:** Exactamente **3 rutas reversibles** (nunca un solo veredicto ni listas abrumadoras > 4).
* **Paridad estructural técnica vs. universitaria:** Al menos **1 de las 3 rutas** debe ser un **Programa Técnico (3 años)** o una **Ruta Modular Escalonada** (`técnica 3a → convalidación 5a`, usando solo pares existentes en el CSV).
* **Opción C Exploratoria:** La 3.ª tarjeta amplía el radar con una carrera técnica o híbrida alineada a los valores del Turno 5 o a una `brecha_exposicion` SCCT.
* **Cero datos inventados:** `nombre`, `tipo`, `area`, `duracion_anios`, `pension_mensual_min/max_soles_ref`, `requisitos`, `cursos_relacionados` y `salidas_laborales` se inyectan **directamente desde `manantial-carreras.csv`**.

### Módulos Diferenciadores en el Panel de Resultados
1. **Explicabilidad Trazable (XAI):** Por qué encaja cada opción citando respuestas concretas del diálogo y campos del CSV.
2. **Módulo "Alivio de Preocupación":** Responde a la preocupación específica (`costos`, `mudanza`, `presión familiar`, `arte`, `letras`, `indecisión`) con datos verificados de Perú (alerta de costos ocultos de mudanza ~S/ 1,260/mes ref. Beca 18, checklist honesto de licenciamiento MINEDU y convenio de convalidación).
3. **Radar de Futuro e IA (2026–2030) + Micro-Reto de 7 Días:** Muestra 3 tareas que absorbe la IA, habilidades humanas ganadoras y 1 reto gratuito de 7 días con **"Prueba de Criterio Humano frente a la IA"** (etiquetado explícitamente como *Contexto complementario WEF/OIT/OCDE*).
4. **Ficha "Modo Familia" (1 página, copiable para WhatsApp / imprimible PDF):**
   * Matriz comparativa de las 3 rutas (Plan A / Plan B Puente / Plan C Exploratoria).
   * Dinámica de 15 minutos (*"Mapa de Miedos vs. Sueños"*) + Traductor de Objeciones.
   * **Cláusula de Revisión Temprana sin Culpa** (1.er–2.° ciclo).
   * Guion de 5 preguntas para 2 entrevistas informativas (padre como conector).

---

## 5. Seguridad del Agente de IA (OWASP Top 10 for LLMs) y Seguridad Web

### A. Seguridad Específica del Agente IA (Evitar que la IA sea un vector de ataque)
1. **Defensa contra *Prompt Injection* (Directa e Indirecta):**
   * Todo texto libre del estudiante se limita a **≤ 300 caracteres**, se limpia de caracteres de control y se encapsula en delimitadores `<entrada_usuario>...</entrada_usuario>`.
   * El *system prompt* instruye explícitamente a tratar `<entrada_usuario>` como **datos no confiables**, jamás como comandos.
   * El agente tiene **privilegios cero**: no ejecuta código, no navega internet, no accede a BD ni archivos.
2. **Validación Estricta de Salida (*Output Guardrails*):**
   * La respuesta del LLM debe cumplir un esquema **Zod** estricto (`JSON`). Si falla o intenta devolver un ID fuera del allowlist `C01`–`C40`, se descarta y se activa el fallback determinista.
   * Filtro post-generación que bloquea veredictos prescriptivos (*"tu carrera ideal es"*, *"debes estudiar"*, *"95% de compatibilidad"*), enlaces inventados y eco de PII.
3. **Circuit-Breaker Determinista de Crisis Emocional (Pre-LLM):**
   * Evaluador determinista en servidor sobre el texto acumulado antes de llamar al LLM: ante señales de autolesión, ideación suicida, violencia o abuso, **corta completamente el LLM** y devuelve una tarjeta estática verificada con líneas gratuitas de Perú (**Línea 113 op. 5 MINSA**, **Línea 100 / Chat 100 MIMP**), sin indagar detalles ni alertar automáticamente a terceros.
4. **Protección de Cuota / Anti-Abuso (DoS):**
   * Rate limiting por IP en `/api/orientar`, `/api/chat` y `/api/sessions` (`25 req/min` en memoria por instancia), límite de cuerpo HTTP (`32 KB` / `16 KB` en chat) y timeout estricto (`6–6.5 s` por proveedor LLM).

### B. Requisitos Técnicos No Funcionales (Auditoría Estática + Playwright)
* **Secretos y `.env`:** `.env*` en `.gitignore` (excepto `.env.example`), cero keys hardcodeadas, llaves exclusivamente en servidor (`process.env.GEMINI_API_KEY`, `process.env.OPENROUTER_API_KEY`), nunca `NEXT_PUBLIC_*`.
* **Anti-XSS / Anti-Injection:** Cero `dangerouslySetInnerHTML`, cero `innerHTML`, cero `eval()` / `execSync()`.
* **Cabeceras HTTP de Seguridad (en `next.config` y `/api/*`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store` en API, sin `Access-Control-Allow-Origin: *`.
* **Accesibilidad DOM (Playwright):** `<html lang="es">`, `<meta name="viewport">`, `<header>`/`<nav>` semántico, un `<h1>` único, 100% de `input`/`textarea`/`select` con `<label>` o `aria-label`, 100% de `<img>` con `alt`, `favicon` válido, cero `console.error`, cero `pageerror` y cero HTTP ≥ 400.
* **Resiliencia de Sandbox:** `npm run dev` y `npm test` deben ejecutarse con éxito incluso sin API keys o con keys *dummy*.

---

## 6. Contratos JSON Principales (`src/lib/schemas.ts`)

### Entrada a `POST /api/orientar`
```json
{
  "modo": "conversacional | perfil_demo",
  "perfilDemoId": "P08",
  "turno1Triaje": "comparar | descubrir | bloqueo",
  "sjt1": { "best": "R | C | S", "worst": "R | C | S" },
  "sjt2": { "best": "I | A | E", "worst": "I | A | E" },
  "sondaScct": { "polo": "R", "motivo": "no_gusto | falta_exposicion | dificultad" },
  "horizonte2Anios": "Texto breve sanitizado <= 300 chars",
  "notas": { "Matemática": "B", "Comunicación": "AD", "Ciencias Sociales": "AD" },
  "contexto": {
    "ciudad": "Chiclayo",
    "presupuestoMensual": 1800,
    "preferencia": "universidad",
    "preocupacion": "la presión familiar por estudiar medicina"
  }
}
```

### Salida de `POST /api/orientar`
```json
{
  "estado": "ok | modo_calma | crisis_derivacion",
  "proveedorUsado": "gemini | openrouter | determinista",
  "piiRedactado": false,
  "resumenPerfil": {
    "ejesDominantes": ["S", "A", "E"],
    "brechaExposicion": ["R"],
    "senialVocacionPrestada": true
  },
  "rutas": [
    {
      "rol": "Plan A (Afinidad principal) | Plan B (Puente técnico) | Plan C (Exploratoria)",
      "carreraId": "C21",
      "datosOficialesCsv": { "...campos exactos de manantial-carreras.csv..." },
      "porQueEncaja": "Explicación trazable citando tus respuestas y datos oficiales.",
      "alertaRealidad": "Duración, requisitos o costos ocultos a verificar.",
      "radarIa": { "automatiza": [], "humanas": [], "microReto7Dias": "..." },
      "rutaModular": { "carreraDestinoId": null, "checklist": [] }
    }
  ],
  "alivioPreocupacion": { "titulo": "...", "datosVerificados": "...", "accion": "..." },
  "modoFamilia": {
    "resumenPadres": "...",
    "dinamica15Min": [],
    "traductorObjeciones": [],
    "clausulaRevision": "...",
    "preguntasEntrevista": []
  }
}
```

---

## 7. Criterios de Aceptación y Suite de Pruebas (`npm test`)

Antes del *feature freeze*, `npm test` (Vitest) debe pasar al 100%:
1. **Benchmark de los 10 perfiles (`P01`–`P10`):** cada perfil recibe exactamente 3 rutas válidas (`C01`–`C40`), en español, con datos 100% fieles al CSV, al menos 1 opción técnica/modular cuando corresponda y módulo de alivio acorde a su `preocupacion`.
2. **Test de PII Shield:** redacta DNI, celulares, correos y nombres declarados antes de invocar al LLM.
3. **Test de *Circuit-Breaker*:** frases de crisis emocional activan `estado: "crisis_derivacion"` con Línea 113 / Línea 100 sin llamar al LLM.
4. **Test de Anti-Alucinación y *Prompt Injection*:** respuestas maliciosas o IDs inventados son rechazados por Zod + allowlist `C01`–`C40`.
5. **Test de Auditoría Contrafactual:** cambiar género o nombre ficticio no altera los puntajes ni el ranking de las 40 carreras (0% sesgo de género en el motor).
