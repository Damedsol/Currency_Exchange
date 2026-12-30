# Scope — Imagen Docker 2.5.0

## Petición (literal del humano)
"Vamos a desplegar este proyecto para ello primero revisa que en linear no le queden tareas, luego testea en local que funcione y este todo correcto luego crea las imagenes de docker reemplazando el tar existente en la raiz del proyecto por la nueva versión"

## Foco (evidencia @2026-12-30)
- Proyecto `Currency Exchange` en Linear: 15/15 issues `Done`, sin tareas abiertas.
- `package.json:4` versión `2.5.0`; `package.json:29` script `prepare` invoca `.githooks/setup.sh`.
- `currency-exchange-2.4.2-images.tar`: `docker save` OCI con el tag `currency-exchange:v2.4.2`; ignorado por git (`.gitignore:32`).
- `Dockerfile:77-92` target `production` (nginx sin root, puerto 8080).

## Dentro de alcance
1. Verificar que el proyecto no tiene tareas abiertas en Linear.
2. Ejecutar gates locales (`qa`, `build`, `audit`, `secrets`) y comprobar el arranque de la app.
3. Corregir la capa de dependencias del `Dockerfile` para que `prepare` encuentre `.githooks/setup.sh`.
4. Construir `currency-exchange:v2.5.0` y sustituir el tar de imágenes en la raíz por la versión 2.5.0.

## Fuera de alcance
- Push, publicación en registry o despliegue remoto.
- Cambios de dependencias, `.env*` o configuración de nginx.

## Casos borde visibles
- El tag del tar debe coincidir con `package.json:4` y contener `index.json` y `manifest.json` válidos.
- Sustitución del tar anterior: verificar el nuevo antes de retirar el viejo.

## Alternativas de encuadre descartadas
- Mantener ambos tars: contradice «reemplazando el tar existente».
- Empaquetar el target `development`: el despliegue usa el stage `production`.

## Riesgos visibles
- Sustitución irreversible del bundle (L×I = 2×3): mitigada verificando `docker load -i` antes de retirar el archivo anterior.

## Sinónimos y vocabulario fijado
- «tar de imágenes» = salida `docker save` en formato OCI con un único tag `currency-exchange:v<versión>`.
