# Seguridad y operación — Rumbo Vocacional IA

**Revisión del código:** 1 de diciembre de 2026  
**Alcance:** prototipo web desplegable con Next.js, endpoints `/api/*`, proveedores Gemini/OpenRouter y fallback determinista. Este documento describe controles encontrados y brechas conocidas; no es una certificación de seguridad ni una garantía de cumplimiento legal.

## Para qué sirve este documento

Este archivo es una referencia para el equipo, mantenimiento y revisión del proyecto. **El chatbot desplegado no lee automáticamente `docs/SEGURIDAD.md`**: las instrucciones que recibe un modelo se construyen en `src/app/api/chat/route.ts` y `src/lib/llm-orchestrator.ts`. Para convertir un punto de esta guía en protección efectiva hay que implementarlo en servidor y cubrirlo con pruebas; agregar texto aquí por sí solo no cambia el comportamiento.

## Modelo y datos

- El producto está diseñado para estudiantes de secundaria y sus familias; no requiere cuenta para la experiencia principal.
- El catálogo que usa el motor contiene 40 carreras y 10 perfiles ficticios de demostración. No usar datos reales de menores para pruebas.
- El chat guarda una copia local de su historial en el navegador. Cuando un proveedor de IA está configurado, los mensajes necesarios para responder pueden enviarse desde el servidor a ese proveedor. El sanitizador intenta retirar algunos identificadores comunes, pero no garantiza anonimización perfecta.
- No se encontró una base de datos de usuarios en el flujo principal. Hay endpoints de sesiones anónimas; verificar su almacenamiento concreto antes de describir toda persistencia como exclusivamente local.

## Controles verificados en código

- **Secretos en servidor:** los endpoints leen claves con `process.env`; el ejemplo usa `.env.example` y `.env.local` está excluido por `.gitignore`. No se deben usar prefijos `NEXT_PUBLIC_` para secretos.
- **Estado de proveedores:** `/api/health` devuelve cantidades de carreras/perfiles y booleanos de configuración. Un `true` solo significa que existe un valor que no parece placeholder; no prueba que la clave sea válida, que el proveedor esté disponible, que haya cuota o que la cuenta no facture.
- **Entradas de chat:** Zod valida el esquema; cuerpo máximo 16 KiB, mensaje 2–260 caracteres, listas y turnos acotados. `/api/orientar` valida con Zod y limita el cuerpo a 32 KiB.
- **PII y texto no confiable:** `/api/chat` sanitiza el mensaje antes de la consulta externa. El prompt encapsula la pregunta actual y `guidanceContext` con `wrapUntrustedUserText`. La sanitización cubre patrones comunes, no cualquier forma de dato personal.
- **Crisis:** `detectEmotionalCrisis` puede devolver una tarjeta determinista de apoyo antes de llamar al LLM.
- **Alcance del chat:** `getChatScopeRefusal` rechaza algunos pedidos reconocibles de generación de código y extracción de prompt/secretos antes de invocar IA. Es un detector heurístico, no una clasificación exhaustiva.
- **Respuestas del LLM:** se validan algunas frases, URLs y montos. En orientación, Zod valida la estructura y se compara la lista de IDs narrativos con las tres rutas del motor.
- **Resiliencia:** `/api/chat` usa Gemini y luego OpenRouter; la orientación usa Gemini/OpenRouter y puede caer al motor determinista. Los timeouts de llamadas son de aproximadamente 6–6.5 s; chat limita a 280 tokens de salida y el orquestador de orientación a 900.
- **Límites locales:** `checkRateLimit` permite 25 solicitudes por minuto por clave/IP en un `Map` de proceso. El chat también cuenta hasta 15 turnos en 30 minutos en memoria. El orquestador de orientación tiene caché en memoria de 30 minutos.
- **Origen y cabeceras:** se valida `Origin` si está presente y se añaden cabeceras como `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Cache-Control: no-store` a respuestas API.

## Brechas y límites que no se deben ocultar

1. **Limitación por instancia:** los contadores y la caché viven en memoria. En funciones serverless pueden reiniciarse y no coordinarse entre instancias; no equivalen a un límite global anti-bot.
2. **`Origin` ausente:** `isTrustedOrigin` acepta solicitudes sin `Origin` por compatibilidad con server-to-server/CLI. No es autenticación ni protección suficiente contra bots.
3. **Campos controlados por cliente en el prompt:** `ejesEtiquetas` se concatena como texto; `routeReasons` se incorpora a las líneas de carreras; `history` se sanitiza con PII Shield, pero no se envuelve como texto no confiable. Deben tratarse como datos manipulables por el usuario y añadirse casos específicos de inyección antes de considerar cerrada esta brecha.
4. **Verificación de salida parcial:** en `/api/chat`, años `2`, `3`, `5` y `7` se aceptan como excepciones aun si no coinciden con las rutas seleccionadas. No describir el filtro como una allowlist perfecta de todos los datos.
5. **Detector de alcance por patrones:** puede pasar por alto paráfrasis/obfuscación y rechazar preguntas legítimas parecidas. El harness de regresión cubre casos conocidos, no todo lenguaje posible.
6. **Circuit-breaker de crisis por regex:** puede tener falsos positivos y falsos negativos; por ejemplo, algunas frases cotidianas pueden coincidir con patrones de abuso/autolesión. Requiere revisión cuidadosa y casos de regresión en español peruano.
7. **Sin tope global de gasto ni CAPTCHA:** el rate limit actual no es un límite diario/global de consumo ni un servicio de mitigación de bots.
8. **Cuotas y facturación no verificadas por `/api/health`:** la respuesta compartida el 1 dic 2026 indica `gemini: true`, `groq: false`, `openrouter: false`. Esto informa configuración aparente, no consumo, saldo, facturación o disponibilidad del proveedor.
9. **Groq:** el endpoint de salud reconoce `GROQ_API_KEY`, pero la ruta `/api/chat` y `llm-orchestrator.ts` revisadas no la usan actualmente como proveedor de inferencia. No anunciar Groq como respaldo activo hasta implementarlo y probarlo.

## Pruebas existentes y próximas pruebas

Las pruebas automatizadas actuales incluyen el benchmark y casos de PII, crisis, seguridad narrativa y un conjunto de consultas permitidas/rechazadas para el límite de alcance en `tests/eval_benchmark.test.ts`. La auditoría E2E de UI está en `tests/e2e.spec.ts` y `tests/layout-audit.spec.ts`.

Ampliar el harness red-team en Vitest para cubrir explícitamente:

1. Inyección y cierre de delimitadores en `message`, `guidanceContext`, `history`, `routeReasons` y `ejesEtiquetas`.
2. Variantes en español/inglés para pedir prompt, claves, variables de entorno, código y contenido fuera del alcance.
3. IDs fuera del catálogo, JSON inválido, campos extra y entradas en límites de tamaño.
4. Montos, años, URLs y lenguaje prescriptivo inventados en las respuestas; confirmar el rechazo/fallback.
5. Frases de crisis reales junto a falsos positivos cotidianos.
6. Rechazos por `Origin` falso y comportamiento documentado cuando `Origin` falta.
7. Rate limit local y comportamiento distribuido esperado, sin ejecutar pruebas de carga contra proveedores con claves reales.

Marcar un caso como cubierto solo después de que exista una prueba ejecutable; una lista manual propuesta no es una prueba ya realizada.

## Cuotas, configuración e incidentes

- El resultado de `/api/health` no permite afirmar “sin facturación”, “saldo disponible” o “clave operativa”. Confirmar uso, cuotas y facturación en los paneles de cada proveedor.
- Para desactivar llamadas externas en Vercel, quitar las variables de todos los proveedores activos (`GEMINI_API_KEY`, `OPENROUTER_API_KEY` y cualquier integración futura) del entorno correspondiente y crear un nuevo deployment. Quitar solo Gemini no desactiva una eventual ruta de OpenRouter.
- Si una clave se expone, revocarla/rotarla inmediatamente en el proveedor y actualizar el entorno de despliegue. Reescribir Git no invalida una clave filtrada.
- Para una evaluación red-team, limitar el alcance a un Preview propio, usar datos ficticios y cuotas controladas. No realizar ráfagas automatizadas ni pruebas de carga contra servicios con claves reales sin límites y autorización operativa definidos.

## Uso de este documento por asistentes de código

Un asistente de código puede leer esta guía durante una tarea de revisión o modificación del repositorio si se le proporciona como contexto. Eso no implica que el chatbot Rumbo en producción la lea. Mantener sincronizados los controles documentados con el código y las pruebas; si hay discrepancias, el comportamiento ejecutado se determina por el código y la infraestructura configurada.
