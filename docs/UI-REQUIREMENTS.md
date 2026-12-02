# Requerimientos de UI — Rumbo Vocacional IA (`UI-REQUIREMENTS.md`)

> **Metodología:** SDD / TSDD (*Spec-Driven & Test-Driven Development*)  
> **Estado:** v2.0 — Fase 2 implementada y verificada · Base viva editable en GitHub  
> **Documentos hermanos:** [`DESIGN.md`](../DESIGN.md) · [`UI-CORE.md`](./UI-CORE.md) · [`SPEC.md`](./SPEC.md)

---

## 1. Propósito y Audiencia

**Rumbo Vocacional IA** orienta a estudiantes peruanos de **4.º y 5.º de secundaria (15–17 años)** y a sus **madres, padres o tutores** para explorar **3 rutas reversibles** (universitaria, técnica de 3 años y exploratoria) basadas en datos oficiales de 40 carreras en Perú.

* **Usuario primario:** Adolescente peruano navegando principalmente desde **celular (`360px`–`390px`)**, con posible ansiedad vocacional o dudas económicas.
* **Usuario secundario:** Padre, madre o tutor que busca claridad financiera en soles (`S/`), respaldo oficial (**MINEDU / SUNEDU**) y una guía respetuosa para conversar en casa.
* **Principio innegociable:** La app **nunca decide** por el estudiante, **nunca exige registro** y **nunca recolecta datos personales (PII)**.

---

## 2. Requerimientos Funcionales (RF) con Criterios de Aceptación (Given / When / Then)

### RF-01 · Landing de Alto Contraste con Selector Dual y Sin Ruido de Evaluación
* **Descripción:** La portada debe comunicar la propuesta en menos de 5 segundos alternando secciones oscuras y claras, sin mostrar perfiles de prueba `P01–P10`.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** un visitante abre `/` en `360px` o `1280px`
  * **When** carga la página inicial
  * **Then** visualiza un único `<h1>` (`40–60px`), un subtítulo de 1 frase, el selector `Soy estudiante` / `Padre, madre o tutor`, un CTA primario naranja (`Empezar gratis (4–5 min)`) y un CTA secundario (`Explorar carreras`).
  * **And** no aparece ningún bloque de perfiles demo `P01–P10` en `/` (dichos perfiles viven exclusivamente en `/demo`).
  * **And** se muestran las 3 métricas destacadas (`40`, `33 de 40`, `4–5 min`), el diagrama de 3 pasos `"Cómo funciona"` y el bloque de confianza para familias.

### RF-02 · Flujo de Exploración en 6 Pasos Enfocados (Intereses SETPOINT + Fortalezas SCCT)
* **Descripción:** El diagnóstico debe sentirse ligero y libre de distracciones (4–5 min), descubriendo explícitamente fortalezas aplicadas (Paso 4) e intereses modernos SETPOINT (Paso 5) además de 2 escenarios SJT de elección forzada y realidad familiar/económica.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el estudiante inicia la exploración guiada
  * **When** avanza por los pasos 1 a 6
  * **Then** ve una barra de progreso animada, opciones táctiles (`>= 44px`), soporte de atajos de teclado `[1]`–`[3]` en pasos de selección única, selección visible de hasta 3 fortalezas aplicadas (Paso 4) y hasta 3 intereses SETPOINT (Paso 5), más confirmación en vivo al completar las 2 escenas de actividad.
  * **And** si escribe texto libre en el paso 5 con un posible dato personal (correo, `@usuario`, DNI o nombre), recibe un aviso preventivo amable antes del envío.

### RF-03 · Pantalla de Carga Amigable (Cero Jerga)
* **Descripción:** Mientras se procesan las 3 rutas, la interfaz debe tranquilizar al usuario con lenguaje cotidiano.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario envía el paso 6 o selecciona un caso en `/demo`
  * **When** espera la respuesta de `/api/orientar`
  * **Then** visualiza una animación amigable con progreso fluido y 3 frases humanas (*"Analizando tus intereses…"*, *"Comparando 40 carreras en Perú…"*, *"Armando tus 3 rutas…"*).
  * **And** no aparece ningún término técnico (`motor determinista`, `Living Breadcrumb`, `Zero-PII`, `circuit-breaker`).

### RF-04 · Jerarquía de Resultados: Las 3 Rutas Primero
* **Descripción:** Al llegar a resultados, las 3 rutas (`Plan A`, `Plan B`, `Plan C`) deben ser el primer bloque protagonista arriba del pliegue.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el servidor devuelve 3 rutas válidas
  * **When** se renderiza la vista de Resultados
  * **Then** se muestran 3 tarjetas grandes con color fijo por plan (`Plan A #0B1B3A`, `Plan B #16A34A`, `Plan C #F25C1F`), ícono grande de área, nombre de carrera en `24px`, exactamente 3 chips (**duración**, **costo mensual sin ambigüedad**, **sueldo ref. Perú**) y botón naranja `"Ver ruta"`.
  * **And** pulsar `"Ver ruta"` abre un diálogo enfocado (hoja inferior en móvil, modal centrado en escritorio) con explicación, un martes típico, salidas laborales, impacto de la IA y micro-reto gratis de 7 días.
  * **And** el dato de costo distingue claramente `"Opción pública gratuita · Priv. hasta S/ X"` frente a `"Sin opción pública · S/ X – S/ Y"` (prohibido repetir texto idéntico ambiguo en las 3 rutas).

### RF-05 · Tabla Comparativa Clara y Contenido Secundario Ordenado
* **Descripción:** Reemplazar gráficos de barras confusos por comparación directa y mover herramientas secundarias debajo.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario está en la vista de Resultados
  * **When** baja después de las 3 tarjetas principales
  * **Then** visualiza una tabla comparativa en escritorio (o tarjetas apiladas en móvil `< 768px`) comparando **Duración**, **Costo mensual**, **Sueldo ref. inicial** y **Salidas laborales**.
  * **And** debajo aparece un stepper compacto de 4 pasos (`Tu plan esta semana`) y pestañas limpias para **Modo Familia y costos** (con simulador interactivo de presupuesto y mudanza `~S/ 1,260/mes` + descarga WhatsApp / PNG / PDF) y **Si tienes dudas al elegir**.
  * **And** si se detecta expectativa familiar distinta, se muestra un aviso amable y no invasivo (*"¿Quieres conversarlo en casa? Mira el Modo Familia."*) en vez de alertas alarmistas.

### RF-06 · Catálogo de 40 Carreras Limpio (Sin Códigos Internos)
* **Descripción:** Permitir explorar las 40 carreras directamente con búsqueda semántica, filtros tipo chip y detalle colapsable.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario entra al Catálogo
  * **When** busca un término común (ej. `programación`, `salud`, `diseño`) o aplica chips (`Todas`, `Técnicas`, `Universitarias`, `Con opción pública`)
  * **Then** la lista se filtra al instante sin mostrar códigos `C01`–`C40`, y al elegir una carrera se muestra su encabezado visual, 3 chips de datos y 4 secciones colapsables (`Un martes típico`, `Salidas laborales`, `Requisitos`, `Habilidades que ganan valor frente a la IA`).
  * **And** en móvil (`< 1024px`) el detalle se abre en una hoja inferior o pantalla enfocada limpia.

### RF-07 · Header Minimalista y Continuidad Local Sin Cuenta
* **Descripción:** Simplificar la cabecera a 2–3 acciones y mantener control total sobre la sesión local.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario navega cualquier pantalla
  * **When** observa el header
  * **Then** solo aparecen el logo `Rumbo`, el CTA `Nueva exploración` / `Empezar`, `Exportar` (si existe avance) y un menú desplegable con `Explorar catálogo`, `Importar avance` y `Borrar sesión`.
  * **And** pulsar `Borrar sesión` elimina todas las claves locales `rumbo_*` de `localStorage` y `sessionStorage` en 1 clic, regresa al inicio e informa que cualquier código de recuperación anónimo generado expira automáticamente en 7 días.

### RF-08 · Ruta Dedicada de Evaluación (`/demo`)
* **Descripción:** Mantener los 10 perfiles ficticios oficiales accesibles para jurado/QA sin contaminar la experiencia estudiantil.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** un evaluador navega a `/demo`
  * **When** selecciona cualquiera de los 10 casos de ejemplo
  * **Then** la app ejecuta `/api/orientar` con ese perfil ficticio y hace scroll suave hacia los resultados completos.

### RF-09 · Chat IA disponible y continuidad local
* **Descripción:** Hacer accesible el agente desde orientación, catálogo, resultados y la ruta `/demo`, y permitir retomar la conversación en el mismo dispositivo.
* **Criterios de aceptación (TDD/BDD):**
  * **Given** el usuario abre el agente en cualquier sección
  * **When** envía una pregunta
  * **Then** la consulta se procesa por `/api/chat` con contexto de la sección y, si está disponible, las rutas sugeridas.
  * **And** al recargar en el mismo navegador se restauran hasta 20 mensajes con PII evidente redactada; el agente ofrece borrar el historial.
  * **And** se informa que el chat queda en el dispositivo y que el código anónimo actual solo recupera las rutas, no la conversación.
  * **And** borrar la sesión desde la app elimina también el historial local del chat; ningún historial se añade a la persistencia temporal del servidor.
  * **And** el botón «Hablar con Rumbo» permite dictar una consulta tras activación explícita; el micrófono solo se habilita para el mismo sitio y los errores de permiso o compatibilidad indican cómo continuar por texto.
  * **And** si la persona comparte un interés sin pedir carreras (ej. «me gusta el arte»), Rumbo lo reconoce y hace una pregunta breve y pertinente, sin listar carreras automáticamente.
  * **And** una solicitud explícita de carreras prioriza el interés reciente sobre rutas anteriores y solo propone coincidencias reales del catálogo; no rellena con carreras genéricas si no las encuentra.
  * **And** si no hay coincidencia o la consulta excede los datos de esta demo, Rumbo reconoce el límite de las 40 carreras o de la información disponible; cualquier idea general se etiqueta como exploratoria y fuera del catálogo, sin atribuirle costos o duración oficiales.
  * **And** ante preguntas fuera de orientación vocacional, Rumbo explica con naturalidad que esta demo tiene información parcial y que se ampliará en próximas actualizaciones, sin inventar respuestas.

---

## 3. Requerimientos No Funcionales (RNF)

| Categoría | Requerimiento Verificable | Umbral de Aceptación |
| :--- | :--- | :--- |
| **Lenguaje UX (Zero Jerga)** | Prohibido mostrar en la UI: `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `Living Breadcrumb`, `Audit Trail`, `perfil demo P0X`, `100% CSV`, `sin dependencia externa`, códigos `C01–C40`. | `0` ocurrencias visibles en DOM. |
| **Legibilidad y Tipografía** | Cuerpo base `>= 16px`, texto auxiliar `>= 14px`, nada menor a `12px`. Fuente `Plus Jakarta Sans` con respaldo `Inter`. | Verificado en estilos computados. |
| **Accesibilidad (WCAG AA)** | Contraste texto principal `>= 7:1`, secundario `>= 4.5:1` (`#475569` mín. sobre blanco), foco visible, zonas táctiles `>= 44px`, `<html lang="es">`, 1 solo `<h1>` por página. | `0` violaciones críticas; `prefers-reduced-motion` respetado. |
| **Responsive Mobile-First** | Sin desborde horizontal ni textos cortados en `360px`, `768px` y `1280px`. | `scrollWidth <= innerWidth` en todas las vistas. |
| **Salud Técnica Next.js** | Indicador de desarrollo Next.js limpio, `0` errores de consola, `0` respuestas HTTP `>= 400`, `0` violaciones en `npm run ui:guard`. | `0 Issues` en `next dev`, `tsc --noEmit` y `vitest` 100% verde. |
| **Integridad de Datos** | No alterar `data/raw/manantial-carreras.csv` ni la lógica del motor en `scoring-engine.ts`. Los sueldos referenciales viven en capa separada y se etiquetan explícitamente como referencia MTPE/Mi Carrera. | `tests/eval_benchmark.test.ts` 7/7 en verde. |

---

## 4. Registro de Evolución (Fases 1 a 4 Completadas y Verificadas)

* [x] **Fase 1:** Definición del sistema de diseño y wireframes aprobados.
* [x] **Fase 2:** Tokens CSS/Tailwind, base `shadcn/ui`, Landing Cloudflare, Resultados rediseñados, `/demo` y corrección de `Next.js 0 Issues` + costo diferenciado.
* [x] **Fase 3:** Catálogo rediseñado (`CareerExplorerPanel` + modal/hoja de detalle con 4 acordeones + comparador lado a lado), Pantalla de carga amigable (`LoadingChecklist`) y flujo de 6 pasos con energía Duolingo (`TurnDots`, `LiveCompassMini`, `SjtScenarioStep`).
* [x] **Fase 4:** Pulido final de accesibilidad (`>= 44px` táctil), micro-retos interactivos (`InteractiveMicroChallenge`), puente Chat → 3 rutas (`ChatQuickRouteCard`), ficha del perfil evaluado en `/demo` (`DemoProfileSummaryCard`) y verificación automatizada (`npm run ui:guard` + `npm run test:e2e` en `360px`, `768px` y `1280px` con `0` desborde y `0` solapamiento).
# Seguimiento contextual de la guía

- El panel Rumbo puede acompañar el cuestionario con el paso actual y las elecciones ya marcadas. El resumen es acotado, se sanitiza en servidor y se trata como dato no confiable; no reemplaza el payload estructurado usado por el motor de orientación.
- Los escenarios SJT deben mantener imágenes centradas y con altura suficiente para reconocer la escena en móvil y escritorio. Las opciones deben conservar texto y controles legibles sin cambiar la puntuación determinista.
- El chat ofrece preguntas de inicio contextuales sin bloquear el texto libre; el aviso de privacidad explica almacenamiento local, sanitización limitada y posible envío a un proveedor IA, sin exigir una aceptación modal para continuar.
