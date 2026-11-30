# Reglas de Diseño UI/UX y Copy — Rumbo Vocacional IA

Aplica a cualquier edición en `src/app/`, `src/components/` o `src/lib/career-ui-meta.ts`.

## 1. Sistema de Diseño Unificado (Tokens Obligatorios)
- **Colores estrictos (sin mezclas sin criterio):**
  - Primario (Marca / Bandas oscuras / **Plan A**): Azul Marino `#0B1B3A` (profundo `#071228`, suave `#EEF2F8`).
  - Acento Único de Acción (todos los CTA principales / **Plan C**): Naranja `#F25C1F` (hover `#D94A12`, borde inferior `#B83B0B`).
  - Éxito (progreso / celebración / **"Opción pública gratuita"** / **Plan B**): Verde `#16A34A` (tinta `#15803D`, suave `#F0FDF4`).
  - Neutros: `#FFFFFF`, `#F8FAFC`, `#F1F5F9`, borde `#E2E8F0`, tinta `#0F172A`, texto secundario mínimo `#475569`.
- **Tipografía:** `Plus Jakarta Sans` (`next/font/google`, respaldo `Inter`). Cuerpo mínimo **`16px`**, texto auxiliar **`14px`**, nada menor a `12px`. Usar `tabular-nums` en `S/` y años.
- **Geometría y componentes:** Tarjetas `rounded-[20px]` con 1 sombra suave y máximo 1 nivel de borde; botones `rounded-xl` con sombra inferior táctil `border-b-4` y altura mínima `44–48px`; chips `rounded-full`. Reutilizar `src/components/ui/*` (`shadcn/ui`) y `src/components/rumbo/*`.
- **Dirección visual y cinética moderna (`DESIGN.md`):** Landing con alternancia oscuro/claro estilo Cloudflare + profundidad moderna (*glassmorphism* limpio `backdrop-blur`, degradados ambientales suaves); flujo interno con energía táctil estilo Duolingo, físicas *spring* (`motion/react`), `AnimatePresence` y `layoutId`. Respetar `prefers-reduced-motion`.

## 2. UX Writing (Cero Jerga Técnica en la Interfaz)
- **Prohibido mostrar al usuario final:** `motor determinista`, `neuro-simbólico`, `Zero-PII`, `circuit-breaker`, `Living Breadcrumb`, `Audit Trail`, `perfil demo P0X`, `100% CSV`, `sin dependencia externa`, códigos `C01–C40`.
- **Usar lenguaje cercano en Perú:** *"Sin registro, tus datos no se guardan"*, *"Basado en datos oficiales del MINEDU y SUNEDU"*, *"Opción pública gratuita disponible · En privada: hasta S/ X/mes"* o *"Sin opción pública"*.
- Los 10 perfiles ficticios de evaluación (`P01`–`P10`) y los 3 perfiles sintéticos propios (`S01`–`S03`) viven exclusivamente en `/demo` (nunca en la landing `/`).

## 3. Guardrails de Seguridad y Dependencias (Auditados por `npm run ui:guard`)
- Cero `Sparkles` (`lucide-react`) y cero emojis `✨`.
- Cero textos con gradiente (`bg-clip-text text-transparent`), cero paleta morada/neón, cero gráficos de radar/telaraña, cero spinners genéricos `"Cargando..."`.
- Prohibido instalar `html2canvas`, `tailwindcss-animate`, `vaul` o `three`. Prohibido usar `dangerouslySetInnerHTML` o `.innerHTML`.
