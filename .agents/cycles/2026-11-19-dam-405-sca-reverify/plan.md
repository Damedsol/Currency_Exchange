# Plan — DAM-405 Re-verificación SCA 0 vulnerabilidades post Fase 1 (ronda 1/3)

H1 aprobado históricamente por el humano → APROBADO (registro migrado a estructura canónica).

## Intención (3-5 líneas)
Re-verify Fase 1 (2026-11-02 audit-update: 33→0 vulns) on the current tree without changing deps. Confirm `pnpm audit` is clean, map the four floored transitives to resolved versions, and confirm `pnpm outdated` shows only excluded majors/holds. Evidence goes to DAM-405 as accepted-risk note.

## Dentro / fuera
- Inside: `pnpm audit`, `pnpm why undici fast-uri source-map-js @vitest/mocker`, `pnpm outdated`, resolved-version check vs floors, Linear annotation.
- Outside: any `pnpm up`, workspace/lock edits, `src/` changes, Docker/infra (DAM-407), secrets, push/commit. No `audit --fix`.

## Enfoque
Read-only verification against locked resolutions. Use node 24.22.1 via volta (shell default is node 22). Compare audit + outdated output to Fase 1 baselines (`scope.md`, mem #189, `plan.md` 2026-11-02). Any new advisory = BLOCKED, new plan — not a silent fix.

## Glosario (nombres nuevos fijados aquí, no en build)
- Fase 1 baseline = 33→0 vulns + floors undici ^7.29.1 / fast-uri >=4.2.3 <5.0.0 / source-map-js >=1.2.2 <2.0.0 on vitest 4.1.12.
- Clean = `pnpm audit` exit 0 + `No known vulnerabilities found`.
- Accepted-risk = majors/holds excluded in Fase 1 (DAM-409..416), documented not fixed.

## Ficheros: crear / modificar / eliminar (con firmas)
- Crear: none (this plan writes no repo files).
- Modificar: none. `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `src/**`, `Dockerfile`, `nginx.conf` untouched.
- External only: DAM-405 comment with audit/outdated evidence (via Linear, not repo).

## Tareas T1..Tn + evidencia exigible (comando + exit)
- T1 — Baseline env: `volta run --node 24.22.1 node --version && pnpm --version` → node 24.x, pnpm 11.x, exit 0.
- T2 — SCA clean: `volta run --node 24.22.1 pnpm audit` → exit 0 + `No known vulnerabilities found`. Save stdout to `.agents/.state/` (gitignored, not committed).
- T3 — Floors resolved: `volta run --node 24.22.1 pnpm why undici fast-uri source-map-js @vitest/mocker` → undici 7.29.1+, fast-uri 4.2.3+, source-map-js 1.2.2+, exit 0. Record resolved versions.
- T4 — Outdated scope check: `volta run --node 24.22.1 pnpm outdated` → only DAM-409..416 majors/holds (vitest 5, jsdom 30, TS 7, types/node 26, commitlint 21, jest-dom 7, lint-staged 17, fluent 9.75, react-motion hold). Any other entry = BLOCKED.
- T5 — Annotate DAM-405 with T2–T4 evidence + accepted-risk list → `get_issue DAM-405` shows comment/updated description.

## Riesgos
- Node 22 default shell invalidates evidence → volta pin in every command.
- `resolutionMode: highest` drift since 2026-11-02 could surface new transitive advisories → T2 fails → stop, report, no auto-fix.
- Stale Dependabot branches look vulnerable while lock is clean → only lock evidence counts.
- AGENTS.md gates: dep/infra edits need explicit approval — this plan requests none, so no G3/G4 trigger.

## Rollback
No repo writes planned, nothing to roll back. On T2/T4 failure: abort, paste outputs into DAM-405, open follow-up (new scope) instead of fixing inline.
