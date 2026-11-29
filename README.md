# Rumbo · Orientador Vocacional con IA — HACK[CIS] UNI 2026

Proyecto desarrollado para el **Track IA & Educación** patrocinado por **Manantial Tecnológico** en la hackathon nacional **HACK[CIS] UNI 2026**.

## 🎯 Objetivo
Un orientador vocacional neuro-simbólico, empático y explicable diseñado para estudiantes de **4.° y 5.° de secundaria (15 a 17 años) en Perú y sus familias**.
* **Flujo guiado anti-ansiedad en 6 turnos:** usa micro-escenarios situacionales (*SJT Pick Best / Pick Worst*), sonda de exposición (*SCCT*), horizonte cercano a 2 años (*EFT*), notas escolares MINEDU (`AD/A/B/C`) y realidad económica/regional.
* **Anclaje estricto al catálogo oficial:** cruza respuestas con [`data/raw/manantial-carreras.csv`](data/raw/manantial-carreras.csv) (**40 carreras universitarias y programas técnicos**) sin inventar carreras, duraciones ni pensiones.
* **3 caminos reversibles con paridad técnica/universitaria:** contrasta al menos 1 programa técnico (3 años) frente a rutas universitarias (5–7 años), con explicabilidad auditable, **Alivio de Preocupación**, **Radar IA 2026–2030 + Micro-Reto de 7 días** y **Ficha Modo Familia (1 página para WhatsApp / PDF)**.
* **Privacidad Zero-PII y seguridad del agente:** sin registro ni base de datos, botón visible **"Borrar sesión"**, **PII Shield Pre-LLM**, defensa contra *Prompt Injection* y **Circuit-Breaker determinista** de crisis emocional con líneas gratuitas de Perú (Línea 113 op. 5 MINSA / Línea 100 MIMP).

---

## 🏗️ Arquitectura Neuro-Simbólica

```mermaid
flowchart LR
  subgraph SG1["1. Cliente Web Mobile-First"]
    UI["Chat 6 Turnos + Demo P01-P10"]
    MF["Panel 3 Rutas + Modo Familia"]
    UI --> MF
  end

  subgraph SG2["2. API Next.js y Seguridad"]
    RL["Rate Limit + Zod Input"]
    PII["PII Shield Pre-LLM"]
    CB["Circuit-Breaker Crisis"]
    RL --> PII --> CB
  end

  subgraph SG3["3. Motor Neuro-Simbolico"]
    SCORE["Motor Determinista RIASEC + SCCT"]
    LLM["Cascada SLA: Gemini / Groq / Local"]
    OUT["Validador Zod + Allowlist C01-C40"]
    SCORE --> OUT
    LLM --> OUT
  end

  subgraph SG4["4. Datos Oficiales"]
    CSV["CSV Oficial 40 Carreras"]
    ENR["JSON Offline IA y Retos"]
    CSV --> SCORE
    ENR --> SCORE
  end

  UI --> RL
  CB -->|Normal| SCORE
  CB -->|Normal| LLM
  CB -->|Crisis| MF
  OUT --> MF
```

---

## 🚀 Cómo Ejecutar Localmente (100% Gratuito)

Requisitos: **Node.js 20+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. (Opcional) Configurar API keys gratuitas en servidor
cp .env.example .env.local
# Edita .env.local con GEMINI_API_KEY (gemini-3.5-flash-lite) y/o GROQ_API_KEY.
# Nota: SIN llaves API, la app funciona al 100% con el Motor Determinista Local.

# 3. Ejecutar suite de pruebas (10 perfiles oficiales + seguridad + 0% sesgo)
npm test

# 4. Levantar la aplicación web en desarrollo
npm run dev
```

Abre `http://localhost:3000` en tu navegador. Desde la barra superior puedes probar cualquiera de los **10 perfiles ficticios oficiales (`P01`–`P10`)** en 1 clic o recorrer los 6 turnos completos.

### Despliegue en Producción (Vercel)
1. Importa este repositorio en [Vercel](https://vercel.com) (plan Hobby gratuito).
2. En *Environment Variables* agrega opcionalmente `GEMINI_API_KEY` (`GEMINI_MODEL=gemini-3.5-flash-lite`) y `GROQ_API_KEY` (`GROQ_MODEL=llama-3.3-70b-versatile`) como respaldo SLA.
3. **Nunca** subas archivos `.env` ni `.env.local` al repositorio.

---

## 📂 Estructura del Proyecto
```text
├── data/
│   ├── raw/                             # Datasets oficiales intactos (Manantial)
│   │   ├── manantial-carreras.csv       # 40 carreras universitarias y programas técnicos
│   │   └── manantial-perfiles.csv       # 10 perfiles ficticios de prueba (0 datos reales)
│   └── processed/
│       └── carreras-enriquecimiento.json # Capa offline separada: RIASEC, Radar IA y micro-retos
├── docs/                                # Documentación, investigación y especificaciones
│   ├── SPEC.md                          # Especificación técnica, IA, seguridad y contratos (SSOT)
│   ├── UI-GOVERNANCE.md                 # Reglas anti-slop y guardián visual de la interfaz
│   ├── contexto-maestro-y-prompt-investigacion-ui.md # Resumen total del proyecto + Prompt para investigar UI/UX
│   ├── diagnostico-ux-y-flujo-chatbot.md # Diagnóstico UX, flujo lúdico y diseño del Chatbot IA en vivo
│   ├── evidencia-investigacion.md       # Síntesis validada (Perú/OCDE/MINEDU/WEF/UX/Ética)
│   ├── gestion-y-priorizacion.md        # Épicas P0–P3, hitos 112h y alineación Bootcamp
│   ├── guia-investigacion-deep-research.md # Prompts base de investigación
│   ├── notas-brainstorming-y-enfoque.md # Problema, 5 Porqués, Persona y diferenciadores
│   ├── reglas-y-rubrica.md              # Bases, cronograma y rúbricas oficiales
│   └── resumen-video-manantial.md       # Resumen del kickoff del sponsor
├── src/
│   ├── app/                             # Next.js App Router (UI + API /api/orientar, /api/perfiles, /api/health)
│   ├── components/                      # Componentes modulares de la interfaz
│   └── lib/                             # Motor determinista, esquemas Zod, PII Shield y cascada LLM
├── tests/
│   └── eval_benchmark.test.ts           # Benchmark Vitest: P01-P10, PII, crisis y auditoría contrafactual
├── .env.example                         # Plantilla segura sin credenciales
├── LICENSE                              # Licencia MIT
└── README.md
```

## 📚 Mapa de Documentación
| Documento | Propósito |
| :--- | :--- |
| [`docs/contexto-maestro-y-prompt-investigacion-ui.md`](docs/contexto-maestro-y-prompt-investigacion-ui.md) | **Resumen Maestro + Prompts UI/UX:** consolida reglas, hallazgos de Drive y prompts listos para investigar plataformas de vanguardia y herramientas frontend. |
| [`docs/SPEC.md`](docs/SPEC.md) | **Fuente Única de Verdad (SSOT):** arquitectura neuro-simbólica, cascada SLA, seguridad OWASP LLM, 6 turnos y contratos JSON. |
| [`docs/diagnostico-ux-y-flujo-chatbot.md`](docs/diagnostico-ux-y-flujo-chatbot.md) | **Diseño de Experiencia y Agente en Vivo:** diagnóstico anti-formulario, funciones del chatbot en tiempo real y flujo lúdico. |
| [`docs/UI-GOVERNANCE.md`](docs/UI-GOVERNANCE.md) | Reglas estrictas anti-slop y verificación automática (`npm run ui:guard`) al editar la interfaz. |
| [`docs/evidencia-investigacion.md`](docs/evidencia-investigacion.md) | Cifras oficiales verificadas para el pitch, reglas neuro-simbólicas/UX, matriz IA 2026–2030 y auditoría de rigor. |
| [`docs/gestion-y-priorizacion.md`](docs/gestion-y-priorizacion.md) | Backlog priorizado (`P0`–`P3`), cronograma de 112 horas y metodología ágil del equipo. |
| [`docs/notas-brainstorming-y-enfoque.md`](docs/notas-brainstorming-y-enfoque.md) | Definición del problema, Persona (Lucía), hallazgos del CSV oficial e ideas diferenciadoras. |
| [`docs/reglas-y-rubrica.md`](docs/reglas-y-rubrica.md) | Reglas del Track Educación, entregables obligatorios y pesos de evaluación. |
| [`docs/resumen-video-manantial.md`](docs/resumen-video-manantial.md) | Requerimientos y criterios clave del sponsor (Manantial Tecnológico). |

## 📜 Licencia
Este proyecto está bajo la Licencia MIT. Consulta el archivo [`LICENSE`](LICENSE) para más detalles.
