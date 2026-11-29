# Reglas de Gobernanza Visual y Guardián Anti-Slop (`UI-GOVERNANCE.md`)

> **Propósito:** Evitar el *"AI slop"* (cambios visuales descontrolados, diseños genéricos, sobrecarga de tarjetas o regresiones de accesibilidad/móvil) cada vez que un humano o un agente de IA modifique archivos en `src/components/` o `src/app/`.

---

## 1. Reglas Estrictas de Alcance al Editar la Interfaz (Anti-Slop)

Cualquier cambio futuro en la interfaz web **DEBE** cumplir estas 5 reglas de oro:

1. **Ediciones Quirúrgicas (Cero Reescritura Total):**
   * Prohibido regenerar un componente entero desde cero para cambiar un texto, color o botón.
   * Limitar cada intervención a **1 objetivo concreto por commit/PR** (ej. *"ajustar espaciado de tarjetas móviles"* o *"refinar copy del Turno 2"*).
2. **Tokens de Diseño Fijos (`src/app/globals.css`):**
   * Mantener la paleta editorial cálida de día (`#FAF8F4` lienzo, `#FFFFFF` superficie, `#16202A` tinta principal, `#0F5C5C` verde petróleo, `#C86432` terracota cálido, `#246B4C` salvia).
   * **Prohibido introducir:** fondos oscuros con texto morado/neón, textos con gradiente CSS, bordes brillantes, exceso de cajas anidadas (>2 niveles) o *slang* juvenil forzado.
3. **Ergonomía Cognitiva Gen Zalpha (Investigación Validada):**
   * **Cero pared de texto:** ningún mensaje o descripción introductoria debe superar **2–4 frases cortas**.
   * **Tope cognitivo:** mostrar exactamente **3 rutas reversibles** (nunca listas largas ni porcentajes falsos como *"95% de compatibilidad"*).
4. **Accesibilidad y DOM Intactos:**
   * `<html lang="es">`, **exactamente 1 `<h1>`** por vista, `<header>`/`<nav>`/`<main>`/`<footer>` semánticos.
   * **100% de `input`, `textarea` y `select`** con `<label htmlFor>` o `aria-label`.
   * **100% de `<img>`** con atributo `alt`.
   * **Cero desborde horizontal** en móvil (`390x844` px).
5. **Evidencia Visual y Automática Antes de Hacer `git push`:**
   * Todo cambio visual debe pasar `npm run ui:guard` (ver abajo) **antes** de subir a `main` o abrir Pull Request.

---

## 2. El Guardián Automático (`npm run ui:guard`)

El repositorio incluye el script [`scripts/ui-guard.mjs`](../scripts/ui-guard.mjs) que audita automáticamente el código fuente de la UI y falla (exit code `1`) si un cambio introduce *slop* o rompe reglas:

* Verifica ausencia de patrones prohibidos (`dangerouslySetInnerHTML`, `.innerHTML`, gradientes de texto cliché `bg-clip-text text-transparent`, colores morados/violetas fuera de paleta `purple-*`/`violet-*`, frases prescriptivas `"tu carrera ideal es"`).
* Verifica límites saludables de tamaño por archivo UI (alerta si un componente crece desmesuradamente).
* Ejecuta `tsc --noEmit` + `vitest run` para asegurar que la UI sigue conectada a los contratos reales de `src/lib/schemas.ts`.

### Flujo obligatorio para cualquier cambio en UI:
```bash
# 1. Hacer el ajuste puntual en el componente
# 2. Correr el guardián automático (< 5 segundos)
npm run ui:guard

# 3. Revisar el diff exacto antes de commitear
git diff --stat src/
```
