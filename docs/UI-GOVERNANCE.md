# Reglas de Gobernanza Visual y Guardián Anti-Slop v3 (`UI-GOVERNANCE.md`)

> **Propósito:** Blindar la calidad visual, accesibilidad WCAG 2.1 AA/AAA, compatibilidad técnica (Next.js 15 + React 19 + Tailwind CSS v4), privacidad Zero-PII y carácter peruano auténtico de **Rumbo · Orientador Vocacional IA** cada vez que se edite `src/components/` o `src/app/`.

---

## 1. Reglas Anti-Slop (Cosméticas y Estructurales)

Cualquier intervención en la interfaz **DEBE** cumplir estas 9 reglas estrictas:

1. **Ediciones Quirúrgicas (Cero Reescritura Innecesaria):**
   * Mantener componentes modulares (< 500 líneas por archivo) y modificar solo el bloque objetivo.
2. **Modo Diurno Vivo, Profundidad Moderna y Contraste (WCAG 2.1 AA / AAA):**
   * **Con vida, sin saturar:** alternar bandas oscuras profundas (`#0B1B3A`) con superficies limpias (`#FFFFFF` / `#F8FAFC`). Se permite *glassmorphism* limpio (`backdrop-blur-md`/`xl`), degradados ambientales sutiles e iluminación suave en bandas oscuras siempre que el texto mantenga contraste WCAG AA/AAA.
   * **Prohibido:** fondos oscuros morado/neón sin contraste, textos con gradiente CSS ilegibles (`bg-clip-text text-transparent`) o librerías 3D pesadas (Three.js/shaders).
3. **Cinética Moderna (`motion/react`) y Botones Táctiles:**
   * Se permiten físicas *spring* fluidas (`stiffness`/`damping`), `AnimatePresence`, píldoras con `layoutId` compartido y micro-interacciones a 60 fps (`transform`/`opacity`), respetando siempre `prefers-reduced-motion`.
   * Botones y cartas interactivas táctiles con relieve sólido (`border-b-4` / `border-b-[3px]`) y hundimiento físico de `2px` al presionar (`active:translate-y-[2px]`).
4. **Cero Íconos Mágicos Decorativos (`Sparkles` / `✨`):**
   * Eliminar `Sparkles` y emojis de estrellitas en botones o cabeceras. Usar iconografía lineal sobria (`lucide-react`, trazo `1.75px`) con sentido funcional real.
5. **Cero *Over-Pilling* ni Tarjetas Anidadas:**
   * No encerrar cada dato en una pastilla de color ni anidar tarjetas dentro de tarjetas (> 2 niveles).
   * Reservar pastillas cromáticas **exclusivamente** para las 3 señales vitales: **`Oferta pública S/ 0`**, **`Duración 3 años / 5–7 años`** y **`Radar IA`**.
6. **Cero Muro de Texto en el Chat y Cero Gráficos de Telaraña/Radar Confusos:**
   * Máximo **2–3 frases por burbuja del agente**; trasladar cifras, gráficas y comparativas al panel visual derecho sincronizado en vivo.
   * Usar **4 visualizaciones limpias y directas** con etiquetas siempre visibles: (1) barras horizontales de afinidad, (2) línea de tiempo escalonada `3 vs. 5–7 años` + costo estimado, (3) medidor doble **Impacto IA vs. Ventaja Humana**, y (4) termómetro interactivo de ajuste al presupuesto.
7. **Transparencia Agéntica (Prohibido *Spinners* Genéricos `"Cargando..."`):**
   * Reemplazar cualquier círculo giratorio genérico por transparencia verificable:
     * **Living Breadcrumb** (chat rápido 1–2 s): *"Revisando catálogo oficial Manantial…"* → *"Redactando respuesta simple…"*.
     * **Dynamic Checklist** (cruce de 40 carreras): lista viva `[Listo] · [En curso] · [Pendiente]`.
     * **Audit Trail (`Ver por qué`)**: recibo trazable de puntaje en cada tarjeta de ruta.
     * **Partial Success:** si un proveedor LLM externo falla, notificar con calma que el motor determinista oficial continúa activo.
8. **Privacidad Zero-PII, Sin Login y Continuidad Local:**
   * **Prohibido exigir login o cuentas de usuario** (cero recolección de correos, contraseñas o datos personales de menores).
   * Permitir **auto-guardado local opcional** en el dispositivo (`localStorage`, solo datos sanitizados sin PII), **Exportar / Importar avance (`.json` anónimo)** para retomar sin repetir la conversación, exportación legible (**WhatsApp / PNG / PDF A4**) y botón fijo **"Borrar sesión"** en 1 clic.
9. **"Cicatrices Reales" del Perú, Accesibilidad DOM y Fronteras Server/Client:**
   * `tabular-nums` obligatorio en cifras en soles (`S/`) y años.
   * Visibilidad explícita de `S/ 0` en públicas, alerta de manutención por migración (`~S/ 1,260/mes`), licenciamiento **MINEDU/SUNEDU** y protocolo de crisis (**Línea 113 op. 5 / Línea 100**).
   * `<html lang="es">`, único `<h1>`, 100% de inputs/selects/textareas con `<label>` o `aria-label`, `0` desborde horizontal en móvil (`390×844` px) y `"use client"` solo en islas interactivas.

---

## 2. Sistema de Color y Tipografía Oficial — Sincronizado con `DESIGN.md` (WCAG AA/AAA)

Definido en `@theme inline` de `src/app/globals.css`, calibrado para proyección `16:9` en auditorio y lectura clara en escritorio y móvil:

* **Estructura y contraste base:**
  * **Cabecera / Hero profundo:** Azul Marino Rumbo `#0B1B3A` con texto blanco `#FFFFFF` *(13.7:1 AAA)* — rompe el blanco plano y aporta jerarquía instantánea.
  * **Lienzo general:** Gris-hielo cálido `#F8FAFC` · **Tarjetas:** `#FFFFFF` con borde `#E2E8F0` y sombra sutil (*hairline*).
  * **Texto principal:** Pizarra profundo `#0F172A` *(17.0:1 AAA)* · **Secundario:** `#475569` *(7.2:1 AAA)*.
* **Acentos vivos con función semántica (sin saturación):**
  * **Naranja de Acción Vivo** `#F25C1F` *(hover `#D94A12`, borde táctil `#B83B0B`)* → botón de acción principal (CTA), botón flotante del chat y señal `+ Me da energía`.
  * **Verde de Éxito Vivo** `#16A34A` *(tinta `#15803D` sobre fondo `#F0FDF4`, 5.2:1 AA)* → rutas técnicas de **3 años**, **`Oferta pública S/ 0`** y señales positivas de ajuste.
  * **Azul Cobalto** `#1D4ED8` *(tinta `#1E40AF` sobre fondo `#EFF6FF`, 8.0:1 AAA)* → rutas universitarias (`5–7 años`), foco interactivo y controles activos.
  * **Ámbar Dorado** `#D97706` *(tinta `#92400E` sobre fondo `#FFFBEB`, 6.8:1 AA)* → **Opción C exploratoria** y alertas de presupuesto o migración regional (`~S/ 1,260/mes`).
* **Tipografía (`next/font/google`, sincronizada con `DESIGN.md`):**
  * **Familia principal:** `Plus Jakarta Sans` (pesos `400–800`) con respaldo `Inter` y `font-variant-numeric: tabular-nums` en montos `S/` y años.

---

## 3. Reglas de Dependencias Frontend (React 19 + Tailwind CSS v4)

| Capa | ✅ Permitido / Recomendado (Gratis MIT) | ❌ Prohibido (Deprecado o Incompatible) |
| :--- | :--- | :--- |
| **Animaciones y micro-interacciones** | `motion` (importar desde `motion/react`, solo `transform`/`opacity` a 60 fps) | `framer-motion` legado, `Three.js`, shaders pesados |
| **UI Base y Notificaciones** | Componentes accesibles Radix / `shadcn/ui` + `lucide-react` + `sonner` + `tw-animate-css` | `tailwindcss-animate` (deprecado), `vaul` (sin mantenimiento) |
| **Chat en Vivo** | Endpoint `POST /api/chat` + renderizado incremental seguro sin `dangerouslySetInnerHTML` | `elements.ai-sdk.dev` (deprecado), HTML sin sanitizar |
| **Visualizaciones** | SVG limpio animado con `motion` (4 gráficas clave) | Gráficos radar/telaraña, `Recharts v2` (incompatible con React 19) |
| **Exportación y Continuidad** | `modern-screenshot` (soporta `oklch()`) + `navigator.share` + `@media print` A4 + JSON local sanitizado | `html2canvas` (**falla con `oklch()` de Tailwind v4**) |

---

## 4. Verificación Obligatoria Antes de Cada `git push`

```bash
# 1. Auditar reglas anti-slop, dependencias prohibidas, TypeScript y tests P01-P10
npm run ui:guard

# 2. Revisar alcance exacto del cambio
git diff --stat src/
```

Adicionalmente, cualquier cambio de layout debe validarse con capturas en **Playwright Chromium** en escritorio (`1366×860`) y móvil (`390×844`) verificando `0` errores de consola, `0` peticiones HTTP ≥ 400 y `0` desborde horizontal.
