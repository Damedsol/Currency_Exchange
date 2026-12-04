# Scope — auditoría + actualización a última versión (CVE/GHSA)

**Petición:** Audita este proyecto y actualiza a la última versión usando CVE y GHS (= GHSA / GitHub Security Advisories).
**Fecha:** 2026-11-02 | **Ciclo:** `.agents/cycles/2026-11-02-audit-update/`

## Foco
- SCA actual: `pnpm audit` reporta **33 vulnerabilidades (6 low / 19 moderate / 8 high)**. No cumple baseline de 0 vulns (`project.md`).
- Alta visibles: `undici` 7.x <7.29.1 (GHSA-rfgv-xxqx-mfg5 DoS WS, GHSA-w293-vg96-wgc3 TLS bypass vía BalancedPool), `source-map-js` <1.2.2 (GHSA-68fv-2mgg-jv7q DoS), `vite` 8.3.0–8.3.2 (launch-editor), `fast-uri` <4.2.3 (GHSA-xhq7-xmqj-769h, GHSA-333x-w4r6-6crp).
- Stack: pnpm 11 catalogs (`pnpm-workspace.yaml`), Vite 8, React 19, TS 6, Vitest 4, jsdom 29, Fluent UI v9. Overrides de seguridad ya acotadas por major.
- Pins delicados conocidos: `@fluentui/react-components 9.74.1` (hold por react-tabster/tabster), `@fluentui/react-motion 9.15.0` (jsdom 29), `undici ^7.29.0` (jsdom 29 declara ^7.25; 8.x rompe), `nanoid 3.x`, `js-yaml 4.x`, `postcss 8.x`, `yaml 2.x`.

## Dentro de alcance
- `pnpm audit` + `pnpm why` por cada GHSA/CVE, mapeo a catalog vs transitivo.
- Bump de catalog a últimas versiones compatibles (minor/patch primero; majors solo con justificación + tests verdes).
- Revisión de `overrides` y `dependabot.yml` (ignores de undici/nanoid/react-motion).
- Revisión supply-chain: digest-pins Dockerfile, nginx base, `minimumReleaseAge`, contract tests en `src/config/`.
- Verificación: `pnpm install`, `test`, `typecheck`, `lint`, `build`.

## Fuera de alcance
- Cambios de código src/ salvo que un major lo exija (eso sería plan aparte).
- Rotación de secretos, `.env` reales, push/commit sin confirmación.
- `pnpm audit --fix` ciego o `update --latest` sin acotar por major.

## Riesgos visibles
- `resolutionMode: highest` + rangos `^` pueden saltar de major (precedente js-yaml 4→5); cada rango debe quedar acotado.
- Subir `undici→8.x`, `jsdom→30`, `vite→9/major`, `vitest→5`, `TS→7` rompe compatibilidad (dependabot ya ignora undici 8, react-motion ≥9.16).
- Fluent hold: subir `@fluentui/react-components` a 9.74.7+ reintroduce el SyntaxError de tabster bajo vitest.
- Requiere aprobación humana explícita (AGENTS.md) antes de tocar deps e infra/Docker. Sin APROBADO no hay build.

## Sinónimos dominio
- CVE ≈ GHSA (advisory). "Última versión" = última compatible dentro del major salvo major aprobado. "GHS" = GitHub Security Advisories.
