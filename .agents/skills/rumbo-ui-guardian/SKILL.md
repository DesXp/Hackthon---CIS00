---
name: rumbo-ui-guardian
description: Reglas estrictas anti-slop y verificación obligatoria cada vez que se edite la interfaz visual (src/components/ o src/app/) de Rumbo Vocacional IA.
---
# Rumbo UI Guardian (Anti-Slop & Gobernanza Visual)

Usa siempre este protocolo antes y después de cualquier cambio en `src/components/` o `src/app/`:

1. **Cambio quirúrgico y acotado:** Edita únicamente las líneas o el subcomponente solicitado por el usuario. Nunca reescribas vistas completas si no se pidió explícitamente.
2. **Respeta el sistema de diseño (`docs/UI-GOVERNANCE.md`):**
   - Paleta cálida editorial: `#FAF8F4` (canvas), `#FFFFFF` (cards), `#16202A` (texto), `#0F5C5C` (primario), `#C86432` (acento cálido), `#246B4C` (éxito/pública).
   - Tipografía: `Plus Jakarta Sans` (títulos) y `DM Sans` (cuerpo).
   - Cero gradientes en textos, cero fondos morados/neón, cero `dangerouslySetInnerHTML`, cero paredes de texto (>4 frases), cero frases prescriptivas (*"tu carrera ideal es"*).
3. **Accesibilidad obligatoria:**
   - Mantener exactamente 1 `<h1>`, `<html lang="es">`, todos los `input`/`select`/`textarea` con `<label>` o `aria-label`, y cero scroll horizontal en `390px` (móvil).
4. **Verificación y evidencia obligatoria post-cambio:**
   - Ejecuta `npm run ui:guard` (corre auditoría anti-slop + `typecheck` + `vitest`).
   - Muestra al usuario el resumen exacto de archivos/líneas tocadas (`git diff --stat`) y, si el cambio altera el layout visual, toma captura con Playwright en escritorio (`1366x860`) y móvil (`390x844`) para evidenciar el Antes/Después.
