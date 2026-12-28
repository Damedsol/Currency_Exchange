# Scope — DAM-603 Volta + Node LTS + pnpm

## Petición (literal del humano)
"Revisa las tareas de este proyecto en linear y ataca a la que siga, creando una rama y marcando la tarea acorde al flujo"

Lectura aplicada: siguiente tarea = `Todo` del proyecto Currency Exchange por `dueDate` ascendente y `createdAt` como desempate (sin `blockedBy` ni cadena de dependencias en `.agents/context/history.md`), resultando DAM-603 (due 2027-01-04, Cycle 6); DAM-467 ya estaba en `In Progress` y DAM-612 vence el 2027-03-29. Orden explícito del humano de abrir rama y avanzar el estado: se mueve DAM-603 a `In Progress` con WIP=1 temporalmente en 2 por instrucción directa, sin degradar DAM-467.

## Foco (evidencia)
- `package.json:55-59` — `engineStrict: true`, `engines.node >=24.0.0`, `engines.pnpm >=11.0.0`; sin `volta` ni `packageManager`.
- `.nvmrc:1` — `24`; `README.md:61` — "Node.js (v24 or higher) and PNPM (v11 or higher)"; `AGENTS.md:15` — "Node.js >= 24 and pnpm >= 11".
- `Dockerfile:2-3,6,47` — `NODE_VERSION=24-alpine` con digest `sha256:8a32c8cf…`, `PNPM_VERSION=12`, `pnpm install --frozen-lockfile` en builder; `src/config/dockerfile.test.ts` fija ese pin.
- `pnpm-workspace.yaml:12` — `engineStrict: true`.
- Fuentes oficiales consultadas 2026-12-28: `https://nodejs.org/dist/index.json` → `v24.24.0` (Krypton, LTS) y `v26.15.1` (Lithium, LTS); `https://registry.npmjs.org/pnpm/latest` → `12.31.0`.
- Criterios de la issue DAM-603: declarar `volta`, `packageManager` y `engines` coherentes con la política de última estable/LTS y verificar `pnpm install --frozen-lockfile` + gate `qa` con el gestor activo; **NO incluye** migrar código a otra versión de Node ni actualizar dependencias de aplicación.

## Dentro de alcance
- Fijar `volta.node` en la última LTS de la línea 24 ya vigente en el repo (24.24.0) y `volta.pnpm` en la última estable (12.31.0), con `packageManager: "pnpm@12.31.0"` y `engines` coherentes (`node >=24.0.0`, `pnpm >=12.31.0`).
- Alinear documentación de runtime (`README.md`, `AGENTS.md`) con el pin activo.
- Añadir contract test en `src/config/toolchain.test.ts` que fije el contrato de `volta`/`packageManager`/`engines` y la coherencia con Dockerfile y `.nvmrc`.
- Verificar `pnpm install --frozen-lockfile`, `pnpm exec node -v` y gates del repo.

## Fuera de alcance
- Cambiar `Dockerfile`, `nginx.conf` o cualquier infraestructura (requiere aprobación explícita y es competencia de DAM-407/DAM-467).
- Migrar el repo a Node 26 LTS o actualizar `catalog:`/`pnpm-lock.yaml` (excluido por la propia issue y por `AGENTS.md`).
- Crear `.githooks/`, CI o Renovate (DAM-612).

## Casos borde visibles
- `engineStrict: true` en `package.json` y `pnpm-workspace.yaml`: subir `engines.pnpm` por encima de 12 rompería el builder Docker (`npm install -g pnpm@12`), por eso se fija `>=12.31.0` dentro de la línea 12.
- Volta activa `node@26.15.1` (default del host) al no existir pin en `package.json`; tras el cambio debe activar `24.24.0` dentro del repo, y `pnpm exec node -v` debe coincidir.
- Plantilla canónica `web-stack-core` prioriza la última LTS (26.15.1), pero aquí chocaría con el pin de Dockerfile y con el "NO incluye migrar a otra versión de Node" de la issue: se elige la última LTS de la línea 24 para mantener autocontención y evitar modificar infra sin aprobación.

## Alternativas de encuadre descartadas
- Fijar `volta.node: 26.15.1` y `engines.node: >=26`: exige bump del digest de `Dockerfile` a node 26 (guardrail de infra con aprobación explícita) y contradice la exclusión de migración de Node de la issue.
- No declarar `engines` y dejar solo `volta`: inconcoherente con `packageManager` y con la política del stack.

## Riesgos visibles
- Volta en el host no tiene instalado `node@24.24.0` ni `pnpm@12.31.0`; si la descarga falla, se reporta el bloqueo sin falsear la verificación (L×I = 2×3).
- Contract tests de `src/config/` podrían no cubrir el nuevo fichero si el patrón de Vitest excluye rutas: confirmar con `pnpm test` (L×I = 1×2).

## Sinónimos y vocabulario fijado
- "LTS vigente" = última versión LTS de la línea Node 24 soportada por el repo (24.24.0 Krypton), no cambio de major.
- "última estable" = última release estable de pnpm en npm registry (12.31.0).
