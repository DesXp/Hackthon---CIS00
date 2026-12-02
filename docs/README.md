# Documentación de Rumbo Vocacional IA

Este índice separa los materiales para revisar la entrega de los documentos de implementación y del material de trabajo.

## Para evaluar la entrega

| Revisión | Documento |
| --- | --- |
| Qué pide el track y cómo responde Rumbo | [Resumen del reto de Manantial](resumen-video-manantial.md) |
| Cinco criterios, evidencia y estado de entrega | [Guía de entrega](ENTREGA-DEMO-Y-PITCH.md) |
| Secuencia de la demo en video | [Storyboard de 60 segundos](STORYBOARD-PRODUCTOR-VIDEO-60S.md) |
| Láminas entregables | [PDF de siete páginas](Rumbo-Presentacion-7-Laminas.pdf) |
| Fuente modificable de las láminas | [HTML de la presentación](presentacion-7-laminas.html) |
| Fuentes resumidas para afirmaciones públicas | [Evidencia de investigación](evidencia-investigacion.md) |

## Documentación técnica

| Tema | Documento |
| --- | --- |
| Arquitectura, motor de rutas, IA y contratos | [SPEC.md](SPEC.md) |
| Seguridad, privacidad y límites conocidos | [SEGURIDAD.md](SEGURIDAD.md) |
| Requisitos y comportamiento de la interfaz | [UI-REQUIREMENTS.md](UI-REQUIREMENTS.md) |
| Organización técnica de la interfaz | [UI-CORE.md](UI-CORE.md) |
| Gobernanza visual y accesibilidad | [UI-GOVERNANCE.md](UI-GOVERNANCE.md) |
| Diseño visual | [DESIGN.md](../DESIGN.md) |
| Arquitectura AWS futura y costos referenciales | [AWS-ARQUITECTURA-Y-COSTOS.md](AWS-ARQUITECTURA-Y-COSTOS.md) |

La propuesta AWS no está desplegada. Los costos publicados son escenarios de referencia y requieren recalcularse con precios y volúmenes vigentes antes de cualquier piloto.

## Material de investigación de apoyo

El repositorio público incluye seis documentos Word de trabajo que ocupan cerca de 25 MB. No son necesarios para evaluar el prototipo. La síntesis pública y más fácil de revisar es [evidencia-investigacion.md](evidencia-investigacion.md); cada afirmación debe comprobarse con su fuente original.

Antes de mantener los documentos Word en una entrega pública, confirma autoría, permisos de reproducción y referencias. Esta comprobación aplica a los archivos ya presentes en GitHub. Los documentos no deben presentarse como fuentes oficiales independientes.

## Instrucciones de desarrollo y prompts del producto

AGENTS.md y .agents/rules contienen reglas para herramientas de desarrollo y contribución. No son instrucciones ejecutadas por el asistente de Rumbo. Los prompts del producto están en el código de las rutas de IA, principalmente en src/lib/llm-orchestrator.ts y src/lib/chat-grounding.ts. Las claves de proveedor se configuran localmente y no deben publicarse.
