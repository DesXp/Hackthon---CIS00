# Gestión Ágil, Priorización y Metodología — HACK[CIS] UNI 2026

> Este documento estructura el proyecto conectando las **5 sesiones del Bootcamp oficial** de la hackathon con un marco de gestión ágil para las **112 horas** del equipo.

---

## 1. El Rol del Agente de IA (El "5.º Miembro del Equipo")

En esta hackathon, el agente de IA no es solo un generador de código, sino el **harness de ingeniería y calidad**:
* **Arquitecto de Contratos (SDD):** Define y valida los esquemas JSON (`SPEC.md`) antes de programar para que Frontend y Backend trabajen en paralelo.
* **Motor de Pruebas (Security & Testing):** Ejecuta scripts de validación automática sobre los **10 perfiles ficticios** para auditar que el recomendador cumpla las reglas (en español, ≥3 caminos, 0 costos inventados, 0 datos reales de menores).
* **Guardián de Alcance (Timeboxing):** Alerta cuando una idea excede el presupuesto de tiempo de las 112h.

---

## 2. Herramientas Recomendadas para Organizarse (Recomendación: GitHub Projects)

Para no perder tiempo creando cuentas externas ni dispersar la información, la mejor combinación para este equipo es:

### A. Gestión de Tareas: **GitHub Projects (Integrado en el Repositorio)**
* **Por qué es la mejor opción:** Viene gratis dentro de su propio repositorio `DesXp/Hackthon---CIS00`. Los revisores de la hackathon entran al repo y ven inmediatamente un equipo organizado con commits vinculados a tareas.
* **Cómo activarlo en 2 minutos:**
  1. En GitHub, dentro de `DesXp/Hackthon---CIS00`, ir a la pestaña **Projects** → **New project** → Elegir plantilla **Board (Kanban)**.
  2. Columnas estándar: `📋 Backlog` → `⏳ En Progreso (WIP = 1)` → `🔍 En Revisión / PR` → `✅ Listo (Done)`.
  3. Vincular las Issues directamente a los commits usando `#número-issue` (ej. `git commit -m "feat: matching engine closes #3"`).

### B. Comunicación Rápida: **Grupo de WhatsApp / Discord del Equipo**
* Para updates asíncronos cortos al terminar cada bloque de trabajo:
  * *1. Qué avancé (link al commit/PR)*
  * *2. Qué haré ahora*
  * *3. Si tengo algún bloqueo*

### C. Especificación Central: **`docs/SPEC.md` en el Repositorio**
* Fuente única de verdad para el diseño de interfaces, contratos JSON y prompts del agente.

---

## 3. Alineación con las 5 Sesiones del Bootcamp

| Módulo del Bootcamp | Cómo se plasma en nuestro proyecto | Entregable / Evidencia |
| :--- | :--- | :--- |
| **1. Design Thinking & Design Sprint** | Empatía con Lucía (16 años) y su familia. Mapa de 5 Porqués y formulación HMW (*How Might We*). | `docs/notas-brainstorming-y-enfoque.md` (Sección 1) |
| **2. Validación de Negocio & Pitch** | Sustento con datos de SUNEDU (27% deserción) y UNESCO (>50%). Enfoque en retorno de inversión familiar y opciones públicas. | Estructura de presentación (≤ 7 láminas) y video demo (≤ 1 min) |
| **3. Fundamentos de SDLC** | Git Flow simplificado en `main`, ramas cortas por feature, Kanban con WIP limitado y contratos de API. | Repositorio GitHub con tablero Kanban y commits trazables |
| **4. Desarrollo con IA y SDD (Spec-Driven)** | Especificación formal (`SPEC.md`), Structured Outputs (JSON Schema) para el agente y catálogo estricto de 40 carreras para evitar alucinaciones. | `docs/SPEC.md` + esquema TypeScript/Pydantic |
| **5. Seguridad, Testing y Entregables** | Suite de evaluación automática con los 10 perfiles ficticios. Cero datos reales de menores. Licencia MIT. | Script `tests/eval_benchmark` + `LICENSE` MIT |

---

## 4. Tablero de Avance Actualizado (Estado al Dom 29 Nov — ~70% Completado)

### ÉPICA 1: Core de Cumplimiento Obligatorio (`[P0-Must]` — Hito: Dom 29 23:59)
* [x] `[CORE-01]` **Diagnóstico Conversacional (`src/components/GuidedFlow.tsx`):** Flujo empático en 6 turnos (Triaje IVE/IVC, 2 SJT *Pick Best/Worst*, sonda SCCT, horizonte 2 años, notas `AD/A/B/C` y presupuesto/región).
* [x] `[CORE-02]` **Motor sobre CSV Oficial (`src/lib/scoring-engine.ts`):** Scoring determinista estricto sobre las 40 carreras de Manantial garantizando 3 caminos reversibles.
* [x] `[CORE-03]` **Tarjetas de Carrera con Datos Oficiales (`src/components/ResultsView.tsx`):** Requisitos, duración, costos (destacando pensión `S/ 0` pública) y salidas laborales.
* [x] `[CORE-04]` **Explicabilidad Simple y Trazable:** Texto personalizado + desglose auditable de por qué encaja cada opción.
* [ ] `[CORE-05]` **Despliegue Continuo en Producción:** Conectar repositorio en Vercel y publicar URL pública en `README.md` y GitHub Homepage.

### ÉPICA 2: Diferenciadores de Alto Impacto (`[P1-Should]` — Hito: Lun 30 23:59)
* [x] `[DIFF-01]` **Módulo "Alivio de Preocupación" y Derribo de Mitos:** Cruza la preocupación explícita (`costos`, `mudanza`, `presión familiar`, `arte`, `letras`, `carrera larga`, `indecisión`) con evidencia oficial de Perú.
* [x] `[DIFF-02]` **Línea de Tiempo Comparativa (3 vs. 5–7 años):** Visualización directa que contrasta inserción técnica al año 3 vs. universitaria (5–7 años).
* [x] `[DIFF-03]` **Ficha "Modo Familia" con Traductor de Objeciones:** Vista de 1 página con botón **Copiar para WhatsApp** e **Imprimir / PDF**, dinámica de 15 min, cláusula de revisión temprana y 5 preguntas de entrevista.
* [x] `[DIFF-04]` **Traductor de Intereses Reales → "Carreras Puente" y Ruta Modular:** Conexión de gustos atípicos (`videojuegos`, `música`, `astronomía`) con carreras del catálogo y rutas escalonadas (`C01`–`C40`).
* [x] `[DIFF-05]` **Radar de Futuro e IA (2026–2030) por Carrera (`data/processed/carreras-enriquecimiento.json`):** Tareas que absorbe la IA, habilidades humanas clave y micro-reto gratuito de 7 días con Prueba de Criterio vs. IA.
* [x] `[DIFF-06]` **Diseño "Anti-Ansiedad" Zalpha:** Flujo de 6 turnos con opciones rápidas (chips), escape cognitivo, Modo Calma y barra 1-clic de los 10 perfiles ficticios (`P01`–`P10`).

### ÉPICA 3: Rigor Técnico, Seguridad y Testing SDD (`[P1-Should]` — Hito: Mar 01 18:00)
* [x] `[TECH-01]` **Motor Determinista Auditable:** Similitud RIASEC + notas MINEDU + intereses puente + viabilidad + paridad técnica/universitaria + Opción C.
* [x] `[TECH-02]` **Benchmark Automatizado de los 10 Perfiles (`tests/eval_benchmark.test.ts`):** Suite Vitest (`npm test`) validando `P01`–`P10` y auditoría contrafactual (0% sesgo de género).
* [x] `[TECH-03]` **Guardrails Anti-Alucinación:** Validación Zod + allowlist `C01`–`C40` garantizando 0 costos o carreras fuera del CSV oficial.
* [x] `[TECH-04]` **Seguridad del Agente (OWASP LLM) y Privacidad Zero-PII (`src/lib/security.ts`):** PII Shield Pre-LLM, anti-*Prompt Injection*, *circuit-breaker* de crisis (Línea 113 / Línea 100), CSP y 0 `.env` expuestos.
* [x] `[TECH-05]` **Resiliencia SLA Multi-Proveedor (`src/lib/llm-orchestrator.ts`):** Caché + cascada `Gemini 3.5 Flash-Lite → Groq → OpenRouter → Determinista Local`.

### ÉPICA 4: Cierre, Pitch y Entregables Oficiales (`[P0-Must]` — Hito: Mar 01 → Mié 02 16:00)
* [ ] `[DELIV-01]` **Pruebas de Equipo y Pulido UX / Narrativa LLM en Producción (Vercel).**
* [ ] `[DELIV-02]` **Presentación PDF (≤ 7 láminas de contenido)** con cifras verificadas de Perú y arquitectura.
* [ ] `[DELIV-03]` **Video Demo (≤ 1:00 min)** narrado mostrando flujo + caso estrella (`P08` / Modo Familia) con enlace público.
* [ ] `[DELIV-04]` **Verificación Final y Envío en `hackcis.lat/equipos/mi-equipo`** antes del *code freeze* (**Mié 2 dic, 4:00 p. m.**).

### ÉPICA 5: Descartado Explícito para Proteger Plazos (`[P3-Wont]`)
* `[DISCARD-01]` **Entrenamiento de modelos de ML supervisado propios:** Descartado por tamaño del dataset (40 filas) y riesgo de overfitting.
* `[DISCARD-02]` **Web Scraping en vivo durante la demo:** Descartado por riesgo de caídas de red o bloqueos de sitios externos.
* `[DISCARD-03]` **Sistemas de login complejos o base de datos de usuarios:** Innecesario para el prototipo y riesgoso por privacidad de menores.

---

## 5. Hitos del Proyecto (112 Horas)

```mermaid
timeline
    title Cronograma de Hitos (Cierre: Mié 2 Dic 16:00)
    Sábado 28 : Kickoff del equipo : Acuerdos y Tablero : Documentación y Datos
    Domingo 29 : SPEC.md cerrado : Arquitectura e Interfaces : MVP Core conectado (P0)
    Lunes 30 : Diferenciadores P1 (Alivio + Familia) : Motor Híbrido : Pruebas de 10 perfiles
    Martes 01 : Feature Freeze (18:00) : Grabación Video (≤1 min) : Láminas PDF (≤7 pág)
    Miércoles 02 : Pruebas finales : Code Freeze (14:00) : Entrega oficial en plataforma (16:00)
```
