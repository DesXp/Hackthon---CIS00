# Diseño: conversación contextual del chat de Rumbo

**Fecha:** 2026-12-02  
**Estado:** Propuesta para revisión antes de implementar

## Problema

El chat puede conservar el interés nuevo en su memoria y, aun así, redactar a partir de las rutas y ejes de un resultado anterior. El selector de carreras también devuelve opciones genéricas cuando no encuentra suficientes coincidencias. Esto hace que una afirmación como «me gusta el arte» reciba una lista técnica no solicitada.

## Objetivo

Hacer que cada respuesta siga la intención del turno actual y use el historial solo para dar continuidad. Rumbo debe conversar para entender intereses y habilidades; debe ofrecer carreras cuando la persona las pida o la conversación lo haga pertinente, y explicar con claridad el límite del catálogo.

## Enfoques considerados

1. **Cambiar solo el prompt.** Es rápido, pero deja carreras anteriores como contexto dominante y no evita que el servidor vuelva a elegir opciones genéricas.
2. **Resolver contexto e intención por turno y conservar al LLM para conversar. (Recomendado)** El servidor determina qué contexto del catálogo es pertinente según el mensaje actual, y el modelo lo expresa en lenguaje natural. Evita una llamada adicional al proveedor y conserva anclaje en los datos oficiales.
3. **Ampliar el catálogo oficial.** Requiere nuevas fuentes y validación de datos, por lo que no corresponde a esta corrección y no debe alterar los CSV oficiales.

## Comportamiento propuesto

### Afirmación de interés sin solicitud de carreras

Ante «me gusta el arte», Rumbo debe reconocer el interés y hacer una pregunta breve que ayude a entenderlo, por ejemplo: «¡Qué interesante! ¿Qué disfrutas más: dibujar, crear diseños digitales, contar historias u otra forma de arte?». No debe responder automáticamente con una lista de carreras ni pedir ciudad o presupuesto si no son necesarios para ese turno.

### Solicitud explícita de carreras

Cuando la persona pide carreras, el interés expresado en el turno actual tiene prioridad sobre los ejes y rutas de un resultado anterior. Rumbo puede mostrar hasta tres carreras con coincidencia real en el catálogo Manantial, usando sus nombres oficiales. Las rutas anteriores solo se usan como contexto cuando la persona pregunta por ellas, pide compararlas o pregunta por qué fueron sugeridas.

### Solicitud sobre habilidades u otro aspecto

La respuesta debe atender esa solicitud. Si hace falta información para orientarla, Rumbo pregunta por una actividad, fortaleza o preferencia concreta en vez de forzar una lista de carreras.

### Catálogo sin coincidencia clara

Si ninguna de las 40 carreras oficiales coincide claramente, Rumbo debe decirlo y no rellenar la respuesta con carreras de reserva. Puede ofrecer explorar ideas generales fuera del catálogo. Si la persona acepta, esas ideas deben identificarse como **exploratorias y fuera del catálogo oficial**; no se les atribuirán costos, duración, oferta educativa ni validación oficial que no estén comprobados.

## Flujo de contexto

1. Leer el mensaje actual junto con los últimos turnos para reconocer si la persona comparte un interés, pide carreras, pregunta por habilidades, consulta rutas existentes o plantea otra duda.
2. Dar prioridad a las señales explícitas del mensaje actual al seleccionar el contexto del catálogo. Los `careerIds` y ejes de un resultado previo no deben imponerse a una nueva solicitud.
3. Si se pregunta por una ruta existente, conservar sus datos y razones como contexto.
4. Si la persona comparte un gusto sin pedir opciones, responder con reconocimiento breve y una sola pregunta pertinente.
5. Si pide carreras, usar únicamente coincidencias reales del catálogo; si no existen, comunicar el límite y ofrecer la exploración externa etiquetada.
6. Usar Gemini u OpenRouter para redactar la conversación, no para inventar nombres o datos oficiales de carreras.

## Límites y seguridad

- Mantener los 40 registros oficiales intactos y no cambiar la lógica del motor de orientación.
- Mantener orientación no prescriptiva: Rumbo explora opciones y no decide por la persona.
- No asumir ciudad, presupuesto, edad, habilidades ni intereses que no estén confirmados.
- No cambiar el almacenamiento local, el tratamiento de PII, la privacidad ni los controles de abuso.
- Cualquier idea fuera del catálogo queda separada de las carreras y cifras oficiales.

## Criterios de aceptación

- Con rutas previas de tecnología, el mensaje «me gusta el arte» recibe una respuesta conversacional y una pregunta relevante, no una lista de tecnología.
- Si después pide carreras de arte, se muestran como máximo tres coincidencias exactas del catálogo y se explica brevemente por qué son pertinentes.
- Si no hay coincidencia clara, no se insertan carreras genéricas; se informa el límite del catálogo y se ofrece explorar ideas generales fuera de él.
- Si la persona pregunta por «mis rutas» o por una carrera concreta ya sugerida, el chat conserva ese contexto.
- Las preguntas sobre habilidades reciben seguimiento de habilidades, sin forzar una recomendación vocacional.
- No se mencionan ciudad ni presupuesto salvo que estén confirmados y sean pertinentes.

## Verificación prevista

Cubrir los criterios con pruebas unitarias del selector de contexto y pruebas de API para las rutas de respuesta. Ejecutar `npm run ui:guard` según las reglas del repositorio. Como no se propone un cambio visual, la verificación visual se limita a confirmar que la respuesta existente se presenta sin alteraciones de maquetación.

## Alcance fuera de esta corrección

No se agregan carreras al catálogo, no se consultan nuevas fuentes externas y no se modifican el flujo guiado, el motor de puntuación ni la interfaz visual.
