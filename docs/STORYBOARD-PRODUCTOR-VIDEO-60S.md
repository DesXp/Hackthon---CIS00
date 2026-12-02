# Storyboard del video demo · máximo 60 segundos

El video debe probar que el prototipo funciona y responde al reto del sponsor. No es un pitch oral ni un recorrido por todas las pantallas. Muestra una interacción real y termina con enlaces legibles al producto y al repositorio.

## Mensaje central

Manantial pidió un orientador con IA que converse con estudiantes, explore intereses y fortalezas, proponga al menos tres opciones de estudio y explique cada camino en lenguaje sencillo. Rumbo combina un motor determinista que compara el perfil con el catálogo con un asistente conversacional que explica las rutas y responde preguntas abiertas.

## Locución propuesta

Duración objetivo: 50–57 segundos, según ritmo y pausas. Verifica que la locución final coincida palabra por palabra con las escenas antes de exportar.

> Elegir qué estudiar puede abrumar cuando faltan datos sobre intereses, trabajo y costos. Manantial nos planteó crear un orientador que converse, identifique fortalezas e intereses y proponga al menos tres caminos con información clara. En Rumbo, respondes situaciones breves y recibes tres opciones basadas en las cuarenta alternativas del catálogo. El motor compara y selecciona las rutas; el asistente de IA explica por qué podrían encajar y responde tus preguntas con ese contexto. Puedes revisar requisitos, duración, costos referenciales y salidas laborales, cambiar el presupuesto y explorar una guía para conversar en familia. Rumbo orienta; tú decides. Prueba el prototipo y revisa su código en el repositorio público.

## Escenas

| Tiempo | Qué mostrar | Qué debe quedar claro |
| --- | --- | --- |
| 0:00–0:07 | Título Rumbo y una frase del reto sobre decidir con información incompleta. | Problema y población a la que afecta. |
| 0:07–0:18 | Flujo real, con un perfil ficticio o datos de prueba. Mostrar una pregunta y una selección. | El prototipo recoge intereses y fortalezas, no es una maqueta. |
| 0:18–0:28 | Resultados con las tres rutas; abrir el “¿Por qué encaja contigo?” de una ruta. | Respuesta directa al reto de Manantial. |
| 0:28–0:39 | En el chat, preguntar “¿Por qué podría encajarme esta opción?” y mostrar la respuesta contextual. | El agente conversacional explica y responde; el motor define las rutas. |
| 0:39–0:49 | Cambiar el presupuesto o mostrar Modo Familia. | El usuario puede comparar implicancias y conversar la decisión. |
| 0:49–0:58 | Cierre con URL de la app, URL del repositorio y licencia MIT. | La entrega es pública y fácil de revisar. |

Graba la app pública o una versión local idéntica a la que se entregará. Usa perfiles ficticios; no ingreses ni muestres datos reales de menores. La respuesta del chat debe provenir de la aplicación durante la grabación, no de una animación o texto añadido en edición.

## Cómo hacer verificable el prompt

En el video muestra la pregunta real del usuario y la respuesta que produce el asistente con el perfil activo. El jurado puede verificar el prompt y su flujo en el repositorio: [chat con contexto](../src/lib/chat-grounding.ts), [narrativa de rutas](../src/lib/llm-orchestrator.ts), [selección determinista](../src/lib/scoring-engine.ts) y [controles de entrada y salida](../src/lib/security.ts). No hace falta enseñar instrucciones internas del agente en pantalla; el comportamiento visible y la ruta de código deben corresponder.

## Producción y revisión

- Usa la locución como pista continua y edita cortes de pantalla para que sigan el sentido de cada frase.
- Añade subtítulos revisados manualmente y sincronizados con la voz.
- Mantén la música baja bajo la locución.
- No agregues clics o efectos que no ocurran en la app.
- Exporta a 1920×1080, 30 fps, H.264/AAC y máximo 60 segundos.
- Verifica en móvil el audio, subtítulos, URL y legibilidad del cierre.
- Si cambias el texto de locución, actualiza el audio y vuelve a exportar el video. El MP4 actual es un borrador y no queda aprobado por tener menos de 60 segundos.
