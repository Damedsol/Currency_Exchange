# HISTORY — currencyExchange

> Definición estable en `.agents/PROJECT.md` · reglas: `agents-spec`.
> Regla de compresión: ciclos recientes detallados; historia anterior consolidada (≤200 líneas).

## Cambios recientes

### 2026-12-30 — Release 2.5.1 (patch)
- `git flow release start/finish 2.5.1`: bump `package.json` 2.5.0 → 2.5.1 (`4c0edac`), tag `v2.5.1`, merges a `main` + `develop`; README badge y sección de release y `.agents/PROJECT.md` alineados.
- Corrección incluida: `Dockerfile` copia `.githooks/setup.sh` en la capa de dependencias para que `prepare` funcione en los builds Docker; bundle `currency-exchange-2.5.1-images.tar` regenerado.

### 2026-12-30 — Docker prepare fix y bundle 2.5.0
- `Dockerfile`: copia `.githooks/setup.sh` antes de `pnpm install` en `development` y `builder` para que el script `prepare` funcione en la capa de dependencias.
- Gates verdes: `qa` (376 tests), `build`, `audit` y `secrets`; imagen `currency-exchange:v2.5.0` verificada y exportada como `currency-exchange-2.5.0-images.tar`.

### 2026-12-29 — Release 2.5.0 (minor) y migración de `.agents/`
- `git flow release start/finish 2.5.0`: bump `package.json` 2.4.2 → 2.5.0, tag `v2.5.0`, merges a `main` + `develop`, documentación alineada (README badge y tabla de stack, `AGENTS.md`, `.agents/PROJECT.md`).
- Migración de `.agents/` a la whitelist canónica (`agents-spec`): `PROJECT.md`, `HISTORY.md`, `adr/ADR-001..006`, `cycles/`, `skills/`. Retirados `context/`, `docs/`, `.state/`, `checkpoint.yml` y `project_manifest.yaml`; ADR-006 sustituye ADR-002 (nueva estructura de memoria).
- `scripts/scan-advisories.mjs` conservado desde `.agents/.state/scan-advisories.mjs` (barrido OSV del lockfile); informes y specs migrados a `docs/`; `linear.md` retirado de dos ciclos antiguos y sus `plan.md` marcados `APROBADO` históricamente. Gate `agents-structure check` en verde.

### 2026-12-29 — Adopción de `.githooks`, gates locales y sin CI/CD en GitHub
- Rama `feature/adopt-stack-hooks-ci-gates` (sin ID de Linear); `core.hooksPath=.githooks` activo vía `sh .githooks/setup.sh` y `"prepare": "sh .githooks/setup.sh"`.
- Migración desde husky: eliminados `.husky/` y `.lintstagedrc.json`; dependencia `husky` retenida en devDependencies pendiente de aprobación para retirarla. Hooks ESM (`type: module`): pre-commit formatea staged y re-añade al índice; pre-push exige `gitleaks` + `pnpm qa` + `pnpm audit`; commit-msg combina regex canónica y commitlint.
- `package.json` unifica `format:check` (`biome format src e2e`), `lint:ci`, `qa`, `secrets`; `oxlint --type-aware` no disponible sin `oxlint-tsgolint`. `renovate.json` semanal de npm sin prereleases; sin workflows de CI en GitHub por orden explícita (commit `54e031b` retiró `qa.yml`).
- `.gitleaksignore` con 6 fingerprints de fixtures sintéticos; `gitleaks 8.30.1` instalado en `~/.local/bin`.
- Corrección `13d06ee`: `core.filemode=false` había cometido los hooks como `100644`; `git update-index --chmod=+x` los dejó `100755` para que funcionen en checkout limpio.
- Gates: pre-commit 0, commit-msg válido/inválido 0/1, pre-push 0, gitleaks detect 0, `pnpm qa` 0 (376/376 tests), `pnpm audit` 0. Commits: `ac74ca1`, `e1bf1a0`, `54e031b`, `13d06ee`.

### 2026-12-29 — Floors de overrides para tres advisories dev
- Rama `feature/security-override-floors` (sin ID); ADR-004 aplicado en `pnpm-workspace.yaml`: `semver >=7.8.6 <8.0.0`, `parse5 >=8.1.1 <9.0.0`, `es-toolkit >=1.53.1 <2.0.0`; lockfile resuelve 7.8.6 / 8.1.1 / 1.54.0 (GHSA-rfgr-cjwv-66j6, GHSA-wp8c-jm64-5g84, GHSA-mc5p-3gj7-h877).
- `src/config/overrides.test.ts` ampliado con los floors. `pnpm audit` full y `--prod` 0; OSV 370/370 sin advisories; 376/376 tests. Commits: `548ca99`, `d24ea77`, merge `a913af6`.

### 2026-12-28 — Fijar Volta con Node 24 LTS y pnpm 12.31.0
- `volta { node: 24.24.0, pnpm: 12.31.0 }`, `packageManager: pnpm@12.31.0`, `engines.pnpm >=12.31.0`; lockfile con `packageManagerDependencies`; contract test `src/config/toolchain.test.ts` (4 tests).
- Lección: `pnpm exec` elimina `~/.volta/bin` del PATH; el shim de Volta 2.0.2 falla en este host (`Exec format error`), así que los gates se ejecutaron con el pnpm 12.31.0 funcional antepuesto en PATH. Merge `3bdc479`.

### 2026-12-04 — Release 2.4.0 y barrido de majors (409→416)
- 9 minors, TS 7, Vitest 5, jsdom 30 + undici 8, Fluent 9.75, jest-dom 7, lint-staged 17, commitlint 21, OG/Twitter, dependabot-docker, pnpm pin 12, `minimumReleaseAge` 2d. `git flow release finish 2.4.0` (tag `v2.4.0`).
- Criterio LTS: Node se queda en 24-LTS (Docker, `.nvmrc`, Volta) aunque 26 corre la suite. Majors retenidos tras evaluación: jest-dom 8, @types/node 26, jsdom 31.

### 2026-11-19 — Verificaciones SCA y minimumReleaseAge
- DAM-405: `pnpm audit` 0 tras Fase 1, floors verificados, sin cambios en repo. DAM-406: `minimumReleaseAge: 2880` efectivo. Ciclos `2026-11-19-dam-405-sca-reverify/` y `2026-11-19-dam-406-minimumreleaseage/` (PASA).

## Historia consolidada (2026-05 → 2026-11-02)
- **2026-11-02 Fase 1 CVE + Docker:** `pnpm audit` 33→0 vía overrides (undici 7.29.1, fast-uri 4.2.3, source-map-js 1.2.2, mocker 4.1.12, vite 8.3.5); `minimumReleaseAge` 7200→2880; Dockerfile node 24.22.2@sha256:8a32c8cf… y nginx `stable-alpine@f5116ed4…`; suite 367 tests verdes.
- **2026-09-10 → 2026-09-21:** releases 2.1.2, 2.1.3, 2.2.0, 2.3.0; footer parity; UI Cycle A/B (carga automática de divisas, gating de cálculo, slots fijos) y auditoría de advisories históricos (ADR-004, specs UI-01/UI-02 + ADR-005). Lección: la fuente de verdad de advisories es OSV/GitHub Advisory DB, no solo `pnpm audit`; las ramas `origin/dependabot/*` pueden mantenerse vivas tras estar corregidas.
- **2026-09-10:** consolidación de `.ia/`, `context.md` y skills en `.agents/` (ADR-002, ahora sustituido por ADR-006); `AGENTS.md` como único entrypoint.
- **2026-06 → 2026-08:** tema neon-code (`neonTheme.ts`, WCAG AAA), hooks (`useApiKey`, `useConversion`, `useTheme`), `React.memo`/`useDeferredValue`, `useCurrencies` con caché de 7 días, `scripts/check-filenames.mjs` en lugar de ls-lint, licencia CC BY 4.0, favicon "EX", API key a `sessionStorage`, 95% de cobertura (244 tests).
- **2026-05 → 2026-06:** init del sistema agéntico, refactor Docker con `nginx.conf` endurecido (CSP/HSTS por cabecera, `add_header` no hereda entre niveles de nginx), `.env.example` y `.dockerignore`.
- **Lecciones transversales:** usar Node 24 (LTS) para gates; `exactOptionalPropertyTypes` y `noUncheckedIndexedAccess` exigen tipos explícitos; `minimumReleaseAge` frena parches del día; `pnpm install` no refresca resoluciones existentes (`preferFrozenLockfile`).
