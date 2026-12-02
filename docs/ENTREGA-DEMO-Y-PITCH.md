# Entrega y evaluación externa

**Proyecto:** Rumbo Vocacional IA · Track IA & Educación · Manantial Tecnológico
**Entrega del track:** video demo de hasta 1 minuto, presentación PDF de hasta 7 láminas y repositorio público con licencia MIT. El video es una demostración breve del prototipo, no el pitch oral de la Gran Final. Consulta las [bases oficiales](https://hackcis.lat/bases).

## Etapa de evaluación

La rúbrica de la primera evaluación suma 100 puntos:

| Criterio | Puntaje | Evidencia en la entrega | Cómo cubrirlo: demo u otro entregable |
| --- | ---: | --- | --- |
| Problema y reto del track | 20 | Las láminas explican a quién afecta la orientación vocacional con información incompleta y qué pidió Manantial. | En la demo basta una frase breve de contexto; el desarrollo del problema y del reto va en el PDF, no en un pitch dentro del video. |
| Prototipo funcionando | 25 | La app pública, las capturas y el repositorio corresponden al mismo flujo. | Es el foco de la demo: grabar una sesión real con perfil ficticio, tres rutas, pregunta al asistente y respuesta contextual. |
| Uso de agentes de IA | 20 | La presentación diferencia la selección determinista de rutas de la explicación conversacional del modelo. | Mostrar la respuesta real y, solo si cabe sin interrumpir la demo, una etiqueta breve con los módulos `scoring-engine.ts`, `chat-grounding.ts` y `llm-orchestrator.ts`. El repositorio y el PDF explican el detalle; no se muestra el prompt interno completo. |
| Viabilidad técnica y de negocio | 20 | Las láminas separan el despliegue actual en Vercel de AWS como propuesta futura y plantean un piloto medible. | No convertir la demo en una defensa de negocio. Cubrir despliegue, piloto y costos en el PDF/README; validar costos antes de publicar cifras. |
| Presentación de la entrega | 15 | PDF de hasta siete láminas y repositorio ordenado con enlaces directos. | Mantener la demo en 60 segundos o menos, con subtítulos legibles y cierre breve con enlaces a app y repositorio; publicar el MP4 y enlazarlo en README y plataforma. |

La organización selecciona cinco equipos por track. Los finalistas se anuncian el sábado 5 de diciembre, al inicio de la Gran Final. Solo quienes clasifiquen presentan el pitch final, de hasta 4 minutos, con hasta 2 minutos de preguntas. Como los resultados se conocen ese mismo día, las bases piden que todos lleguen preparados. El guion de pitch puede trabajarse aparte del video demo. [Bases oficiales](https://hackcis.lat/bases) · [Reto de Manantial](https://hackcis.lat/tracks/educacion).

## 15 comprobaciones para una revisión rápida

### Problema y reto del track · 20 puntos

1. El público está identificado: estudiantes de 4.º y 5.º de secundaria y sus familias.
2. La explicación menciona la falta de información sobre intereses, mercado de trabajo y costos, sin atribuir estadísticas dudosas.
3. La respuesta cubre lo que pidió el sponsor: conversación, fortalezas e intereses, al menos tres caminos y una explicación clara de cada opción.

### Prototipo funcionando · 25 puntos

4. La app abre sin registro y el flujo mostrado coincide con la versión pública.
5. El video muestra una interacción real de principio a fin, incluida una pregunta al asistente.
6. El repositorio permite ubicar el motor, las rutas de API, el catálogo y los perfiles ficticios de prueba.

### Uso de agentes de IA · 20 puntos

7. El motor determinista elige las rutas a partir del perfil y del catálogo.
8. Gemini/OpenRouter redactan explicaciones y el chat responde preguntas usando contexto de las opciones.
9. La presentación distingue el asistente del producto del agente de IA usado durante el desarrollo. También evita afirmar que el modelo elige carreras o funciona sin límites.

### Viabilidad técnica y de negocio · 20 puntos

10. Se identifica Vercel como el despliegue actual y AWS como una propuesta futura.
11. Se explica que cuotas gratuitas y costos de proveedor pueden cambiar; no se promete operación sin costo.
12. El siguiente paso propone un piloto acotado y supervisado que mida claridad, uso y costo por sesión.

### Presentación de la entrega · 15 puntos

13. El video dura 60 segundos o menos y sus subtítulos coinciden con la locución.
14. El PDF tiene siete láminas o menos y los enlaces abren.
15. El README lleva al jurado directamente a la app, el PDF, la fuente HTML y la documentación clave.

## Correspondencia del PDF con la rúbrica

1. Problema y población afectada.
2. Reto concreto de Manantial y respuesta de Rumbo.
3. Recorrido real y diferencial que el estudiante puede probar.
4. Función del asistente de IA, herramientas y límites.
5. Evidencia del prototipo y perfiles ficticios.
6. Despliegue, costos y siguiente paso.
7. Enlaces públicos a la app, repositorio y entrega.

La fuente editable está en [presentacion-7-laminas.html](presentacion-7-laminas.html). El PDF se genera desde ese archivo y debe conservar el límite de siete páginas.

## Estado verificado al 2 de diciembre de 2026

- El repositorio GitHub es público y el modo /demo de producción respondió correctamente durante esta auditoría.
- La versión local del PDF tiene siete páginas. El HTML es la fuente que se edita; el PDF es el formato exigido.
- El MP4 local dura 52 segundos, pero es un primer corte: muestra landing y resultados, sin una pregunta/respuesta real del chat ni una comprobación visible del código. Hay que regrabar esas escenas y añadir subtítulos antes de enviarlo.
- Los cambios locales de esta revisión todavía no están en GitHub. El último commit remoto es anterior a esta revisión.
- No se confirmó el registro de los enlaces en la plataforma de entrega.

El directorio docs/video contiene material de producción. Los clips, capturas y la locución son archivos de trabajo, no entregables públicos; el video final se enlaza desde la plataforma o desde una URL pública cuando esté listo.
