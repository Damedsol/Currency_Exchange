# Review — digests Docker + nginx a stable (PASA)

## Higiene
- Diff 2 fichs / 4 líneas (`Dockerfile` 3 FROM, `dockerfile.test.ts` 1 regex). Sin lógica, sin secretos ni `.env`, pins acotados a digest exacto. PASA.

## Tests
- Test modificado `dockerfile.test.ts:29` (`:alpine` → `:stable-alpine`): KEEP (alineado al nuevo tag, formato digest intacto).
- Full suite: 36 fichs / 367 tests verdes. Nada que REMOVE.

## Tareas → evidencia → estado
| Tarea | Evidencia (comando + exit) | Estado |
|---|---|---|
| Node digest ×2 (`8a32c8cf…`) | `grep -n sha256: Dockerfile` exit 0 (líneas 5, 45) | ✅ |
| nginx `stable-alpine@f5116ed4…` | `grep` exit 0 (línea 74); `docker run --rm cex:prod` → `nginx/1.30.6` | ✅ |
| Contract tests | `pnpm vitest run src/config/dockerfile.test.ts src/config/nginx.test.ts` exit 0 (10/10) | ✅ |
| Build builder | `docker build --target builder -t cex:builder` exit 0 (43.6s) | ✅ |
| Build production | `docker build --target production -t cex:prod` exit 0 | ✅ |
| Suite completa | `pnpm test` exit 0 (367/367) | ✅ |

## Seguridad
- Bases oficiales y frescas (node 24.22.2 LTS-mantenimiento, nginx 1.30.6 estable, octubre 2026). Supply-chain con digest-pin intacto. Sin BLOQUEADO. Nota: `npm install -g pnpm` sigue sin pin (fuera de alcance, vigilar).

## Veredicto
**PASA** — listo para `scribe` (commit con confirmación) cuando lo pidas.
