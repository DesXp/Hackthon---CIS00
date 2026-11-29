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

## 4. Banco Completo de Ideas Clasificadas (Sin Pérdida de Información)

### ÉPICA 1: Core de Cumplimiento Obligatorio (`[P0-Must]` — Hito: Dom 29 23:59)
* `[CORE-01]` **Diagnóstico Conversacional:** Diálogo empático para capturar intereses, fortalezas, notas (`AD/A/B/C`) y presupuesto.
* `[CORE-02]` **Motor sobre CSV Oficial:** Filtro y scoring estricto sobre las 40 carreras de Manantial (garantizando al menos 3 caminos).
* `[CORE-03]` **Tarjetas de Carrera con Datos Oficiales:** Requisitos, duración, costos (destacando pensión `S/ 0` para oferta pública) y salidas laborales.
* `[CORE-04]` **Explicabilidad Simple:** Texto personalizado que justifica por qué cada camino encaja con el estudiante.
* `[CORE-05]` **Despliegue Continuo:** Aplicación web en español desplegada y accesible públicamente desde el día 1.

### ÉPICA 2: Diferenciadores de Alto Impacto (`[P1-Should]` — Hito: Lun 30 23:59)
* `[DIFF-01]` **Módulo "Alivio de Preocupación" y Derribo de Mitos:** Cruza la preocupación explícita del estudiante (columna `preocupacion`: costos, mudanza, presión familiar, carreras largas) y responde con datos objetivos para dar tranquilidad.
* `[DIFF-02]` **Línea de Tiempo Comparativa (3 vs. 5 años):** Gráfico interactivo que contrasta la ruta técnica (inserción laboral al año 3, menor costo) vs. universitaria (5 años).
* `[DIFF-03]` **Ficha "Modo Familia" con Traductor de Objeciones:** Vista/descarga resumida en 1 página para padres, con retorno de inversión, opciones públicas S/ 0 y 3 preguntas guía para dialogar en casa.
* `[DIFF-04]` **Traductor de Intereses Reales → "Carreras Puente" y Ruta Modular:** Conexión de gustos atípicos (astronomía, gaming, contenido) con carreras del catálogo (Física, Sistemas, Datos) y opción escalera (técnica 3 años → convalidación).
* `[DIFF-05]` **Radar de Futuro e IA (2026–2030) por Carrera:** Qué tareas automatiza la IA en cada opción y qué habilidades humanas vuelven irremplazable al egresado (O*NET / WEF).
* `[DIFF-06]` **Diseño "Anti-Ansiedad" Zalpha:** Flujo de 5–6 turnos ágiles con opciones rápidas (chips) y micro-reto práctico de 7 días sin costo para probar la carrera antes de matricularse.

### ÉPICA 3: Rigor Técnico, Seguridad y Testing SDD (`[P1-Should]` — Hito: Mar 01 18:00)
* `[TECH-01]` **Motor Determinista Auditable:** Cálculo de afinidad transparente (similitud RIASEC + coincidencia de notas + factibilidad económica + paridad técnica/universitaria).
* `[TECH-02]` **Benchmark Automatizado de los 10 Perfiles:** Suite Vitest (`npm test`) que ejecuta los 10 perfiles oficiales (`manantial-perfiles.csv`) y verifica recomendaciones válidas, coherentes y sin sesgo de género.
* `[TECH-03]` **Guardrails Anti-Alucinación:** Validación Zod + allowlist `C01`–`C40` garantizando que ningún costo, duración o carrera provenga fuera del CSV oficial.
* `[TECH-04]` **Seguridad del Agente (OWASP LLM) y Privacidad Zero-PII:** PII Shield Pre-LLM, aislamiento anti-*Prompt Injection*, *circuit-breaker* de crisis (Línea 113/100) y headers de seguridad sin `.env` ni keys expuestas.
* `[TECH-05]` **Resiliencia SLA Multi-Proveedor:** Caché de perfiles demo + cascada automática `Gemini 3.5 Flash-Lite → Groq → OpenRouter (opcional) → Determinista Local` para 0% caídas en demo.

### ÉPICA 4: Descartado Explícito para Proteger Plazos (`[P3-Wont]`)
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
