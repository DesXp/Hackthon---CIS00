# Rumbo Vocacional IA

Orientador vocacional para estudiantes peruanos de 4.º y 5.º de secundaria y sus familias. Ayuda a explorar intereses y fortalezas, comparar opciones de estudio y conversar sobre el siguiente paso. La herramienta orienta; la decisión sigue siendo de cada persona.

[Probar la app](https://rumbo-vocacional.vercel.app) · [Modo de evaluación](https://rumbo-vocacional.vercel.app/demo) · [Presentación PDF](docs/Rumbo-Presentacion-7-Laminas.pdf) · [Fuente HTML editable](docs/presentacion-7-laminas.html)

**Video demo (≤60 s):** el primer corte sigue en edición y aún no tiene enlace público. Revisa la [secuencia propuesta](docs/STORYBOARD-PRODUCTOR-VIDEO-60S.md); añadiremos aquí el enlace final cuando esté listo.

## El reto

Manantial Tecnológico planteó un orientador que converse con jóvenes, identifique sus intereses y fortalezas, y proponga al menos tres caminos de estudio con información comprensible sobre requisitos, duración y salidas laborales. La brecha que aborda es la dificultad de decidir con información parcial sobre afinidad, mercado de trabajo y costos. [Resumen del reto](docs/resumen-video-manantial.md)

## Cómo funciona Rumbo

1. Un flujo guiado recoge preferencias y contexto sin pedir una cuenta.
2. Un motor determinista compara el perfil con las 40 opciones del catálogo de apoyo y propone tres rutas para explorar.
3. El asistente conversacional explica por qué cada ruta podría encajar y responde preguntas usando el contexto y las opciones del catálogo.

Los datos del catálogo y la selección de rutas no dependen del modelo generativo. Cuando un proveedor de IA no está configurado o no responde, la app conserva una respuesta determinista. Los costos del catálogo son referenciales.

## Qué hace la IA

La app usa Gemini y OpenRouter cuando hay claves válidas configuradas. La respuesta pasa por esquemas y validaciones antes de mostrarse. La IA ayuda a explicar y conversar; no selecciona por sí sola la carrera ni decide por el estudiante. El código del producto está en [orquestación de orientación](src/lib/llm-orchestrator.ts), [chat contextual](src/lib/chat-grounding.ts) y [motor de rutas](src/lib/scoring-engine.ts).

Durante el desarrollo, el equipo también usó un agente de IA con Spec-Driven Development. Ese flujo de construcción es distinto del asistente disponible para quienes usan la web.

## Probar el prototipo

- [App pública](https://rumbo-vocacional.vercel.app): flujo de orientación, catálogo y Modo Familia.
- [Modo de evaluación](https://rumbo-vocacional.vercel.app/demo): 10 perfiles ficticios de apoyo y 3 casos sintéticos propios. No cargues datos reales de menores.
- [PDF de siete láminas](docs/Rumbo-Presentacion-7-Laminas.pdf): entrega para revisión.
- [HTML de la presentación](docs/presentacion-7-laminas.html): fuente editable para regenerar el PDF.

## Ejecución local

Requisitos: Node.js 20 o superior y npm.

    npm install
    npm run dev

Abre http://localhost:3000. Para habilitar generación con IA, crea .env.local a partir de .env.example y configura GEMINI_API_KEY o OPENROUTER_API_KEY. Sin esas claves, el motor mantiene el flujo determinista. No publiques claves ni las agregues a variables NEXT_PUBLIC_*.

## Viabilidad y siguiente paso

La versión pública corre en Vercel. El prototipo no tiene una base de datos persistente externa; el costo real depende del hosting, del volumen y de las cuotas o tarifas del proveedor de IA. No se presenta como un servicio de costo operativo garantizado en S/ 0. Antes de un piloto, proponemos validar la claridad de las rutas con acompañamiento educativo y medir uso, latencia y costo por sesión. La arquitectura AWS documentada es una opción futura, no está desplegada: [arquitectura y modelo referencial de costos](docs/AWS-ARQUITECTURA-Y-COSTOS.md).

## Documentación

| Tema | Documento |
| --- | --- |
| Bases oficiales, fechas y rúbrica | [Reglas y rúbrica](docs/reglas-y-rubrica.md) |
| Entregables y evidencia para los cinco criterios | [Guía de entrega](docs/ENTREGA-DEMO-Y-PITCH.md) |
| Guion visual del video de hasta 60 segundos | [Storyboard](docs/STORYBOARD-PRODUCTOR-VIDEO-60S.md) |
| Arquitectura y contratos del producto | [Especificación técnica](docs/SPEC.md) |
| Privacidad, controles y límites conocidos | [Seguridad](docs/SEGURIDAD.md) |
| Evidencia y fuentes de investigación | [Investigación](docs/evidencia-investigacion.md) |
| Mapa del resto de documentos | [Índice de documentación](docs/README.md) |

## Licencia

Código bajo licencia MIT. Consulta [LICENSE](LICENSE).
