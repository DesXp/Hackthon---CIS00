# Documentación de Rumbo Vocacional IA

Este índice reúne los documentos técnicos y de contexto del proyecto.

## Contexto y evidencia

| Revisión | Documento |
| --- | --- |
| Qué pide el track y cómo responde Rumbo | [Resumen del reto de Manantial](resumen-video-manantial.md) |
| Bases oficiales, fechas y rúbrica | [Reglas y rúbrica](reglas-y-rubrica.md) |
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

## Instrucciones de desarrollo y prompts del producto

`AGENTS.md` y `.agents/rules` contienen reglas para herramientas de desarrollo y contribución. No son instrucciones ejecutadas por el asistente de Rumbo. Los prompts del producto están en el código de las rutas de IA, principalmente en `src/lib/llm-orchestrator.ts` y `src/lib/chat-grounding.ts`. Las claves de proveedor se configuran localmente y no deben publicarse.
