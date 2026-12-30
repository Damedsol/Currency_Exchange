# PROJECT — currencyExchange

## Identidad
Repositorio: `/projects/Github/currencyExchange` · integración `develop` · producción `main` ·
Linear `Currency Exchange` · licencia CC BY 4.0 · versión actual `2.5.1` (`package.json`).

## Mapa de `.agents/` (según agents-spec)
- `PROJECT.md` · definición estable (este fichero).
- `HISTORY.md` · log volátil de ciclos cerrados con decisión y SHA/ID (≤200 líneas).
- `cycles/<YYYY-MM-DD-tema>/` · `scope.md`, `analysis.md`, `plan.md`, `review.md`.
- `adr/ADR-<NNN>-<slug>.md` · decisiones inmutables (Nygard, supersede).
- `skills/<nombre>/SKILL.md` · procedimientos locales (`fluent-ui-react`, `modern-linting`).

Gobernanza raíz: `AGENTS.md` (perfil, guardrails y puntero a `agents-spec`).
Gate determinista: `/projects/Gitea/IA/mcp/index-mcp/bin/agents-structure check <root>`.

## Glosario ubicuo
- **Canon**: `pnpm-workspace.yaml` (`catalog:` + `overrides`), única fuente de versiones y floors.
- **Gates**: `format:check` (Biome), `lint:ci` (Oxlint + check-filenames), `typecheck` (`tsc`), `test` (Vitest), `audit` (`pnpm audit`), `secrets` (`gitleaks`).
- **QA**: `pnpm qa` = `format:check` + `lint:ci` + `typecheck` + `test`; `pre-push` añade `gitleaks` y `pnpm audit`.
- **Overrides de seguridad**: rangos acotados al major con floor ≥ fix de advisory (ADR-004).

## Stack y configuración (verificado)
- **Toolchain:** Node 24.24.0 LTS y pnpm 12.31.0 fijados por Volta (`package.json`: `volta`, `packageManager`, `engines`). `resolutionMode: highest`, `minimumReleaseAge: 2880`, `blockExoticSubdeps: true`.
- **UI:** React 19.3.1 + TypeScript 7.0.2 (estricto) + Fluent UI React Components 9.75.3 (`FluentProvider`, `makeStyles` Griffel) + Vite 8.4.1 (chunking manual react/react-dom/fluent, HMR polling para Docker).
- **Calidad:** Oxlint 1.96.0 + Biome 2.6.9 (tabs, ancho 2, 80 cols, comillas dobles) + `scripts/check-filenames.mjs`; sin ESLint ni Prettier. Vitest 5.1.2 + Testing Library + jsdom 30.1.3 (38 ficheros / 376 tests) y Playwright 1.65.2 (E2E).
- **Hooks:** `.githooks/` (`core.hooksPath=.githooks`, activado por `sh .githooks/setup.sh` vía `prepare`); pre-commit formatea staged y re-añade al índice; pre-push exige `gitleaks` + `pnpm qa` + `pnpm audit`; commit-msg combina regex canónica y commitlint. Sin CI/CD en GitHub.
- **Docker:** multi-stage `development` (Vite HMR), `builder` (frozen install + build) y `production` (`nginxinc/nginx-unprivileged:alpine` con digest, `USER nginx`, puerto 8080).

## Arquitectura (capas)
- `src/components/` · componentes React (`PascalCase.tsx`, 14 subdirectorios).
- `src/services/` · lógica de negocio (`FreeCurrency.ts`, `LocalStorage.ts`).
- `src/hooks/` · `useApiKey`, `useConversion`, `useTheme`.
- `src/theme/` · `neonTheme.ts` (BrandVariants + tokens, 58 entradas).
- `src/config/` · contract tests (nginx, Dockerfile, favicon, dependabot, overrides, toolchain).
- `src/styles/` · `main.css` + `globalStyles.ts`; `e2e/` · Playwright.
- `docs/` · documentación de producto (docker-usage, specs e informes migrados).

## Decisiones estratégicas
- **Rust tooling exclusivity:** prohibidos ESLint y Prettier; solo Oxlint + Biome + check-filenames.
- **No CI/CD en GitHub:** los gates viven en `.githooks/` y se ejecutan en local (orden explícita del humano, 2026-12-29).
- **Producción segura:** non-root (`ADR-001`), imágenes con digest, `server_tokens off`, CSP por cabecera, HSTS, gzip.
- **Integridad financiera:** `getCurrencyRate()` calcula cross-rates vía `calculateRate()` también con caché en memoria.
- **Persistencia local:** API key y conversiones en el navegador; API key por cabecera HTTP (nunca query param).
- **SCA a 0:** `pnpm audit` full y `--prod` y OSV sin advisories; `overrides` acotados por major (ADR-004).
- **Memoria canónica:** `.agents/PROJECT.md` + `.agents/HISTORY.md` + `adr/` (ADR-006 sustituye ADR-002).

## Comandos verificables
- `sh .githooks/setup.sh` · activa `core.hooksPath=.githooks` (idempotente fuera de git).
- `pnpm install --frozen-lockfile` · instalación reproducible.
- `pnpm qa` · `format:check` + `lint:ci` + `typecheck` + `test`.
- `pnpm audit` y `node scripts/scan-advisories.mjs` · auditoría npm y barrido OSV del lockfile.
- `gitleaks detect --source . --redact` · gate de secretos (obligatorio en pre-push).
- `agents-structure check /projects/Github/currencyExchange` · gate de estructura `.agents/`.

## Ficheros relevantes
- `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` · manifiesto, canon y resoluciones.
- `Dockerfile`, `nginx.conf`, `.github/dependabot.yml`, `renovate.json` · infra y actualizaciones.
- `.githooks/`, `.gitleaksignore`, `.commitlintrc.json` · hooks, excepciones de fixtures y commits.
- `README.md`, `docs/docker-usage.md` · documentación de producto.
- `src/theme/neonTheme.ts`, `src/services/FreeCurrency.ts`, `src/App.tsx`, `src/types/index.ts`.

## Constraints
- Nunca reinstalar ESLint ni Prettier; nunca commitear `.env` real (solo `.env.example`).
- Aprobación humana explícita antes de editar `.env*`, instalar/actualizar dependencias (`pnpm add/rm` o retirar `husky`) o tocar Docker/infra.
- Abortar tras 3 fallos consecutivos de una tarea automatizada y reportar.
- `.agents/` bajo whitelist cerrada (`agents-spec`): sin `context/`, `docs/`, `.state/`, `checkpoint.yml` ni `project_manifest.yaml`.
