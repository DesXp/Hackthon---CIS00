# Rumbo · Orientador Vocacional con IA — HACK[CIS] UNI 2026

Proyecto desarrollado para el **Track IA & Educación** patrocinado por **Manantial Tecnológico** en la hackathon nacional **HACK[CIS] UNI 2026**.

> **Demo en vivo (sin registro):** [https://rumbo-vocacional.vercel.app](https://rumbo-vocacional.vercel.app)  
> **Modo Jurado (10 perfiles oficiales `P01–P10`):** [https://rumbo-vocacional.vercel.app/demo](https://rumbo-vocacional.vercel.app/demo)

## 🎯 Objetivo
Un orientador vocacional neuro-simbólico, empático y explicable diseñado para estudiantes de **4.° y 5.° de secundaria (15 a 17 años) en Perú y sus familias**.
* **Flujo guiado anti-ansiedad en 6 turnos (4–5 min):** combina micro-escenarios situacionales de elección forzada (*SJT Pick Best / Pick Worst*, `18REST-2`), **8 dominios de fortalezas aplicadas (`SCCT` / O\*NET)**, **8 dimensiones modernas de intereses (`SETPOINT`)**, horizonte cercano a 2 años (*EFT*), notas escolares MINEDU (`AD/A/B/C`) y realidad económica/regional.
* **Anclaje estricto al catálogo oficial:** cruza respuestas con [`data/raw/manantial-carreras.csv`](data/raw/manantial-carreras.csv) (**40 carreras universitarias y programas técnicos**) sin inventar carreras, duraciones ni pensiones.
* **3 caminos reversibles con paridad técnica/universitaria:** contrasta al menos 1 programa técnico (3 años) frente a rutas universitarias (5–7 años), con resumen visible (**Tus intereses + Tus fortalezas + Tu realidad**), explicación en lenguaje simple (*"¿Por qué encaja contigo?"*), **Simulador en vivo "¿Y si cambia tu realidad?"** (presupuesto y meta 3 vs. 5 años), **Prueba de caso real en 60 s (Criterio humano vs. IA)**, **Alivio de Preocupación**, **Radar IA 2026–2030 + Micro-Reto de 7 días** y **Ficha Modo Familia (1 página para WhatsApp / PDF A4 / HTML offline)**.
* **Privacidad Zero-PII, memoria sincronizada y seguridad del agente:** sin registro ni cuentas de usuario, memoria local anónima (`StudentMemory`) sincronizada entre el chat (con dictado por voz), `#evidencia`, el Catálogo, `/demo` y el flujo de 6 pasos con chips removibles (`×`) y regla estricta de **cero datos asumidos**, botón visible **"Borrar sesión"** (limpia todo el dispositivo), códigos de recuperación temporales (`RUMBO-XXXX-XXXX`), **PII Shield Pre-LLM** y validador post-LLM anti-prescripción y anti-montos inventados.
* **Transparencia de fuentes:** duración, área y pensiones referenciales provienen de `data/raw/manantial-carreras.csv`. Los sueldos iniciales mostrados y las gráficas de tendencia sectorial son **estimaciones referenciales del equipo** en capa separada (`src/lib/career-ui-meta.ts` y `src/lib/career-market-meta.ts`) para contrastar con portales oficiales (MTPE Mi Carrera, TUNI.PE, PRONABEC).

---

## 🤖 Uso de Agentes de IA y el 5.º Miembro (Rúbrica HACK[CIS])

1. **Qué hace el agente de IA en Rumbo (`/api/orientar` y `/api/chat`):**
   * Conversa en lenguaje cercano con adolescentes de 15–17 años (por texto o dictado de voz), extrae señales reales a la memoria local editable (`StudentMemory`), redacta en lenguaje simple el *"¿Por qué encaja contigo?"* sobre las 3 rutas cerradas del CSV oficial, arma guiones de conversación familiar para WhatsApp y responde repreguntas en vivo (incluso desde cualquier perfil `P01–P10` en `/demo`).
2. **Con qué herramientas se construyó:**
   * **Next.js 15 App Router + TypeScript + Zod** con cascada resiliente de proveedores gratuitos: **Google Gemini Flash Lite** → **OpenRouter Free Router** → **Fallback determinista local**.
   * Capas de seguridad propias: **PII Shield Pre-LLM**, **Circuit-Breaker determinista de crisis** (Línea 113 op. 5 / Línea 100), delimitadores anti-*prompt injection* y validación estricta de salida (`C01–C40` + bloqueo de lenguaje prescriptivo).
3. **Por qué la solución necesita un agente de IA (y no solo un formulario o motor fijo):**
   * Un motor matemático puro garantiza **0% de alucinación** en montos, requisitos y duraciones del CSV, pero no puede entender dudas libres de un escolar (*"me gustan los videojuegos pero mi familia quiere que estudie algo seguro"*) ni traducir resultados a una conversación empática con padres. La **arquitectura neuro-simbólica** une lo mejor de ambos mundos: precisión auditable + conversación humana segura.
4. **El 5.º miembro en la construcción (*Spec-Driven Development*):**
   * Siguiendo la metodología **SDD** del Bootcamp HACK[CIS], el equipo trabajó con un agente de IA como 5.º miembro sobre una Fuente Única de Verdad ([`docs/SPEC.md`](docs/SPEC.md), [`DESIGN.md`](DESIGN.md) y [`docs/UI-REQUIREMENTS.md`](docs/UI-REQUIREMENTS.md)), automatizando pruebas de regresión (`npm run ui:guard`, 45 tests Vitest sobre `P01–P10`, `/api/chat`, auditoría anti-sesgo y seguridad) y verificación visual multi-dispositivo (`360px / 768px / 1280px`).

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
    LLM["Cascada: Gemini / OpenRouter / Local"]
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

## 🚀 Puesta en Marcha

### Requisitos Previos
* **Node.js 20+** (LTS recomendado)
* **npm** 10+

### Instalación y Ejecución Local

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

Abre `http://localhost:3000` en tu navegador. Puedes interactuar con el flujo vocacional completo o acceder a `/demo` para auditar los **10 perfiles oficiales de prueba (`P01`–`P10`)** en 1 clic.

### Variables de Entorno (Agente IA con Respaldo Determinista)
**Por qué la solución necesita un Agente de IA (Arquitectura Neuro-Simbólica):** un motor matemático puro garantiza 0% de alucinación sobre las 40 carreras del CSV, pero no puede conversar ni traducir intereses libres de un joven de 16 años (*"me gusta crear videos o resolver problemas de mi barrio"*) a explicaciones empáticas para su familia. El **Agente IA** (`/api/orientar` y `/api/chat` con Gemini / OpenRouter) redacta el *"por qué"* en lenguaje simple, arma guiones de conversación para WhatsApp y responde repreguntas en vivo dentro de un JSON cerrado validado contra el CSV. Si no hay llaves configuradas o hay caída de red, el motor determinista ofrece el flujo básico de orientación:

```bash
cp .env.example .env.local
```

Configurar en `.env.local`:
* `GEMINI_API_KEY`: Google Gemini Flash Lite (cuota gratuita).
* `OPENROUTER_API_KEY`: respaldo usado por el orientador conversacional y `/api/chat`.
* `SERVER_PEPPER` (opcional): secreto estable para proteger códigos de recuperación entre reinicios del servidor.
* `ALERT_WEBHOOK_URL` (opcional): webhook interno (Slack/Discord) para recibir alertas con *cooldown* de 15 min si Gemini u OpenRouter fallan (sin afectar al estudiante; el estado agregado también se consulta en `GET /api/health`).

Las variables son opcionales; sin ellas se conserva el motor determinista. Las claves se leen solo en el servidor: no uses el prefijo `NEXT_PUBLIC_` ni las pongas en código fuente.

### Verificación y Tests

```bash
# Auditoría de reglas anti-slop, TypeScript y tests unitarios/seguridad (Vitest)
npm run ui:guard

# Suite E2E completa + Auditoría Global de Layout en 360px, 768px y 1280px (Playwright)
npm run test:e2e
```

### Despliegue (Vercel o AWS Amplify)
* **Producción actual (Vercel):** [https://rumbo-vocacional.vercel.app](https://rumbo-vocacional.vercel.app) (y evaluación de perfiles en [`/demo`](https://rumbo-vocacional.vercel.app/demo)).
1. **Vercel:** importa el repositorio y, en **Project → Settings → Environment Variables**, añade cada secreto (`GEMINI_API_KEY`, `OPENROUTER_API_KEY` y, opcionalmente, `SERVER_PEPPER`) para los entornos **Production**, **Preview** o **Development** donde quieras habilitarlo. Añade también los valores de modelo si necesitas cambiar los predeterminados (`GEMINI_MODEL`, `OPENROUTER_MODEL`). Guarda y vuelve a desplegar para que las funciones usen los valores nuevos. No publiques los secretos en el repositorio ni los configures como variables `NEXT_PUBLIC_*`. En AWS Amplify se configuran como variables de entorno del entorno SSR. Si no se configura ningún proveedor, la aplicación responde con el motor determinista.
2. **Plan futuro de escalabilidad AWS (Fase 2 · no desplegado en la hackathon):** hoy el prototipo corre 100% en Next.js 15 Route Handlers con almacén efímero en memoria (`src/lib/session-store.ts`) y sin base de datos externa. Como modelo de escalabilidad multi-instancia para un piloto real, en [`infra/aws/rumbo-aws-stack.yaml`](infra/aws/rumbo-aws-stack.yaml) y [`docs/AWS-ARQUITECTURA-Y-COSTOS.md`](docs/AWS-ARQUITECTURA-Y-COSTOS.md) se documenta una plantilla CloudFormation referencial (DynamoDB + IAM + AWS Budgets).

### Costos y escalabilidad (estimación inicial)

La aplicación no cobra a estudiantes. Eso no significa que toda operación productiva sea gratuita: hosting, proveedor de IA, base de datos, dominio e impuestos pueden generar cargos. Las cuotas gratuitas y precios cambian; confirmar los límites en los paneles antes de publicar.

| Escenario mensual | Solicitudes estimadas | Recomendación y costo a presupuestar |
| --- | ---: | --- |
| Demo / hackathon | Hasta 1,000 | Vercel Hobby puede bastar para el prototipo dentro de sus cuotas; IA con cuota gratuita si el proveedor la ofrece y fallback determinista. Presupuestar **S/ 0 de infraestructura como objetivo**, sin garantizar costo cero del proveedor de IA. |
| Piloto pequeño | 10,000 alumnos × 10 consultas = 100,000 | Seguir en Vercel y medir consumo real. Aplicar límites de gasto/cuota de IA. Si los límites por IP deben compartirse entre instancias, incorporar almacenamiento de rate limit administrado; no persistir perfiles identificables. |
| Piloto ampliado | 100,000 alumnos × 10 consultas = 1,000,000 | Presupuesto mensual separado para hosting y hasta 1M llamadas de IA. Una base compartida solo si se requiere recuperación de sesiones o rate limit global. AWS requiere estimar por región y patrón de lectura/escritura; no asumir que DynamoDB cuesta cero. |

**Modelo para calcular IA:** `solicitudes × (tokens entrada × tarifa entrada + tokens salida × tarifa salida) / 1,000,000`. Medir tokens promedio en un piloto y aplicar el precio vigente del modelo elegido; caché, fallback determinista y límites por usuario reducen el gasto. Las cuotas gratuitas no son SLA y pueden cambiar.

**Decisión de plataforma:** para este prototipo recomendamos mantener Vercel y no migrar ahora a AWS. Ya es una app Next.js, las variables de entorno funcionan allí y no hay evidencia de carga que justifique la migración en una jornada. Bedrock sería pertinente si se requiere gobernanza/controles de modelos bajo AWS; DynamoDB, si hacen falta sesiones o contadores compartidos. Migrar solo tras medir latencia, consumo, concurrencia, requisitos de residencia/retención y costo total. La arquitectura AWS existente es una propuesta de migración futura, no un requisito de ejecución.

**Protección operativa pendiente antes de abrir a tráfico público:** el rate limit está en memoria del proceso y no se sincroniza entre instancias serverless. Añadir límite distribuido y protección perimetral (WAF/bot rules) antes de tratar el control actual como defensa anti-bot. No hay defensa que garantice bloquear toda prompt injection; el diseño debe mantener claves fuera del prompt, herramientas/SQL inaccesibles al LLM, entrada acotada y salida validada.

---

## 📂 Estructura del Proyecto
```text
├── data/
│   ├── raw/                             # Datasets oficiales intactos (Manantial)
│   │   ├── manantial-carreras.csv       # 40 carreras universitarias y programas técnicos
│   │   └── manantial-perfiles.csv       # 10 perfiles ficticios de prueba (0 datos reales)
│   └── processed/
│       └── carreras-enriquecimiento.json # Capa offline: RIASEC, Radar IA y micro-retos
├── docs/                                # Documentación, arquitectura y especificaciones
│   ├── UI-REQUIREMENTS.md               # Especificaciones BDD/TDD (Given/When/Then) de la interfaz
│   ├── UI-CORE.md                       # Arquitectura Frontend y frontera Core-UI
│   ├── SPEC.md                          # Especificación técnica, IA, seguridad y contratos (SSOT)
│   ├── SEGURIDAD.md                     # Controles de seguridad operativos y límites conocidos
│   ├── UI-GOVERNANCE.md                 # Reglas de accesibilidad y guardián automatizado
│   ├── evidencia-investigacion.md       # Sustento estadístico oficial (INEI, MINEDU, OCDE, BID)
│   ├── AWS-ARQUITECTURA-Y-COSTOS.md     # Propuesta de escalabilidad futura en AWS (Fase 2)
│   ├── reglas-y-rubrica.md              # Bases, cronograma y rúbricas oficiales HACK[CIS]
│   └── resumen-video-manantial.md       # Requerimientos clave del sponsor (Manantial)
├── src/
│   ├── app/                             # Next.js App Router (Landing, /demo, API /api/orientar)
│   ├── components/                      # Componentes modulares y primitivas accesibles
│   └── lib/                             # Motor determinista RIASEC, esquemas Zod y seguridad
├── tests/
│   └── eval_benchmark.test.ts           # Benchmark Vitest: 10 perfiles, seguridad y anti-sesgo
├── .env.example                         # Plantilla segura de variables de entorno
├── DESIGN.md                            # Guía maestra de diseño y tokens visuales
├── LICENSE                              # Licencia MIT
└── README.md
```

## 📚 Mapa de Documentación
| Documento | Propósito |
| :--- | :--- |
| [`DESIGN.md`](DESIGN.md) | **Sistema de Diseño Visual:** Paleta (#0B1B3A, #F25C1F, #16A34A), tipografía y contraste WCAG AA/AAA. |
| [`docs/UI-REQUIREMENTS.md`](docs/UI-REQUIREMENTS.md) | **Especificaciones Funcionales (TDD/BDD):** Criterios de aceptación para Landing, Resultados, Catálogo y Modo Familia. |
| [`docs/UI-CORE.md`](docs/UI-CORE.md) | **Arquitectura de Interfaz:** Frontera Server/Client en Next.js 15, integración con el motor y accesibilidad. |
| [`docs/SPEC.md`](docs/SPEC.md) | **Fuente Única de Verdad (SSOT):** Arquitectura neuro-simbólica, cascada SLA, seguridad OWASP LLM y contratos JSON. |
| [`docs/SEGURIDAD.md`](docs/SEGURIDAD.md) | **Seguridad Operativa:** Controles verificados en código, límites conocidos y manejo de claves/cuotas. |
| [`docs/UI-GOVERNANCE.md`](docs/UI-GOVERNANCE.md) | Reglas de calidad y verificación automatizada (`npm run ui:guard`). |
| [`docs/evidencia-investigacion.md`](docs/evidencia-investigacion.md) | Cifras oficiales verificadas para el pitch (Perú/OCDE/MINEDU/WEF) y rigor estadístico. |
| [`docs/AWS-ARQUITECTURA-Y-COSTOS.md`](docs/AWS-ARQUITECTURA-Y-COSTOS.md) | Propuesta de infraestructura AWS y costos referenciales para Fase 2. |
| [`docs/reglas-y-rubrica.md`](docs/reglas-y-rubrica.md) | Reglas del Track Educación, entregables obligatorios y rúbrica de evaluación. |
| [`docs/resumen-video-manantial.md`](docs/resumen-video-manantial.md) | Requerimientos y criterios clave del sponsor (Manantial Tecnológico). |
| [`docs/ENTREGA-DEMO-Y-PITCH.md`](docs/ENTREGA-DEMO-Y-PITCH.md) | Guion de video demo (≤ 1 min), estructura del pitch PDF (7 láminas) y checklist de cierre. |

## 📜 Licencia
Este proyecto está bajo la Licencia MIT. Consulta el archivo [`LICENSE`](LICENSE) para más detalles.
