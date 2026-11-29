# Notas de Brainstorming, Problemática y Enfoque

> **Estado:** Documento de trabajo consensuado del equipo.  
> **Fuentes complementarias:** [resumen-video-manantial.md](./resumen-video-manantial.md) · [reglas-y-rubrica.md](./reglas-y-rubrica.md)

---

## 1. Definición del Problema (Fundamentación y Evidencia)

### Señales del Problema
* **Frecuente y real:**
  * Según datos de SUNEDU citados en estudios peruanos, el **27% de los estudiantes universitarios deserta durante el primer año** ([Revista UPC](https://revistas.upc.edu.pe/index.php/docencia/article/view/1725/1779)).
  * En América Latina, datos de UNESCO reportan que **más del 50% de los jóvenes cambia de carrera o abandona en su primer año** ([Diario Gestión](https://gestion.pe/peru/orientacion-vocacional-desde-los-15-anos-lo-que-puede-costar-una-carrera-por-cambiar-o-abandonar-noticia/)).
* **Doloroso:** Costo económico severo para las familias, pérdida de 1 a 2 años formativos, frustración juvenil y desalineación con la demanda productiva del país.
* **Específico:** Estudiantes de 4.° y 5.° de secundaria (15 a 17 años) y sus familias, sin conocimientos técnicos, ante el momento de elegir qué estudiar.
* **Evidente:** La orientación vocacional suele llegar tarde (al final de secundaria). Los tests tradicionales entregan etiquetas genéricas y frías, sin justificar por qué encajan con la realidad del joven.

### Los 5 Porqués (Causa Raíz)
1. **Síntoma:** Cambian de carrera o abandonan en el primer año.
2. **¿Por qué?** La carrera no coincide con sus intereses, habilidades ni expectativas del día a día.
3. **¿Por qué?** Eligieron sin conocer en qué consiste ejercerla ni qué salidas laborales reales ofrece.
4. **¿Por qué?** Carecen de información confiable y cercana; lo disponible es técnico, disperso o publicidad comercial de universidades.
5. **¿Por qué? (Causa raíz):** No existe una herramienta que conecte sus intereses, fortalezas y situación económica con datos objetivos (requisitos, duración, costos, empleo) y **les explique en lenguaje simple por qué una opción encaja con ellos**.

### Persona del Proyecto
* **Nombre:** Lucía, 16 años (5.° de secundaria).
* **Situación:** Le atraen varias áreas pero no sabe cuáles se traducen en una carrera viable en el país. Al buscar en internet halla información confusa o publicitaria.
* **Entorno:** Su familia quiere apoyarla pero desconoce el mercado actual y no puede financiar un cambio de carrera ni años perdidos.
* **Necesidad:** Entender opciones concretas y transparentes, conociendo costos reales, duración y salidas laborales, para decidir con seguridad.

### Pregunta Guía (How Might We)
> *¿Cómo podríamos ayudar a Lucía y a su familia a descubrir al menos 3 caminos que encajen con sus intereses y fortalezas, y a entender en lenguaje simple por qué cada uno le conviene, para elegir con confianza y reducir el riesgo de deserción?*

---

## 2. Hallazgos sobre los Datos Oficiales (Manantial)

El sponsor proporcionó dos datasets clave en `data/raw/`:
* **`manantial-carreras.csv` (40 carreras y programas técnicos):**
  * 26 universitarias (24 de 5 años, Derecho de 6 años y Medicina Humana de 7 años) y 14 programas técnicos (3 años).
  * 33 de las 40 opciones incluyen oferta pública con pensión referencial `0`.
  * Columnas: `id`, `nombre`, `tipo`, `area`, `duracion_anios`, `pension_mensual_min_soles_ref`, `pension_mensual_max_soles_ref`, `requisitos`, `cursos_relacionados`, `intereses_afines`, `salidas_laborales`.
* **`manantial-perfiles.csv` (10 perfiles ficticios para evaluación):**
  * Jóvenes de 15 a 17 años (4.° y 5.° de secundaria) en Lima y diversas regiones.
  * Notas escolares MINEDU en escala cualitativa (`AD`, `A`, `B`, `C`).
  * Presupuestos mensuales desde S/ 300 hasta S/ 1,800.
  * Preocupaciones explícitas: costo universitario, carreras largas, prejuicio familiar contra el arte, costo de mudanza, notas en letras, presión familiar por medicina o indecisión total.

> **Criterio metodológico:** Con 40 registros no corresponde entrenar modelos supervisados clásicos (riesgo de overfitting). El enfoque adecuado es un **Motor de Decisión Determinista y Auditable** (cálculo multicriterio + similitud) asistido por un **Agente de IA** para el diálogo y la explicación personalizada.

---

## 3. Banco de Ideas y Diferenciadores (Brainstorming para 2026)

### Eje A: Superar los buscadores tradicionales (Ponte en Carrera)
* **Traductor de Intereses Reales → "Carreras Puente":** Si el estudiante tiene pasiones no convencionales o ausentes en el pregrado local (ej. astronomía, desarrollo de videojuegos, producción de contenido), el sistema no descarta su interés: descompone las competencias base (lógica, matemáticas, narrativa, diseño) y propone carreras puente oficiales del catálogo (ej. Física, Ciencia de Datos, Sistemas).
* **Ruta Modular / "Escalera" (Técnica → Universitaria):** Para perfiles con poco presupuesto o urgencia laboral (como P01, P05, P09), plantea la opción de un programa técnico de 3 años (con opción pública S/ 0) para generar ingresos rápidos y convalidar más adelante hacia la carrera universitaria afín.
* **Radiografía Económica Real:** Visibilidad clara de oferta pública (pensión S/ 0), carreras técnicas (3 años) vs. universitarias (5 años) y factibilidad según el presupuesto mensual declarado.
* **Evaluación de Habilidades Blandas y Duras:** Contrastar intereses con fortalezas prácticas (comunicación, lógica, debate, trabajo manual) basadas en marcos de referencia actuales (O*NET / WEF).
* **"Plan Mientras Tanto" (Reto de 7 Días / Acción Inmediata):** Micro-retos prácticos sin costo para probar la carrera esta misma semana (ej. debatir un tema actual para Derecho/Sociales, construir una mini web para Sistemas) antes de gastar un solo sol.

### Eje B: Innovación en IA y Experiencia de Usuario (Generación Zalpha 2026)
* **Radar de Futuro e IA (2026–2030) por Carrera:** Análisis honesto en cada camino sobre qué tareas ya automatiza la IA y qué habilidades humanas vuelven irremplazable al profesional (pensamiento crítico, empatía, criterio ético, arquitectura).
* **Diseño "Anti-Ansiedad" para la Generación Zalpha:** En lugar de tests fríos de 40 preguntas tipo examen, una interacción conversacional ágil de 5–6 turnos con chips clicables, lenguaje cercano y validación empática de la indecisión (atacando casos como P10).
* **Módulo de "Alivio de Preocupación" y Derribo de Mitos:** Cruza la preocupación específica del estudiante (miedo a carreras largas, que la universidad sea cara, prejuicios contra el arte o presión familiar) y responde con datos objetivos del CSV oficial para dar tranquilidad.
* **"Modo Familia" con Traductor de Objeciones:** Resumen visual de 1 página sin tecnicismos para sentarse con mamá y papá, comparando inversión estimada, tiempo al primer empleo y 3 preguntas clave para conversar en casa sin discutir.
* **Explicabilidad Transparente Anti-Alucinación:** Cero cajas negras; desglose de compatibilidad citando datos oficiales del CSV (duración, requisitos, costos y salidas).

### Eje C: Psicología Vocacional, Neuropsicología y Profiling Táctico (Basado en Evidencia)
* **Preferencia Revelada vs. Declarada (Micro-dilemas SJT):** En lugar de preguntar *"¿te gusta liderar?"* (sesgo de deseabilidad), lanzar 2–3 micro-escenarios situacionales de 20 segundos (*Situational Judgment Tests*) que revelan reacción real y perfil conductual (RIASEC + rasgos Big Five).
* **Neurociencia del *Flow* y Horizonte de Recompensa:** A los 15–17 años la corteza prefrontal sigue madurando para recompensas lejanas; mapear qué actividades generan *estado de flow* vs. *drenaje mental* y si prefiere **feedback rápido/tangible** (programas técnicos, salud clínica, diseño, dev) o **análisis de largo plazo** (derecho, investigación, datos).
* **Detección de "Vocación Prestada" y Dinámicas para Presión Familiar (SCCT):** Detectar incongruencias entre lo que el joven dice que *debería* estudiar y dónde brillan sus notas (`AD/A`) e intereses reales (ej. perfil `P08` presionado por medicina). En lugar de respuestas genéricas como *"ve a un psicólogo"*, la propia herramienta ofrece **acciones concretas de puente con los padres**:
  * *Dinámica Familiar de 15 minutos:* ficha compartida con 3 datos duros (costo público S/ 0, empleabilidad, retorno) + 3 preguntas estructuradas para conversar sin choque generacional.
  * *Guía de Exploración Conjunta:* sugerencia de actividades concretas para hacer juntos (asistir a ferias vocacionales/laborales, revisar mallas curriculares lado a lado o conversar 10 minutos con un egresado del área).
  * *Ensayo de Conversación ("Cómo decírselo a tus papás"):* guion breve y respetuoso que ayuda al joven a explicar sus opciones con argumentos reales, no solo gustos.
* **Grafo Ligero de Habilidades Transferibles:** Modelar en JSON las conexiones `Intereses ↔ Cursos MINEDU ↔ Habilidades ↔ 40 Carreras ↔ Salidas`, permitiendo visualizar puentes entre carreras técnicas y universitarias.
* **Respaldo Científico y Sociológico:** Ver prompts estructurados para investigación con fuentes oficiales en [guia-investigacion-deep-research.md](./guia-investigacion-deep-research.md).

### Eje D: Experiencia Web Robusta, Privacidad y Escalabilidad (Alineado a Bases)
* **Web Robusta + Chatbot Híbrido:** Interfaz guiada que combina chat ágil con un panel estructurado interactivo de los 3 caminos (evitando chats interminables imposibles de revisar).
* **Exportación e Historial sin Vulnerar Privacidad de Menores:** En el prototipo de hackathon, **no exigir cuentas ni guardar datos personales de menores en BD** (regla estricta de bases). En su lugar: historial guardado localmente (`localStorage`) + **Exportar Reporte/Ficha en PDF** para llevar a casa.
* **Mobile-First y Resiliencia Offline:** Diseño pensado para celular (realidad escolar en Perú); el catálogo de 40 carreras (~10 KB) permite explorar y comparar resultados incluso con conectividad débil.
* **Visión de Escalabilidad (Fase 2 para Pitch con Manantial):** Arquitectura escalable en nube (cuentas escolares con consentimiento parental, BD relacional + grafo de habilidades, seguimiento longitudinal y red de mentoría con egresados).

---

## 4. Consultas Enviadas a Organización / Manantial (Pendientes de Respuesta)
* [ ] **Consulta 1 (Catálogo cerrado):** ¿Los 3 caminos deben ser estrictamente de las 40 filas del CSV o pueden incluir alternativas complementarias fuera del CSV?
* [ ] **Consulta 2 (Enriquecimiento offline):** ¿Se permite enriquecer las 40 carreras offline con contexto público (O*NET, WEF, impacto IA) manteniendo intactos los datos oficiales y etiquetando la fuente?
* [ ] **Consulta 3 (Variables en diálogo):** ¿Puede el agente indagar 2–3 variables extra en la conversación manteniendo compatibilidad directa al cargar cualquiera de los 10 perfiles ficticios?
* [ ] **Consulta 4 (Perfiles ficticios):** ¿La evaluación usa únicamente los 10 perfiles oficiales intactos o se pueden sumar perfiles sintéticos adicionales para casos borde?

---

## 5. Cronograma de 112 Horas (HACK[CIS] UNI 2026)

* **Sábado 28 nov (00:00) → Domingo 29 nov (12:00 m.):** Kickoff, especificación técnica (`SPEC.md`), arquitectura y contrato de datos.
* **Domingo 29 nov → Lunes 30 nov:** Implementación del motor de compatibilidad sobre el CSV + agente conversacional con salidas estructuradas (MVP funcional conectado).
* **Lunes 30 nov → Martes 1 dic:** Integración del frontend, módulo de explicabilidad, prueba automática de los 10 perfiles y refinamiento de UX.
* **Martes 1 dic → Miércoles 2 dic (12:00 m.):** Despliegue en producción, grabación de video demo (≤ 1 min), elaboración de presentación (≤ 7 láminas) y revisión de repositorio MIT.
* **Miércoles 2 dic (16:00):** Cierre definitivo de entrega y freeze de commits.
