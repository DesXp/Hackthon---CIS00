# Orientador Vocacional con IA — HACK[CIS] UNI 2026

Proyecto desarrollado para el **Track IA & Educación** patrocinado por **Manantial Tecnológico** en la hackathon nacional HACK[CIS] UNI 2026.

## 🎯 Objetivo
Un orientador vocacional inteligente, empático y explicable diseñado para estudiantes de 4.° y 5.° de secundaria (15 a 17 años) en Perú y sus familias.
- Conversa para descubrir fortalezas, intereses y realidades socioeconómicas.
- Cruza datos con la base oficial de 40 carreras y programas técnicos.
- Recomienda al menos 3 caminos contrastados con requisitos, duración, costos y salidas laborales.
- Explica de forma transparente *por qué* encaja cada opción, orientando sin imponer decisiones.

## 📂 Estructura del Proyecto
```
├── data/
│   └── raw/                             # Datasets oficiales del reto (Manantial)
│       ├── manantial-carreras.csv       # 40 carreras universitarias y programas técnicos
│       └── manantial-perfiles.csv       # 10 perfiles ficticios de prueba (0 datos reales)
├── docs/                                # Documentación, investigación y especificaciones
│   ├── SPEC.md                          # Especificación técnica, IA, seguridad y contratos (SSOT)
│   ├── evidencia-investigacion.md       # Síntesis validada (Perú/OCDE/MINEDU/WEF/UX/Ética)
│   ├── gestion-y-priorizacion.md        # Épicas P0–P3, hitos 112h y alineación Bootcamp
│   ├── guia-investigacion-deep-research.md # Prompts base de investigación
│   ├── notas-brainstorming-y-enfoque.md # Problema, 5 Porqués, Persona y diferenciadores
│   ├── reglas-y-rubrica.md              # Bases, cronograma y rúbricas oficiales
│   └── resumen-video-manantial.md       # Resumen del kickoff del sponsor
├── src/                                 # Código fuente de la aplicación (en desarrollo)
├── LICENSE                              # Licencia MIT
└── README.md
```

## 📚 Mapa de Documentación (Sin Pérdida de Contexto)
| Documento | Propósito |
| :--- | :--- |
| [`docs/SPEC.md`](docs/SPEC.md) | **Fuente Única de Verdad (SSOT):** arquitectura neuro-simbólica, modelos LLM/privacidad, seguridad OWASP LLM, protocolo de 6 turnos y contratos JSON. |
| [`docs/evidencia-investigacion.md`](docs/evidencia-investigacion.md) | Cifras oficiales verificadas para el pitch, reglas neuro-simbólicas/UX del agente, matriz IA 2026–2030 por área y auditoría de rigor. |
| [`docs/gestion-y-priorizacion.md`](docs/gestion-y-priorizacion.md) | Backlog priorizado (`P0`–`P3`), cronograma de 112 horas y metodología ágil del equipo. |
| [`docs/notas-brainstorming-y-enfoque.md`](docs/notas-brainstorming-y-enfoque.md) | Definición del problema, Persona (Lucía), hallazgos del CSV oficial e ideas diferenciadoras. |
| [`docs/reglas-y-rubrica.md`](docs/reglas-y-rubrica.md) | Reglas del Track Educación, entregables obligatorios y pesos de evaluación. |
| [`docs/resumen-video-manantial.md`](docs/resumen-video-manantial.md) | Requerimientos y criterios clave del sponsor (Manantial Tecnológico). |

## 📜 Licencia
Este proyecto está bajo la Licencia MIT. Consulta el archivo `LICENSE` para más detalles.
