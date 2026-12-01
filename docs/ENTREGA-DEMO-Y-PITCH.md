# Guía de Entrega Final — Video Demo (≤ 1 min) y Pitch PDF (≤ 7 láminas)

> **Track:** IA & Educación · Manantial Tecnológico (HACK[CIS] UNI 2026)  
> **Cierre de commits y entregas:** Miércoles 2 de diciembre de 2026, **4:00 p. m.** (hora Lima)  
> **Portal de envío:** `hackcis.lat/equipos/mi-equipo` (todos los enlaces públicos, sin pedir permisos)

---

## 1. Guion del Video Demo (Máximo 60 segundos)

Grabación recomendada en `1280×720` o `1920×1080`, ritmo ágil, narrado en español cercano (puedes usar voz propia o el cupón `HACKCISUNI26` de Sol AI).

| Tiempo | Qué se ve en pantalla | Qué dice la narración (≈ 145 palabras totales) |
| :--- | :--- | :--- |
| **0:00 – 0:08** | Portada de **Rumbo Perú** (`/`), mostrando el botón *"Empezar gratis (4–5 min)"* y el selector *Estudiante / Familia*. | *"A los 16 años elegir carrera abruma: los tests clásicos dan resultados genéricos y nunca explican por qué una opción encaja contigo."* |
| **0:08 – 0:22** | Flujo guiado de 6 pasos: marcar 1 rol en Paso 2 (SJT), luego **Paso 4 (8 fortalezas aplicadas SCCT)** y **Paso 5 (8 intereses SETPOINT)** mientras el chat lateral **Rumbo** actualiza sus preguntas sugeridas en vivo. | *"Creamos Rumbo, un orientador con IA en español, gratuito y sin registro. En 4 a 5 minutos conversa contigo, usa escenarios sin sesgo y descubre tus fortalezas e intereses reales."* |
| **0:22 – 0:38** | Vista de **Resultados**: foco en el banner de 3 columnas (**Tus intereses + Tus fortalezas + Tu realidad**) y las **3 rutas reversibles** (Plan A universitario, Plan B técnico de 3 años, Plan C exploratorio) destacando el bloque *"¿Por qué encaja contigo?"* + costos y salidas oficiales. | *"Cruza tus respuestas con las 40 carreras del catálogo oficial y te muestra 3 caminos reversibles —técnico y universitario— explicando en lenguaje simple por qué encajan contigo, con duración, requisitos, costos y salidas."* |
| **0:38 – 0:50** | Desplazar a **Modo Familia** (simulador de presupuesto/mudanza + botón WhatsApp/PDF) y cambio rápido a `/demo` mostrando los **10 perfiles ficticios (`P01–P10`)**. | *"Incluye Modo Familia para conversar en casa con cifras claras en soles, y una ruta `/demo` probada con los 10 perfiles ficticios sin datos reales de menores."* |
| **0:50 – 1:00** | Cierre sobre la portada con el enlace del prototipo y badge MIT. | *"Rumbo orienta, nunca decide por el estudiante. Open source bajo licencia MIT, listo para ayudar a miles de jóvenes en Perú."* |

---

## 2. Estructura del PDF de Presentación (7 láminas de contenido + carátula y cierre)

Diseñada exactamente para la rúbrica oficial (**Preselección:** Prototipo 25, Problema 20, Agentes IA 20, Viabilidad 20, Presentación 15 · **Gran Final:** Impacto 50%, Viabilidad 20%, Creatividad 20%, Agentes IA 5%, Pitch 5%).

- **Carátula:** **Rumbo · Orientador Vocacional con IA** — Track IA & Educación (Manantial Tecnológico) · HACK[CIS] UNI 2026 · Integrantes + Agente IA (*5.º miembro*) + URL en vivo.
- **Lámina 1 · El Problema en Perú (Impacto):**
  - 91% de escolares peruanos aspira a educación superior, pero la deserción e inadecuación ocupacional golpean en el 1.er año (OCDE 2026 / MINEDU SIRIES).
  - 65% de la demanda laboral busca perfiles técnicos frente a solo 31–35% de matrícula (PRONABEC / MTPE).
  - 55.1% abandona por barreras económicas (BID 2025) y los tests clásicos no explican *por qué* una carrera encaja ni involucran a la familia.
- **Lámina 2 · Nuestra Solución (Reto Manantial):**
  - Experiencia web *mobile-first* en español, 100% gratuita, sin registro y sin datos reales de menores.
  - En 4–5 minutos descubre **intereses y fortalezas**, cruza las **40 carreras oficiales** y entrega **3 rutas reversibles** (Plan A, Plan B técnico de 3 años, Plan C exploratoria).
  - Explica cada opción en **lenguaje simple** (*"¿Por qué encaja contigo?"*) + banner resumen (**Tus intereses + Tus fortalezas + Tu realidad**).
- **Lámina 3 · Núcleo Científico Anti-Sesgo (Creatividad · 20%):**
  - Reemplaza tests Likert largos (alto sesgo de aquiescencia) por evidencia 2024–2026:
    - **SETPOINT** (8 dimensiones modernas de intereses, *Su et al., 2019; validaciones 2023–2025*) mapeadas a las 8 áreas del CSV.
    - **SJT Elección Forzada / 18REST-2** (*Martins et al., 2025*, N = 63,128 LatAm; *Lee et al., 2025*).
    - **Fortalezas Aplicadas SCCT / O*NET** (*Lent & Brown; Faz-Tapia et al., 2026* PRISMA): no penaliza lo que el joven nunca probó.
- **Lámina 4 · Arquitectura Neuro-Simbólica + Agente IA (Uso de IA + Viabilidad):**
  - Diagrama limpio: **Motor Determinista** calcula afinidad y garantiza **0% alucinaciones** sobre `manantial-carreras.csv` (duración, costos, requisitos, salidas).
  - **Agente IA (Gemini Flash Lite → OpenRouter Free → Fallback determinista)** conversa en vivo con **memoria local anónima sincronizada** (`StudentMemory` entre chat, Catálogo, `#evidencia` y flujo guiado, con chips editables y **cero datos asumidos**), personaliza explicaciones y arma guiones familiares, protegido por **PII Shield Pre-LLM** y validador Zod anti-prescripción.
- **Lámina 5 · Impacto Real: Paridad Técnica y Modo Familia (Impacto · 50%):**
  - Rompe el estigma técnico mostrando siempre rutas de **3 años** y puentes modulares (`3a → convalidación`) en igualdad visual.
  - **Modo Familia (1 clic WhatsApp / PDF):** simulador de presupuesto mensual + costo de mudanza (`~S/ 1,260/mes`), preguntas para conversar en casa y **micro-reto gratuito de 7 días** para probar antes de matricularse.
- **Lámina 6 · Prototipo Funcionando y Evidencia de QA (Prototipo · 25 pts):**
  - Captura real de Paso 4/5 + Resultados + `/demo` con los **10 perfiles ficticios oficiales (`P01–P10`)**.
  - Calidad verificada: `npm run ui:guard` (82 archivos UI auditados, 0 errores TypeScript, 27 tests Vitest automatizados, 0 desborde horizontal en `360px / 768px / 1280px`).
- **Lámina 7 · Viabilidad, Costos y Escalamiento con Manantial (Viabilidad · 20%):**
  - **Hoy (Hackathon):** S/ 0 infraestructura (Vercel Hobby + cuotas gratuitas + fallback local), código abierto bajo **licencia MIT**.
  - **Fase 2 (Piloto con colegios / Manantial):** plantilla **AWS CloudFormation** lista en `infra/aws/` (DynamoDB Always-Free, IAM, AWS Budgets) + validación con psicólogos educativos.
- **Cierre:** QR a la app en vivo, enlace al repositorio GitHub MIT y mensaje final: *"Orientamos con claridad para que el joven y su familia decidan con libertad."*

---

## 3. Checklist Final de Entrega (Antes del Mié 2 dic, 4:00 p. m.)

- [x] Código actualizado, limpio y con licencia `MIT` en raíz (`LICENSE`).
- [x] `data/raw/manantial-carreras.csv` (40 carreras) y `data/raw/manantial-perfiles.csv` (10 perfiles) intactos.
- [x] `npm run ui:guard` y `npm run build` en verde sin errores.
- [x] Cambios subidos a GitHub (`main`) y desplegados en Vercel.
- [ ] Grabar video demo ≤ 1:00 min y verificar acceso público.
- [ ] Exportar PDF ≤ 7 láminas de contenido (máx. 9 con carátula y cierre) y verificar acceso público.
- [ ] Registrar enlaces en `hackcis.lat/equipos/mi-equipo`.
