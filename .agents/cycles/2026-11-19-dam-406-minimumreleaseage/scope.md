# Scope — DAM-406 Consolidar minimumReleaseAge 2 días

## Petición (literal del humano)
- Chat: "continua con la siguiente tarea marcala como in progress y sigue"
- Linear DAM-406 (Todo → In Progress 2026-11-19, Medium, due 2026-11-20): "Consolidar `pnpm-workspace.yaml:20` en `2880 # 2 days (2*24*60 min)` (antes 7200 = 5 días). Unidad pnpm en minutos, coherente con `resolutionMode: highest`. Ref: ciclo audit-update plan/review PASA. Objetivo: Delay supply-chain de 2 días activo y verificado."

## Foco (evidencia: ficheros, símbolos, cifras)
- Linear: DAM-406 uuid 04b2d8bc-bee6-438e-a5ab-1e287ef2d361, status In Progress (started 2026-11-19T18:27:48Z), segunda Todo por createdAt tras DAM-405 (Done). Cero In Progress previos — invariante secuencial OK.
- `pnpm-workspace.yaml:20` = `minimumReleaseAge: 2880 # 2 days (2*24*60 min)` — el valor objetivo YA está en el árbol (viene de Fase 1, ciclo 2026-11-02-audit-update).
- `volta run --node 24.22.1 pnpm config get minimumReleaseAge` → `2880`, exit 0 (verificado en scope).
- `grep -n minimumReleaseAge pnpm-workspace.yaml` → línea 20, 2880 (verificado en scope).
- Pendiente de verificar en build: `pnpm install --lockfile-only` exit 0 y sin diff inesperado en el lockfile.

## Dentro de alcance
- Confirmar el valor 2880 declarado, efectivo (config get) y operativo (install --lockfile-only exit 0).
- Anotar evidencia en DAM-406 y cerrar a Done tras review PASA.
- Cero ediciones previstas: si el valor ya es correcto, el ciclo es verificación pura como DAM-405.

## Fuera de alcance
- Cambiar el valor (7200↔2880 ya decidido en Fase 1), tocar catálogo/overrides/lock a mano, `src/`, Docker/infra (DAM-407), secretos, push.
- Majors/holds (DAM-409..416) y puerta verde completa (DAM-408).

## Riesgos visibles (deps, auth, BD, API, infra)
- `pnpm install --lockfile-only` reescribe el lockfile: si genera diff no relacionado → BLOCKED, no commitear lock a ciegas.
- Shell trae node 22, proyecto exige >=24 → toda evidencia con volta 24.22.1.
- Unidad pnpm en minutos: 2880 = 2 días (2*24*60); documentado inline en el propio yaml.

## Sinónimos y vocabulario fijado
- minimumReleaseAge = delay supply-chain en minutos antes de resolver versiones recién publicadas.
- Consolidar = dejar constancia verificada del valor, no cambiarlo.
- Fase 1 = ciclo 2026-11-02-audit-update (7200→2880).
