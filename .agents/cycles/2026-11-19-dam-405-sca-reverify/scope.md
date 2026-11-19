# Scope — DAM-405 Re-verificación SCA 0 vulnerabilidades post Fase 1

## Petición (literal del humano)
- Chat: "Revisa linear y marca la siguiente tarea como in progress y empieza scope de esa tarea"
- Linear DAM-405 (Todo → In Progress 2026-11-19, High, due 2026-11-19): "Re-auditar tras Fase 1 (33→0 vulns del 2026-11-02): `pnpm audit`, `pnpm why` undici/fast-uri/source-map-js/mocker, floors `undici ^7.29.1`, `fast-uri >=4.2.3 <5.0.0`, `source-map-js >=1.2.2 <2.0.0`, vitest 4.1.12. Ref: `.agents/cycles/2026-11-02-audit-update/`. Objetivo: Confirmar `No known vulnerabilities found` y documentar majors restantes como riesgo aceptado."

## Foco (evidencia: ficheros, símbolos, cifras)
- Linear: DAM-405 uuid 74a2c22a-6a75-4251-9f36-fb0723c33d86, status In Progress (started 2026-11-19T18:14:06Z), project currencyExchange abf398bc-9cd1-4763-a3ac-c45c82b1a043, team Damesol f3d5bb2c-8252-4ed3-ad73-c89feedeacae. Oldest Todo by createdAt among currencyExchange Todos (DAM-405 18:02:08Z < DAM-406/407/408).
- Prior cycle ref: `.agents/cycles/2026-11-02-audit-update/scope.md` (33 vulns 6 low/19 moderate/8 high), `plan.md` (Fase 1 = bumps within-major + floors), mem session #189 "pnpm audit 33→0, minimumReleaseAge 7200→2880".
- Current `pnpm-workspace.yaml:20` = `minimumReleaseAge: 2880 # 2 days`; catalog holds: react 19.3.1, vite 8.3.5, biome 2.6.4, playwright 1.64.1, oxlint 1.90.0, vitest 4.1.12, jsdom 29.1.0, fluent-components 9.74.1 hold + react-motion 9.15.0 pin.
- Overrides in place: `undici ^7.29.1`, `fast-uri >=4.2.3 <5.0.0`, `source-map-js >=1.2.2 <2.0.0`, `js-yaml ^4.3.2`, `nanoid ^3.3.18`, `picomatch ^4.0.4`, `postcss >=8.5.18 <9.0.0`, `yaml ^2.8.3`.
- Branch: `feature/update-dependencies-security` (untracked session artifacts only, no code drift yet).

## Dentro de alcance
- Re-auditar SCA: `pnpm audit`, `pnpm why` undici / fast-uri / source-map-js / mocker, mapeo catalog vs transitivo.
- Confirmar `pnpm outdated` solo muestra majors/holds excluidos en Fase 1 (vitest 5, jsdom 30, TS 7, types/node 26, commitlint 21, jest-dom 7, lint-staged 17, fluent 9.75).
- Anotar evidencia para el issue (salida audit + outdated + versiones resueltas).
- Solo lectura en scope; sin `pnpm up`, sin edits a `pnpm-workspace.yaml` / lock, sin `src/` changes.

## Fuera de alcance
- Bumps/upgrades (incl. majors DAM-409..416), cambios `src/`, contract tests nuevos salvo que el plan los pida.
- Rotación secretos, `.env` reales, Docker/infra changes (DAM-407), push/commit sin confirmación (AGENTS.md gate).
- `pnpm audit --fix` ciego o `update --latest` sin acotar por major.

## Riesgos visibles (deps, auth, BD, API, infra)
- `resolutionMode: highest` + rangos `^` pueden saltar major (precedente js-yaml 4→5); cualquier bump futuro debe quedar acotado `<next-major`.
- Shell trae node 22, proyecto exige node >=24 (`.nvmrc`=24); usar node 24.22.1 (volta) para install/audit o la evidencia es inválida.
- Holds frágiles: undici 8.x rompe jsdom 29, fluent ≥9.74.7 reintroduce tabster SyntaxError bajo vitest, react-motion ≥9.16 vs jsdom 29.
- Dependabot branches/PRs viejos pueden parecer vulns aunque lockfile esté limpio — comparar contra lock actual, no contra branches.

## Sinónimos y vocabulario fijado
- SCA ≈ `pnpm audit` + OSV/GHSA sweep. Fase 1 = último patch/minor dentro del major + floors transitivos.
- Floor = mínimo de seguridad en overrides, siempre acotado por `<next-major`. "0 vulns" = `No known vulnerabilities found` exit 0.
- GHS = GHSA / GitHub Security Advisories. `minimumReleaseAge 2880` = delay supply-chain 2 días (unidad pnpm = minutos).
