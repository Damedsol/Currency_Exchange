# Scope — actualizar imágenes Docker a últimas estables

**Petición:** Actualiza también las imágenes de docker a las últimas versiones estables de las imágenes.
**Fecha:** 2026-11-02 | **Ciclo:** `.agents/cycles/2026-11-02-docker-images/`

## Foco
- `Dockerfile` pinnea por digest (contract tests en `src/config/dockerfile.test.ts` lo exigen):
  - `node:${NODE_VERSION}` (`ARG NODE_VERSION=24-alpine`) development + builder: actual `sha256:50c8e8ca…` (antiguo).
  - `nginxinc/nginx-unprivileged:alpine` production (= mainline 1.31.7): actual `sha256:2ddec616…` (antiguo).
- Últimas estables verificadas hoy vía `docker buildx imagetools inspect` + ejecución real:
  - `node:24-alpine` → `sha256:8a32c8cf649a49915a66e81e7a609223c708d0adabf288ee3f4077d765542f85` (node v24.22.2, npm 11.19.1, alpine 3.24.3; LTS Krypton en mantenimiento; activa global = 26 Lithium, fuera de alcance).
  - `nginxinc/nginx-unprivileged:stable-alpine` → `sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03` (nginx 1.30.6 estable, alpine 3.24.2; verificado con `docker run`). Decisión (a): se cambia de tag `alpine` (mainline 1.31.7) a `stable-alpine` (estable 1.30.x).
- Se mantiene tag `24-alpine` (coherente con `.nvmrc`=24 y `engines node>=24`); node solo refresca digest. nginx cambia tag + digest.

## Dentro de alcance
- Refrescar los 2 digests node en `Dockerfile` (development + builder) y migrar nginx `alpine` → `stable-alpine` con su digest.
- Actualizar `src/config/dockerfile.test.ts` (el regex exige literalmente `:alpine@`; debe aceptar `stable-alpine`).
- Verificación: contract tests `dockerfile.test.ts` + `nginx.test.ts`, `docker build` de las 3 stages (o al menos `builder`+`production`), `pnpm test src/config/`.

## Fuera de alcance
- Saltar a node 25/26 o alpine distinto (rompe `.nvmrc`/engines; sería plan aparte).
- Fijar versión de pnpm (`npm install -g pnpm` sin pin en Dockerfile) — se anota como mejora opcional, no se toca.
- Cambios en `docker-compose.yml`, `nginx.conf`, app `src/`.
- `push` de imágenes o deploy.

## Riesgos visibles
- Infra/Docker: requiere aprobación explícita (AGENTS.md) antes de modificar `Dockerfile`.
- Nouveau digest = rebuild completo; si el registro muta el tag flotante, el digest index puede resolver a alpine 3.24 con node 24.22.x (esperado, compatible).
- `npm install -g pnpm` sin versión puede instalar pnpm 13 en build fresco (hoy lock es v9/pnpm 11-12); no se toca en este ciclo pero vigilar el build.

## Sinónimos dominio
- "Última estable" = último digest del tag estable (`24-alpine` LTS, `nginx-unprivileged:alpine`), no `latest` flotante sin pin.
