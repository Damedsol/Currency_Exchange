# Plan — digests Docker + nginx a stable (APROBADO 2026-11-02)

## Intención
Refrescar pins Docker a últimas estables: node 24-alpine (v24.22.2) + nginx stable-alpine (1.30.6).

## Dentro / Fuera
- Dentro: 3 líneas FROM en `Dockerfile`, regex en `src/config/dockerfile.test.ts`, verificación (grep, vitest config, docker build builder+production).
- Fuera: salto node 26, pin pnpm, compose/nginx.conf/src, push/deploy.

## Vocabulario
- Pin = `tag@digest`. Estable = `24-alpine` (mantenimiento LTS) + `stable-alpine` (nginx 1.30.x).

## Diseño
- `Dockerfile:5,45`: `node:${NODE_VERSION}@sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85` (development, builder).
- `Dockerfile:72`: `nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03` (production).
- `src/config/dockerfile.test.ts:29`: regex `:alpine@` → `:stable-alpine@`.

## Verificación
- `grep -n sha256: Dockerfile` exit 0; `pnpm vitest run src/config/dockerfile.test.ts src/config/nginx.test.ts` exit 0; `docker build --target builder/production` exit 0.
