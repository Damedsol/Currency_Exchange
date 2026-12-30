# Scope — Release 2.5.1 (fix)

## Petición (literal del humano)
"Integra la rama en develop y crea una nueva release que sea de fix luego regenera el tar y no olvides actualizar la documentacion"

## Foco (evidencia @2026-12-30)
- `feature/fix-docker-prepare-hooks` integrada en `develop` por fast-forward (`4628eca`).
- `package.json:4` = `2.5.0`; tag más reciente `v2.5.0`; `gitflow.prefix.versiontag` = `v`.
- Release anterior `2.5.0`: `chore(release): bump version to 2.5.0` + `docs(release): update documentation for 2.5.0`.
- Referencias de versión: `README.md:4`, `README.md:220`, `.agents/PROJECT.md:5`, `package.json:4`.
- `currency-exchange-2.5.0-images.tar`: bundle actual en raíz (gitignored por `.gitignore:32`).

## Dentro de alcance
1. `git flow release start 2.5.1` desde `develop`.
2. Bump patch de `package.json` a `2.5.1` y commit `chore(release)`.
3. Actualizar documentación de versión y del fix (`README.md`, `.agents/PROJECT.md`, `.agents/HISTORY.md`) y commit `docs(release)`.
4. Verificar gates (`qa`, `build`, `audit`, `secrets`) y construir `currency-exchange:v2.5.1`.
5. Regenerar `currency-exchange-2.5.1-images.tar` y sustituir el bundle `2.5.0` tras validar tag e integridad.
6. `git flow release finish 2.5.1` en local (tag `v2.5.1`, merges a `main` y `develop`).

## Fuera de alcance
- Push, publicación en registry y despliegue remoto.
- Cambios de dependencias, `.env*` o infraestructura adicional.

## Casos borde visibles
- Confirmar `RepoTags` e `index.json` del tar nuevo antes de retirar el anterior.
- Los hooks corren durante `release start/finish` y los commits del bump/docs.

## Riesgos visibles
- Sustitución del bundle anterior (L×I = 2×3): mitigada verificando `docker load -i` antes de borrarlo.
- Conflicto en el finish al fusionar en `main`/`develop`: revisar divergencia antes de ejecutarlo.

## Vocabulario
- «release de fix» = bump patch `2.5.0` → `2.5.1` bajo git-flow, tag `v2.5.1`.
