# ADR-006 — Estructura canónica de `.agents/`

- **Fecha:** 2026-12-29
- **Estado:** aceptada
- **Supersedes:** ADR-002 (`ADR-002-agentic-memory-layout.md`)
- **Contexto:** migración del arnés local al estándar del stack (`agents-spec`), ver
  `.agents/HISTORY.md` y release `2.5.0`.

## Contexto
El layout heredado (`context/project.md`, `context/history.md`, `docs/`, `.state/`,
`checkpoint.yml`, `project_manifest.yaml`, `docs/adr/001-...`) hacia fallar el gate
determinista `agents-structure check` con 11 errores `STRUCTURE`, dificultaba la
compactación y duplicaba la gobernanza entre `AGENTS.md` y el manifiesto.

## Decisión
1. Adoptar la whitelist cerrada de `agents-spec`: `.agents/PROJECT.md` (estable,
   ≤120 líneas), `.agents/HISTORY.md` (volátil, ≤200 líneas), `cycles/<YYYY-MM-DD-tema>/`
   (`scope.md`, `analysis.md`, `plan.md` con `APROBADO`, `review.md` con `PASA`),
   `adr/ADR-<NNN>-<slug>.md` e Immutable ADRs, y `skills/<nombre>/SKILL.md`.
2. `AGENTS.md` raíz conserva perfil, guardrails y un único puntero a `.agents/` y
   `agents-spec`; no duplica la definición ni el formato del arnés.
3. `ADR-002` queda como registro histórico inmutable, sustituido por esta decisión.
4. El scanner OSV útil se conserva como herramienta de producto en
   `scripts/scan-advisories.mjs`; informes y specs de producto se migran a `docs/`.
5. Los dos planes históricos sin `APROBADO` se marcan como aprobados por registro
   histórico, sin reabrir ciclos cerrados.

## Consecuencias
- `agents-structure check /projects/Github/currencyExchange` queda en verde (sin
  errores `STRUCTURE`; solo `DEUDA` histórica de referencias en el índice).
- Las rutas prohibidas dejan de existir en el repo; el historial de git conserva
  la traza completa y la migración es reversible.
- Los ciclos nuevos exigen `analysis.md` en deep y `plan.md` tras H1, con
  compactación de `scope`/`plan`/`review` al cerrar.
