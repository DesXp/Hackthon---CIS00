# Notas de Brainstorming y Enfoque (Borrador)

> **Estado:** Ideas en evaluación para retomar contexto en el nuevo proyecto. **No son decisiones fijas.**  
> **Contexto complementario:** [resumen-video-manantial.md](./resumen-video-manantial.md) · [reglas-y-rubrica.md](./reglas-y-rubrica.md)

---

## 1. Estrategia de Datos y Web Scraping
* **Estudiantes:** 100% ficticios (regla estricta: cero datos reales de menores). Usar los **10 perfiles ficticios** de Manantial (+ opcionalmente 5–10 perfiles sintéticos de casos borde para pruebas).
* **Carreras:** El **CSV de 40 carreras/programas técnicos** de Manantial es la **fuente de verdad principal** (grounding).
* **Web scraping:**
  * **Descartado en tiempo real** (riesgo de fallos/bloqueos en demo y sobrecarga en 100h).
  * **Opcional (offline, 1 sola vez):** enriquecimiento controlado con fuentes públicas de Perú (ej. *Ponte en Carrera* / MTPE, SUNEDU) solo si falta contexto referencial, siempre etiquetando qué es dato oficial del CSV y qué es contexto externo.

---

## 2. Problemas Reales a Investigar y Atacar
Más allá de un chat vocacional genérico, atacar las causas reales de deserción en 1.er año (15–17 años en Perú):
1. **Sesgo de lo conocido:** los jóvenes solo consideran 5–6 carreras clásicas e ignoran programas técnicos cortos de alta empleabilidad y menor costo.
2. **Ilusión vs. día a día:** confunden consumir algo con ejercerlo profesionalmente.
3. **Usuario invisible (la familia):** a los 16 años los padres co-deciden (les preocupa costo, duración, empleabilidad y retorno).
4. **Falta de explicabilidad:** los test tradicionales y chatbots genéricos no justifican *por qué* una opción encaja con la realidad del joven.

---

## 3. Ideas Diferenciadoras "Fuera de la Caja" (2026)
*(Elegir máximo 2–3 para ejecutar bien dentro de las 100h y atacar el 50% de Impacto + 20% de Creatividad en la Gran Final).*

* **Micro-Simulador "Un día en tu vida":** antes de cerrar los 3 caminos, lanzar 2 micro-dilemas prácticos de 30s del día a día de las carreras candidatas para medir reacción real, no solo gustos declarados.
* **Consejo Multi-Agente (no un chat complaciente):** 3 roles colaborando tras bambalinas (*Orientador Empático*, *Analista de Realidad/CSV* y *Retador Constructivo / Abogado del Diablo* que muestra *trade-offs* honestos).
* **Explorador "What-If" en vivo:** 3 sliders interactivos (*Presupuesto*, *Tiempo máximo para trabajar*, *Práctico vs. Teórico*) que recalculan al instante los 3 caminos y su explicación sobre el CSV.
* **Modo Dual ("Para ti" ↔ "Para conversar con tus papás"):** traduce los 3 caminos a un resumen claro de 1 página para la familia (costos, duración, salidas laborales) + 3 preguntas guía para conversar en casa.
* **Trazabilidad Anti-Alucinación:** cada recomendación cita evidencia exacta (*"Dijiste X"* + *"Dato del CSV Y"* → *"Por qué encaja"*).

---

## 4. Enfoque Matemático y Sustento Científico
Con 40 carreras y 10 perfiles **no conviene entrenar ML supervisado** (alto riesgo de *overfitting*). En su lugar, usar un **motor híbrido: cálculo determinista + Agente IA**:

### Matemática / Estadística (Determinista y Auditable)
* **Vectorización + Similitud Coseno:** representar estudiante $\vec{u}$ y cada carrera $\vec{c}$ en 6 dimensiones vocacionales para medir afinidad pura.
* **Decisión Multicriterio (TOPSIS o Suma Ponderada):** cruzar afinidad con restricciones duras del CSV (costo, duración, requisitos, salidas) con pesos dinámicos.
* **Diversificación (MMR — *Maximal Marginal Relevance*):** garantizar que los 3 caminos sean relevantes **y diversos** entre sí (ej. universitaria, técnica corta, alternativa puente).
* **Ganancia de Información / Entropía (opcional):** priorizar la siguiente pregunta del agente donde haya mayor incertidumbre (entrevista corta de 5–7 turnos).

### Sustento Psicológico, Sociológico y de Tendencias
* **Psicología:** **Modelo RIASEC de John Holland** (referencia pública **O\*NET** para etiquetar las 40 carreras en 6 dimensiones) + **SCCT** (*Social Cognitive Career Theory*: suma autoeficacia y barreras económicas/familiares).
* **Sociología (Perú):** sesgo cultural universitario vs. carreras técnicas (INEI / MTPE *Ponte en Carrera*) y causas de deserción temprana (MINEDU / SUNEDU).
* **Tendencias 2026:** habilidades complementarias/resistentes a la IA (*WEF Future of Jobs*).

---

## 5. Stack Tecnológico Referencial (Gratis / Crédito Educativo)
* **Web / Fullstack:** Next.js (App Router) + TypeScript + Tailwind CSS *(o React + Vite + FastAPI si el backend del motor/agente va en Python)*.
* **Agente IA:** Gemini API (tier gratuito) o Claude (si hay créditos; Manantial es partner de Anthropic) usando **Structured Outputs (JSON Schema)** + **Tool Calling**.
* **Orquestación:** LangGraph / PydanticAI (Python) o Vercel AI SDK (TypeScript).
* **Datos:** CSV normalizado a JSON/SQLite o Supabase (tier gratuito) con enriquecimiento RIASEC offline.
* **Deploy:** Vercel (frontend/fullstack) + Render / Cloud Run (si hay backend separado).
* **Calidad / Testing:** script de evaluación automática que corra los **10 perfiles ficticios** validando ≥3 caminos del CSV, idioma español y 0 alucinaciones en costos/duración.

---

## 6. Plan Referencial de las 100 Horas (Enfoque SDD)
* **H 0–12:** Revisar CSV y 10 perfiles → redactar `SPEC.md` corto (flujo, JSON del agente, guardrails, casos de prueba) → cerrar stack.
* **H 12–48:** MVP Core (chat + motor determinista sobre CSV + 3 caminos con explicación en pantalla).
* **H 48–78:** Implementar 2–3 diferenciadores + testing con los 10 perfiles + pulido UX/seguridad.
* **H 78–96:** Deploy estable, video demo ≤1 min (opción voz con cupón `HACKCISUNI26` de Sol AI), PDF ≤7 láminas, README + licencia MIT.
* **H 96–100:** Buffer y freeze de commits antes del **mié 2 dic 04:00 a. m.**

---

## 7. Pendientes para Retomar en el Nuevo Proyecto
- [ ] Obtener e inspeccionar el **CSV de 40 carreras** y los **10 perfiles ficticios**.
- [ ] Elegir 2–3 diferenciadores de la sección 3.
- [ ] Definir el stack del equipo (TS puro vs. TS + Python).
- [ ] Redactar el `SPEC.md` definitivo antes de codificar.
