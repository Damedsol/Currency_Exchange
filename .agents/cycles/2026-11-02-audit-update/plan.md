# Plan — bump completo CVE/GHSA Fase 1 (APROBADO 2026-11-02)

## Intención
Cerrar las 33 vulns con bumps dentro del mismo major + floors transitivos. Majors excluidos.

## Dentro / Fuera
- Dentro: 8 entradas catalog Fase 1, floors overrides (undici/fast-uri), regenerar lock, re-auditar, suite verde.
- Fuera: majors (vitest 5, jsdom 30, TS 7, types/node 26, commitlint 21, jest-dom 7, lint-staged 17, fluent 9.75), cambios src/, secretos, push.

## Vocabulario
- Fase 1 = último patch/minor dentro del major declarado. Floor = mínimo de seguridad en overrides acotado por `<next-major`.

## Diseño
- `pnpm-workspace.yaml` catalog: react-icons ^2.0.345, user-event ^14.6.8, plugin-react ^6.1.2, react/react-dom ^19.3.1, vite ^8.3.5, biome ^2.6.4, playwright/@playwright ^1.64.1, oxlint ^1.90.0.
- overrides: `undici ^7.29.1`, `fast-uri >=4.2.3 <5.0.0` (+ source-map-js si `pnpm why` lo exige).
- Regenerar `pnpm-lock.yaml` con `pnpm install --frozen-lockfile=false`.

## Verificación
- `pnpm install` exit 0; `pnpm audit` objetivo 0 (o resto documentado); `pnpm outdated` sin Fase 1 pendiente; `pnpm test`, `tsc --noEmit`, `oxlint`, `check-filenames`, `build` exit 0.
