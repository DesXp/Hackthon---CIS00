# Índice de Documentación — Rumbo Vocacional IA (`docs/`)

Documentación consolidada y activa del proyecto **Rumbo Vocacional IA** para **HACK[CIS] UNI 2026 (Track IA & Educación · Manantial Tecnológico)**.

> **Demo en vivo:** [https://rumbo-vocacional.vercel.app](https://rumbo-vocacional.vercel.app) · **Modo Jurado (`/demo`):** [https://rumbo-vocacional.vercel.app/demo](https://rumbo-vocacional.vercel.app/demo)

---

## 1. Documentos Activos (SSOT)

| Documento | Qué contiene | Rol |
| :--- | :--- | :--- |
| **[`DESIGN.md`](../DESIGN.md)** | Identidad visual, paleta semántica, tipografía, geometría táctil y mapa de pantallas. | **Diseño y UI/UX** |
| **[`reglas-y-rubrica.md`](./reglas-y-rubrica.md)** | Bases oficiales, cronograma, entregables y rúbrica de preselección y final. | **Bases del Track** |
| **[`resumen-video-manantial.md`](./resumen-video-manantial.md)** | Requerimientos literales del sponsor Manantial Tecnológico (kickoff y audio oficial). | **Requerimiento Sponsor** |
| **[`SPEC.md`](./SPEC.md)** | Arquitectura neuro-simbólica, cascada LLM, scoring determinista, PII Shield y contratos JSON. | **Especificación Técnica** |
| **[`SEGURIDAD.md`](./SEGURIDAD.md)** | Controles comprobados en código, límites conocidos y operación de claves/cuotas. | **Seguridad Operativa** |
| **[`UI-REQUIREMENTS.md`](./UI-REQUIREMENTS.md)** | Requerimientos funcionales, flujo de 6 pasos (intereses, fortalezas, contexto) y casos de uso. | **Requerimientos UI** |
| **[`UI-CORE.md`](./UI-CORE.md)** | Arquitectura frontend Next.js 15, frontera Server/Client y componentes principales. | **Arquitectura Frontend** |
| **[`UI-GOVERNANCE.md`](./UI-GOVERNANCE.md)** | Reglas Anti-Slop v3 auditadas automáticamente por `npm run ui:guard`. | **Calidad Visual** |
| **[`evidencia-investigacion.md`](./evidencia-investigacion.md)** | Datos verificados de Perú (MINEDU, MTPE, OCDE, PRONABEC), marcos vocacionales y matriz de carreras. | **Evidencia y Datos** |
| **[`AWS-ARQUITECTURA-Y-COSTOS.md`](./AWS-ARQUITECTURA-Y-COSTOS.md)** | Propuesta de escalamiento futuro en AWS (referencia técnica para jurado). | **Escalabilidad (Ref.)** |
| **[`ENTREGA-DEMO-Y-PITCH.md`](./ENTREGA-DEMO-Y-PITCH.md)** | Guion segundo a segundo del video demo (≤ 1 min) y estructura del PDF (7 láminas). | **Entrega y Pitch** |

---

## 2. Qué se ha hecho y qué sigue abierto

### Ya implementado
- Catálogo oficial de **40 carreras** y **10 perfiles ficticios (`P01–P10`)** intactos en `data/raw/`.
- Flujo guiado de **6 pasos (4–5 min)** con escenarios SJT de elección forzada (`18REST-2` / Lee et al., 2025), **8 dominios de fortalezas aplicadas SCCT / O*NET** (Paso 4), **8 dimensiones modernas de intereses SETPOINT** (Paso 5), horizonte a 2 años, notas MINEDU y contexto familiar/económico (Paso 6).
- Motor determinista (`scoring-engine.ts`) que cruza intereses SETPOINT, fortalezas SCCT, RIASEC, notas y presupuesto, entregando **3 rutas reversibles** con paridad técnica/universitaria y explicación en lenguaje simple (*"¿Por qué encaja contigo?"*).
- **Modo Familia** (simulador de costos, rutas modulares 3→5 años) y asistente lateral conversacional con cascada LLM gratuita + PII Shield.

### Mejoras pendientes / foco siguiente
- Validar visualmente en navegador (`360px`, `768px`, `1280px`) los nuevos selectores de fortalezas (Paso 4) e intereses (Paso 5) y la lectura de *"¿Por qué encaja contigo?"*.
- Preparar la demo en vivo con perfiles `P01–P10`, video de ≤ 1 min y PDF de ≤ 7 láminas.
