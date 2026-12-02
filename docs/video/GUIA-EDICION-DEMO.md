# Producción del video demo Rumbo

## Estado del material local

- Rumbo-Demo-60s.mp4: primer corte de aproximadamente 52 segundos, 1920×1080, 30 fps, H.264/AAC. Estado: borrador, requiere edición y subtítulos antes de enviarlo.
- takes/locucion-rumbo.mp3: pista de voz local. Verifica que corresponda a la locución propuesta en el storyboard actualizado antes de reutilizarla.
- raw/: grabaciones WebM de Playwright.
- Capturas PNG y cortes MP4: material intermedio para revisar encuadre y secuencia.

La revisión del primer corte confirma que recorre la landing y una vista de resultados, pero aún no muestra una pregunta real en el chat, la respuesta contextual ni el código del repositorio que respalda ese comportamiento. Esas escenas son necesarias para cubrir con evidencia visible los criterios de prototipo funcionando y uso de agentes de IA.

El entregable del concurso es un video público de hasta 60 segundos. Los brutos, capturas de edición y audio de trabajo no tienen que publicarse en GitHub.

## Herramientas de producción

- Playwright y Chromium para grabar una sesión reproducible de la interfaz.
- FFmpeg para sincronizar la locución, editar segmentos y exportar el MP4.
- El sitio de evaluación es /demo; usa solo perfiles ficticios.

## Edición pendiente

1. Confirmar que la locución coincide palabra por palabra con el storyboard en docs/STORYBOARD-PRODUCTOR-VIDEO-60S.md; ambos duran unos 52 segundos, pero la coincidencia del texto aún no está verificada.
2. Regrabar una interacción real en /demo con una pregunta al asistente y su respuesta contextual.
3. Mostrar brevemente el recorrido verificable del código: chat-grounding.ts, llm-orchestrator.ts y scoring-engine.ts. No hace falta enseñar instrucciones internas completas.
4. Añadir subtítulos sincronizados y un cierre legible con URL de la app y del repositorio.
5. Revisar reproducción y sincronía en móvil y confirmar que el archivo final no supere 60 segundos.

El PDF de siete láminas está en ../Rumbo-Presentacion-7-Laminas.pdf y su fuente editable en ../presentacion-7-laminas.html.
