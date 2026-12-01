# Índice y Arquitectura de Documentación — Rumbo Vocacional IA (`docs/`)

Este directorio contiene la documentación técnica, psicológica, de gobernanza y evidencia del proyecto **Rumbo Vocacional IA**.

---

## 1. Fuentes Únicas de Verdad (SSOT Activas)

| Documento | Alcance y Contenido | Rol en el Proyecto |
| :--- | :--- | :--- |
| **[`DESIGN.md`](../DESIGN.md)** | Identidad de producto, sistema de color semántico, tipografía, geometría táctil, UX writing y mapa de pantallas. *(Espejo en [`UI-DESIGN.md`](./UI-DESIGN.md)).* | **SSOT de Diseño y UI/UX** |
| **[`SPEC.md`](./SPEC.md)** | Arquitectura neuro-simbólica, cascada LLM de 4 niveles, scoring determinista, PII Shield, contratos JSON y seguridad OWASP. | **SSOT Técnico y Backend** |
| **[`SEGURIDAD.md`](./SEGURIDAD.md)** | Controles comprobados en código, límites conocidos, estado de pruebas y respuesta operativa a claves/cuotas. Debe contrastarse con el runtime; no lo lee automáticamente el chatbot. | **Guía operativa de seguridad** |
| **[`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md)** | Requerimientos funcionales BDD/TDD, flujos de usuario, paridad técnica y matriz de casos de uso. | **SSOT Requerimientos UI** |
| **[`UI-CORE.md`](./UI-CORE.md)** | Arquitectura frontend Next.js 15, frontera server/client, componentes core y trazabilidad de estado. | **SSOT Arquitectura Frontend** |
| **[`UI-GOVERNANCE.md`](./UI-GOVERNANCE.md)** | Reglas del Guardián Anti-Slop v3 (auditadas automáticamente por `npm run ui:guard`). | **SSOT Calidad Visual y Anti-Slop** |
| **[`reglas-y-rubrica.md`](./reglas-y-rubrica.md)** | Bases del Track IA & Educación HACK[CIS] UNI 2026, cronograma, rúbrica del jurado y aclaraciones oficiales. | **SSOT Bases y Cumplimiento** |
| **[`evidencia-investigacion.md`](./evidencia-investigacion.md)** | Datos verificados de deserción, costos, demanda laboral técnica, psicología vocacional (Holland RIASEC / SCCT) y fuentes oficiales (MINEDU, MTPE, OCDE). | **SSOT Científica y de Negocio** |

---

## 2. Herramientas y Recursos de Apoyo

* **[`STITCH-UI-BRIEF-Y-PROMPTS.md`](./STITCH-UI-BRIEF-Y-PROMPTS.md):** Brief consolidado y biblioteca de prompts para Google Stitch y Figma.
* **[`resumen-video-manantial.md`](./resumen-video-manantial.md):** Resumen ejecutivo del kickoff del sponsor Manantial Tecnológico.
* **`docs/*.docx`:** Reportes de investigación de soporte (psicología adolescente, deserción, presión parental, habilidades del futuro).

---

## 3. Archivo Histórico (`docs/archive/`)

Documentos preliminares, borradores y diagnósticos intermedios generados en fases tempranas, preservados con fines de trazabilidad histórica:
* `docs/archive/contexto-maestro-y-prompt-investigacion-ui.md`
* `docs/archive/diagnostico-ux-y-flujo-chatbot.md`
* `docs/archive/gestion-y-priorizacion.md`
* `docs/archive/guia-investigacion-deep-research.md`
* `docs/archive/notas-brainstorming-y-enfoque.md`
* `docs/archive/PLAN-UI-CHATBOT.md`
