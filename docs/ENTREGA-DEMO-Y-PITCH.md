# Guía de Entrega Final — Video Demo (≤ 1 min) y Pitch PDF (≤ 7 láminas)

> **Track:** IA & Educación · Manantial Tecnológico (HACK[CIS] UNI 2026)  
> **App desplegada (producción):** [https://rumbo-vocacional.vercel.app](https://rumbo-vocacional.vercel.app) · **Modo Jurado (`/demo`):** [https://rumbo-vocacional.vercel.app/demo](https://rumbo-vocacional.vercel.app/demo)  
> **Cierre de commits y entregas:** Miércoles 2 de diciembre de 2026, **4:00 p. m.** (hora Lima)  
> **Portal de envío:** `hackcis.lat/equipos/mi-equipo` (todos los enlaces públicos, sin pedir permisos)

---

## 1. Guion del Video Demo (Máximo 60 segundos)

Grabación recomendada en `1280×720` o `1920×1080`, ritmo ágil, narrado en español cercano (puedes usar voz propia o el cupón `HACKCISUNI26` de Sol AI).

| Tiempo | Qué se ve en pantalla | Qué dice la narración (≈ 145 palabras totales) |
| :--- | :--- | :--- |
| **0:00 – 0:08** | Portada de **Rumbo Perú** (`/`), mostrando el botón *"Empezar gratis (4–5 min)"* y el selector *Estudiante / Familia*. | *"A los 16 años elegir carrera abruma: los tests clásicos dan resultados genéricos y nunca explican por qué una opción encaja contigo."* |
| **0:08 – 0:22** | Flujo guiado de 6 pasos: marcar 1 rol en Paso 2 (SJT), luego **Paso 4 (8 fortalezas aplicadas SCCT)** y **Paso 5 (8 intereses SETPOINT)** mientras el chat lateral **Rumbo** actualiza sus preguntas sugeridas en vivo. | *"Creamos Rumbo, un orientador con IA en español, gratuito y sin registro. En 4 a 5 minutos conversa contigo, usa escenarios sin sesgo y descubre tus fortalezas e intereses reales."* |
| **0:22 – 0:38** | Vista de **Resultados**: mostrar las **3 rutas reversibles** (Plan A universitario, Plan B técnico de 3 años, Plan C exploratorio) destacando *"¿Por qué encaja contigo?"*, mover el **Simulador en vivo "¿Y si cambia tu realidad?"** (`S/ 0 Pública` / `Trabajar en 3 años`) viendo reordenarse las rutas, y abrir **"Probar caso real (60 s)"**. | *"Cruza tus respuestas con las 40 carreras oficiales y te muestra 3 caminos reversibles en lenguaje simple. Además puedes simular en vivo qué pasa si cambia tu presupuesto o probar un caso real de 60 segundos antes de decidir."* |
| **0:38 – 0:50** | Desplazar a **Modo Familia** (simulador de mudanza + WhatsApp/PDF A4) y cambio rápido a `/demo` cargando un perfil oficial (`P01–P10`) + clic en **"Conversar con Rumbo como este perfil"**. | *"Incluye Modo Familia con cifras claras en soles y una ruta `/demo` probada con los 10 perfiles ficticios donde el agente IA conversa en vivo sin usar datos reales de menores."* |
| **0:50 – 1:00** | Cierre sobre la portada con el enlace del prototipo y badge MIT. | *"Rumbo orienta, nunca decide por el estudiante. Open source bajo licencia MIT, listo para ayudar a miles de jóvenes en Perú."* |

---

## 2. Estructura del PDF de Presentación (Exactamente 7 láminas totales · Criterio literal `/bases`)

> **Importante (`hackcis.lat/bases`):** Las bases indican literalmente *"láminas en PDF, máximo 7"*. Esta estructura empaqueta carátula + todo el sustento + cierre en **7 láminas exactas** para cero riesgo de penalización.

Diseñada directamente sobre ambas rúbricas (**Preselección 100 pts:** Prototipo 25, Problema 20, Agentes IA 20, Viabilidad 20, Presentación 15 · **Gran Final 100%:** Impacto 50%, Viabilidad 20%, Creatividad 20%, Agentes IA 5%, Pitch 5%):

- **Lámina 1 · Portada + El Problema en Perú (Problema 20 pts / Impacto 50%):**
  - Título **Rumbo · Orientador Vocacional con IA** (Track IA & Educación · Manantial · HACK[CIS] UNI 2026) + integrantes + Agente IA (*5.º miembro*) + URL/QR.
  - Problema concreto: 91% de escolares aspira a educación superior pero abandona por poca información y barreras económicas (55.1%, BID 2025); 65% de demanda laboral busca perfiles técnicos vs. solo ~33% de matrícula; los tests tradicionales dan resultados genéricos sin explicar *por qué*.
- **Lámina 2 · La Solución al Reto de Manantial (Impacto 50%):**
  - Web *mobile-first* en español, gratuita, sin registro y sin datos reales de menores.
  - Conversa (chat con voz o flujo guiado de 4–5 min con SJT + SCCT + SETPOINT), cruza las **40 carreras oficiales** y entrega **3 rutas reversibles** (siempre con paridad técnica 3 años vs. universitaria) con requisitos, duración, costo referencial, salidas laborales y *"¿Por qué encaja contigo?"* en lenguaje simple.
- **Lámina 3 · Diferencial Activo: Simulador "¿Y si...?", Prueba 60 s y Modo Familia (Creatividad 20% + Impacto 50%):**
  - **Simulador en vivo "¿Y si cambia tu realidad?"** (reordena en tiempo real por presupuesto `S/ 0`–`S/ 1,200` o meta de 3 años).
  - **Mapa de Exploración + Prueba de caso real (60 s):** el joven vive una decisión de criterio humano vs. IA antes de matricularse + **Ruta Modular 3 → 5 años (Ley 30512)**.
  - **Modo Familia:** simulador con costo de mudanza (`~S/ 1,260/mes`) y exportación en 1 clic a WhatsApp / PDF A4 / HTML offline.
- **Lámina 4 · Uso de Agentes de IA y el 5.º Miembro (Agentes IA 20 pts):**
  - Responde literalmente las 3 preguntas de `/bases`:
    1. **Qué hace:** conversa, mantiene memoria local editable (`StudentMemory`), personaliza explicaciones y guiones familiares sobre JSON cerrado.
    2. **Con qué se construyó:** Next.js 15 + Zod + cascada gratuita **Gemini Flash Lite → OpenRouter Free → Fallback determinista**, protegido por PII Shield Pre-LLM y Circuit-Breaker de crisis (Línea 113 / 100).
    3. **Por qué se necesita:** el motor determinista garantiza **0% alucinaciones** sobre `C01–C40`, mientras el agente IA traduce lenguaje adolescente libre y responde repreguntas en vivo.
  - **5.º miembro (SDD):** construido bajo *Spec-Driven Development* (`SPEC.md`, `DESIGN.md`, `ui:guard`).
- **Lámina 5 · Prototipo Funcionando y Evidencia QA (Prototipo 25 pts · 1.er desempate):**
  - Capturas reales de: (a) Flujo guiado / Chat con voz, (b) Resultados con Simulador `"¿Y si...?"` + 3 rutas + Prueba 60 s, (c) `/demo` con los **10 perfiles ficticios (`P01–P10`)** y puente directo al Chat IA.
  - Evidencia técnica verificada: `npm run ui:guard` (0 errores TypeScript, 45/45 tests Vitest sobre `P01–P10`, `/api/chat`, CORS/rate-limit, anti-sesgo de género, anti-prompt-injection y 0 desborde en `360px / 768px / 1280px`).
- **Lámina 6 · Viabilidad Técnica, Costos y Plan de Migración para Sostenibilidad (Viabilidad 20 pts · 2.º desempate):**
  - **Hoy (Hackathon · Desplegado):** S/ 0 infraestructura objetivo (Vercel Hobby + cuotas gratuitas de IA + respaldo determinista local), código abierto bajo **licencia MIT**.
  - **Plan de migración futura para sostenibilidad (Fase 2 · aún no desplegado):** propuesta documentada en `docs/AWS-ARQUITECTURA-Y-COSTOS.md` e `infra/aws/` (CloudFormation + DynamoDB + IAM + AWS Budgets) para escalar en piloto real con colegios y Manantial (gobernanza cloud/FinOps) junto con validación de psicólogos educativos y fuentes oficiales (TUNI.PE, MINEDU, MTPE, PRONABEC).
- **Lámina 7 · Cierre, Acceso Público y Llamado a la Acción (Presentación 15 pts / Pitch 5%):**
  - QR + enlaces públicos verificados: App desplegada ([`rumbo-vocacional.vercel.app`](https://rumbo-vocacional.vercel.app)), [`/demo`](https://rumbo-vocacional.vercel.app/demo) (`P01–P10`), Repositorio GitHub (Licencia MIT) y Video demo.
  - Mensaje final: *"Rumbo orienta con datos reales y lenguaje simple para que cada joven y su familia decidan con libertad."*

---

## 3. Checklist Final de Entrega (Antes del Mié 2 dic, 4:00 p. m.)

- [x] Código actualizado, limpio y con licencia `MIT` en raíz (`LICENSE`).
- [x] `data/raw/manantial-carreras.csv` (40 carreras) y `data/raw/manantial-perfiles.csv` (10 perfiles) intactos.
- [x] `npm run ui:guard` y `npm run build` en verde sin errores.
- [x] Cambios subidos a GitHub (`main`) y desplegados en Vercel ([`https://rumbo-vocacional.vercel.app`](https://rumbo-vocacional.vercel.app)).
- [ ] Grabar video demo ≤ 1:00 min y verificar acceso público.
- [ ] Exportar PDF con **máximo 7 láminas totales** (criterio literal de `/bases`) y verificar acceso público.
- [ ] Registrar enlaces en `hackcis.lat/equipos/mi-equipo`.
