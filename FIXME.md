# FIXME — currencyExchange (frontend-prod)

Fuente: `/projects/Github/vps-infra/logs/2026/11/27/logs-2026-11-27-2{1,2,3}.tar.gz` → `logs-2026-11-27-23-11.json`, servicio `frontend-prod` (14 entradas). Revisado 2026-11-28. Stack: `vps-infra/docker/stacks/08-apps-currency-exchange/stack.yml` (`currency-exchange:v2.3.0`, `private_services`).

## 1. [CRÍTICO] `POST /api` y `OPTIONS /` → 403 `access forbidden by rule`
- Evidencia:
  - `2026-11-27 13:40:29 [error] 32#32: *990 access forbidden by rule, client: 172.19.0.8, server: localhost, request: "POST /api HTTP/1.1", host: "currencyexchange.damedsol.dev"`
  - `2026-11-27 13:40:39 [error] 31#31: *1001 access forbidden by rule, client: 172.19.0.8, request: "OPTIONS / HTTP/1.1"`
- Qué ocurre: el front no puede llamar a su API; app inservible.
- Causa probable: `nginx.conf` solo tiene `location / { try_files $uri /index.html; }`, sin `location /api/` que proxee al backend. Un POST a contenido estático nginx lo deniega. Verificar además Access List en NPM para ese host (podría bloquear OPTIONS/POST).
- Solución (ref `nginx.conf`, `vite.config.ts`, `stack.yml`):
  1. Confirmar backend esperado: `grep -rn "/api" src | head`.
  2. Añadir en `nginx.conf`: `location /api/ { proxy_pass http://<backend>:<puerto>/; }`.
  3. Rebuild imagen, redesplegar stack 08, probar: `curl -i -X POST https://currencyexchange.damedsol.dev/api/...` y preflight OPTIONS.

## 2. [ALTO] 404 `/assets/assets/*.js` (doble prefijo)
- Evidencia (08:58:16, 5 ficheros): `GET /assets/assets/HistoryPanel-DtZWNsmj.js`, `rolldown-runtime-CbXtAM7H.js`, `react-dom-DmTBvOfB.js`, `fluent-BXLQdA83.js`, `react-s0J0QKJX.js` → `open() "/usr/share/nginx/html/assets/assets/..." failed (2: No such file or directory)`.
- Qué ocurre: chunks JS no cargan → pantalla rota tras deploy.
- Causa probable: HTML compilado con `base: '/assets/'` + rutas vite `assets/...`. `vite.config.ts` no fija `base: '/'`; `dist/assets/` existe sin subcarpeta `assets/`; `index.html` tiene preloads a `/assets/fonts/...`.
- Solución: fijar `base: '/'` en `vite.config.ts`, `pnpm build`, comprobar que `dist/index.html` no contiene `assets/assets`, rebuild + redespliegue.

## Descartado (ruido, sin acción)
- `GET /webpack.mix.js, /protractor.conf.js, /karma.conf.js, /Gruntfile.js, /env.test.js` (03:32:06): barrido de bots fingerprinting. El 404 es la respuesta correcta.

## Acciones pendientes
- [ ] Parchar `nginx.conf` (/api) + `vite.config.ts` (base) en un solo rebuild.
- [ ] Revisar Access List / advanced config NPM para `currencyexchange.damedsol.dev`.
- [ ] Verificar tras deploy con túnel SSH + `curl -i`.
