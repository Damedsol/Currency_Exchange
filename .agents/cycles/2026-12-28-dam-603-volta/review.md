# Review — DAM-603 Volta + Node LTS + pnpm

Rama revisada: `feature/pin-volta-node-lts-and-pnpm` (renombrada desde `feature/dam-603-fijar-volta-con-node-lts-y-pnpm-en-currency`, SHA intacto `463691a`).

## Tareas → evidencia (comando + exit)

Todas las mediciones con `V="volta run --node 24.24.0 --"` sobre árbol limpio en la rama renombrada.

| Verificación | Comando | Exit | Estado |
|---|---|---|---|
| Toolchain activo | `$V pnpm exec node -v` | 0 (`v24.24.0`) | ✅ |
| Lockfile congelado | `$V pnpm install --frozen-lockfile` | 0 | ✅ |
| Lint + nombres | `$V pnpm lint` | 0 | ✅ |
| Formato (touched) | `$V pnpm exec biome check --linter-enabled=false package.json src/config/toolchain.test.ts` | 0 | ✅ |
| Tipos | `$V pnpm typecheck` | 0 | ✅ |
| Suite unitaria | `$V pnpm test` | 0 (38 ficheros / 376 tests) | ✅ |
| Build | `$V pnpm build` | 0 | ✅ |
| Whitespace diff | `git diff --check` | 0 (salida vacía) | ✅ |
| CJK en `.md` nuevos | `grep -P '[\x{4e00}-\x{9fff}]' scope.md history.md` | 1 (sin coincidencias) | ✅ |
| SCA | `$V pnpm audit` | 126 (3 vulns preexistentes) | ⚠️ fuera de alcance |

`pnpm audit` reporta parse5 (GHSA-wp8c-jm64-5g84), es-toolkit (GHSA-mc5p-3gj7-h877) y semver (GHSA-rfgr-cjwv-66j6). El diff del lockfile tiene **0 líneas eliminadas** y solo añade `packageManagerDependencies` + `@pnpm/exe.*@12.31.0`: ninguna resolución de dependencia de aplicación cambió, por lo que las 3 alertas son preexistentes y corresponden a DAM-467.

## Tests: KEEP / REMOVE

- `src/config/toolchain.test.ts` (4 tests) — **KEEP ×4**. Contrato de pin Volta, `packageManager`, `engines` + Dockerfile, y alineación de `.nvmrc`/docs.
- Letalidad: RED histórico registrado en build (4/4 fail antes del pin) y mutación independiente en scratch (`/home/david/.hermes/cache/scratch/linear-ce/mutant`, `volta.node` mutado a `24.22.1`): `vitest run src/config/toolchain.test.ts` → exit 1, `1 failed | 3 passed (4)`, `AssertionError: expected '24.22.1' to be '24.24.0'`. El test detecta deriva real.
- **REMOVE: 0**.

## Batería adversarial (H-n)

- **H-1 (drift del pin)**: mutación de `volta.node` en copia scratch → detectada por aserción (exit 1). Sin rotura viva.
- **H-2 (lockfile omitido)**: con `package.json` declarando `packageManager: pnpm@12.31.0` y el lockfile de `HEAD`, `pnpm install --frozen-lockfile` → `ERR_PNPM_FROZEN_LOCKFILE_WITH_OUTDATED_LOCKFILE` (exit 1). Confirma que `packageManagerDependencies` en el lockfile es obligatorio, no ruido.
- **H-3 (incompatibilidad Docker/engines)**: `engines.node` permanece `>=24.0.0` para no romper el builder `node:24-alpine@sha256:8a32c8cf…`; `engines.pnpm >=12.31.0` cabe en `ARG PNPM_VERSION=12`. Verificado por `src/config/toolchain.test.ts` + `src/config/dockerfile.test.ts` dentro de la suite (376/376).

## Hallazgos / observaciones

- **O-1 (criterio 2, no bloqueante con salvedad documentada)**: `volta list` confirma `node@24.24.0` y `pnpm@12.31.0` activos al entrar en el repo (`node -v` = `v24.24.0`), pero `pnpm exec` elimina `~/.volta/bin` del PATH (shim de Volta): en este host resuelve un Node 26.15.1 inyectado por Hermes y en shell limpio falla con `Command node not found`. Bajo `volta run --node 24.24.0 -- pnpm exec node -v` devuelve `v24.24.0`. Limitación inherente de Volta + `pnpm exec`, no del pin; queda registrada en la issue y en `history.md`.
- **O-2**: no existe script literal `qa` en `package.json` (DAM-612 lo añadirá); se verificaron los gates equivalentes del repo.

## Alcance

`463691a` toca 7 ficheros: `package.json`, `pnpm-lock.yaml`, `README.md`, `AGENTS.md`, `src/config/toolchain.test.ts`, `.agents/cycles/2026-12-28-dam-603-volta/scope.md`, `.agents/context/history.md`. Sin cambios en `Dockerfile`, `nginx.conf`, `.env*`, `catalog:` ni dependencias de aplicación. Sin secretos ni dumps.

Evidencia index-mcp: `search_content` con `project: projects-github-currencyexchange` devuelve `package.json:13`, `README.md:61` y el acta del ciclo (29 coincidencias para `volta`), contrastado con lectura directa de los ficheros.

## Veredicto: PASA

Cubre: acta del ciclo, implementación, suite y gates bloqueantes, letalidad del test nuevo y batería adversarial. Queda fuera: `pnpm audit` (3 vulns preexistentes, DAM-467) y la salvedad O-1 del shim de Volta. H2 verificado por el humano al ordenar «pasa el reviewer y cierra DAM-603».

## Pendientes

- Ninguno bloqueante para DAM-603.
- DAM-467: 3 vulnerabilidades preexistentes (parse5, es-toolkit, semver).
- DAM-612: script `qa`, hooks y CI canónicos.
