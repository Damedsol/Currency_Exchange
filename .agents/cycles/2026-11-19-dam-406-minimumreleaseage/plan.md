# Plan — DAM-406 Consolidar minimumReleaseAge 2 días (ronda 1/3)

H1 aprobado históricamente por el humano → APROBADO (registro migrado a estructura canónica).

## Intención (3-5 líneas)
Verificar que el delay supply-chain de 2 días está declarado, efectivo y operativo sin cambiar nada. El valor 2880 ya vive en `pnpm-workspace.yaml:20` desde Fase 1; el ciclo confirma declaración (grep), efectividad (config get) y operatividad (install --lockfile-only) y lo anota en DAM-406.

## Dentro / fuera
- Dentro: grep línea 20, `pnpm config get`, `pnpm install --lockfile-only` + `git status` del lockfile, anotación en DAM-406.
- Fuera: editar el valor, catálogo/overrides, `src/`, infra, secretos, push. Sin `pnpm up`.

## Enfoque
Verificación pura en rama `feature/update-dependencies-security` con node 24.22.1 (volta). Si `install --lockfile-only` produce diff en el lockfile → BLOCKED y se reporta, no se commitea lock.

## Glosario (nombres nuevos fijados aquí, no en build)
- Declarado = línea 20 del yaml con 2880. Efectivo = `config get` devuelve 2880. Operativo = install --lockfile-only exit 0 sin diff ajeno.

## Ficheros: crear / modificar / eliminar (con firmas)
- Crear: ninguno en el repo (solo artefactos del ciclo en `.agents/`).
- Modificar: ninguno previsto. `pnpm-lock.yaml` solo se toca si `install --lockfile-only` lo reescribe → entonces BLOCKED, no commit.
- Externo: comentario + transición DAM-406 en Linear.

## Tareas T1..Tn + evidencia exigible (comando + exit)
- T1 — Declarado: `grep -n minimumReleaseAge pnpm-workspace.yaml` → línea 20 con 2880, exit 0. (Ya verde en scope; re-citar en build.)
- T2 — Efectivo: `volta run --node 24.22.1 pnpm config get minimumReleaseAge` → `2880`, exit 0. (Ya verde en scope; re-citar en build.)
- T3 — Operativo: `volta run --node 24.22.1 pnpm install --lockfile-only` → exit 0; `git status --porcelain pnpm-lock.yaml` → sin diff (o diff explicado). Diff inesperado = BLOCKED.
- T4 — Anotar DAM-406 con T1–T3 y criterios marcados → `get_issue DAM-406` muestra comentario.

## Riesgos
- Lock rewrite silencioso (T3 lo detecta vía git status).
- Node 22 por defecto → volta en cada comando.
- `preferFrozenLockfile: true` + `--lockfile-only` pueden interactuar: si el comando exige flag extra, documentarlo, no forzar.

## Rollback
Sin escrituras previstas, nada que revertir. Si T3 ensucia el lockfile: `git checkout -- pnpm-lock.yaml` y BLOCKED con informe.
