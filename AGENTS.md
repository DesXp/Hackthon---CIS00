# Reglas del Proyecto — Rumbo Vocacional IA (Perú)

Este archivo aplica automáticamente a todo el repositorio `Hackthon---CIS00` en cada interacción.

## 1. Fuentes Únicas de Verdad (SSOT)
Antes de proponer cambios de arquitectura, diseño o producto, respeta siempre la documentación viva del repositorio y las reglas activas en `.agents/rules/`:
- Bases, cronograma y rúbrica: `docs/reglas-y-rubrica.md` (condensado en `.agents/rules/bases-y-evidencia.md`)
- Especificación técnica core: `docs/SPEC.md`
- Requerimientos UI (TDD/BDD): `docs/UI-REQUIREMENTS.md`
- Sistema de Diseño y estado visual: `docs/UI-DESIGN.md` (enforzado en `.agents/rules/ui-design-system.md`)
- Arquitectura Core de UI y trazabilidad: `docs/UI-CORE.md`
- Gobernanza Anti-Slop y Seguridad: `docs/UI-GOVERNANCE.md` y `.agents/rules/security-and-sdd.md`
- Evidencia peruana e investigación: `docs/evidencia-investigacion.md`, `docs/resumen-video-manantial.md` y `docs/*.docx`

## 2. Reglas Innegociables (NO TOCAR sin orden explícita)
- **Integridad de datos oficiales:** Nunca modificar `data/raw/manantial-carreras.csv` ni `data/raw/manantial-perfiles.csv`. Nunca inventar carreras ni alterar montos oficiales; cualquier dato complementario (como sueldos referenciales MTPE/Mi Carrera) debe vivir en capa separada y etiquetarse como referencial.
- **Lógica del motor y privacidad:** No romper `src/lib/scoring-engine.ts`, `src/lib/security.ts` ni el diseño **sin registro / sin login / sin datos personales de menores**.
- **Ética y protocolo de crisis:** Prohibido el lenguaje prescriptivo (*"tu carrera ideal es"*, *"debes estudiar"*). Mantener siempre intacto el protocolo de ayuda humana gratuita de Perú (**Línea 113 op. 5 MINSA**, **Línea 100 MIMP**).

## 3. Verificación Obligatoria Antes de Cerrar Cambios
1. Ejecutar `npm run ui:guard` (audita reglas anti-slop, paquetes prohibidos, `tsc --noEmit` y tests Vitest `P01–P10`).
2. Mantener componentes UI modulares (`< 500–620` líneas por archivo) y respetar la frontera Server/Client de Next.js 15 (`"use client"` solo en islas interactivas).
3. Validar visualmente en navegador real (`360px`, `768px`, `1280px`) verificando `0 Issues` en Next.js, `0` errores de consola y `0` desborde horizontal.
