#!/bin/sh
set -e
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Fuera de un arbol git; hooks omitidos (p. ej. capa deps del Dockerfile)"
  exit 0
fi
git config core.hooksPath .githooks
chmod +x .githooks/setup.sh .githooks/pre-commit .githooks/pre-push .githooks/commit-msg
echo "Hooks activos: $(git config core.hooksPath)"
