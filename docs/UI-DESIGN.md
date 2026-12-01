# Sistema de Diseño y Arquitectura Visual (`docs/UI-DESIGN.md`)

> **Nota:** Este documento es el enlace canónico a la Fuente Única de Verdad (SSOT) de Diseño del proyecto, ubicada en la raíz del repositorio: [`DESIGN.md`](../DESIGN.md).

---

## Resumen Ejecutivo de Tokens y Principios

Para una consulta rápida durante el desarrollo de componentes en `src/components/` o `src/app/`, consulta las secciones clave en [`DESIGN.md`](../DESIGN.md):

* **Tokens de Color:**
  * **Primario (Marca / Plan A):** `#0B1B3A` (`#071228` profundo, `#EEF2F8` suave)
  * **Acento (CTA / Plan C):** `#F25C1F` (`#D94A12` hover, `#B83B0B` borde táctil, `#FFF4EE` suave)
  * **Éxito (Pública S/ 0 / Plan B):** `#16A34A` (`#15803D` tinta accesible, `#F0FDF4` suave)
  * **Neutros:** `#FFFFFF`, `#F8FAFC`, `#F1F5F9`, borde `#E2E8F0`, tinta `#0F172A`, secundario `#475569`
* **Tipografía:**
  * `Inter` auto-hospedado (`@fontsource/inter`, pesos `400–800`) para carga 100% offline.
  * H1: `40px` móvil → `60px` desktop (peso 800).
  * H2: `24px` → `32px` (peso 800).
  * H3: `24px` fijo (peso 800).
  * Cuerpo: mínimo `16px` (peso 400-500, leading 1.6).
  * Auxiliar/Chips: `14px` con `tabular-nums` en montos `S/` y años.
* **Componentes y Geometría:**
  * Tarjetas `rounded-[20px]`, sombra única sutil y máximo 1 borde.
  * Botones `rounded-xl`, `border-b-4` táctil Duolingo, altura mínima `48px`.
  * Píldoras y progreso `rounded-full`.
* **Gobernanza Anti-Slop:**
  * Enforzada automáticamente por `npm run ui:guard` (`scripts/ui-guard.mjs`).
  * Consultar [`docs/UI-GOVERNANCE.md`](./UI-GOVERNANCE.md) para la lista completa de prohibiciones y buenas prácticas.

Consulta el documento completo en: **[`DESIGN.md`](../DESIGN.md)**
