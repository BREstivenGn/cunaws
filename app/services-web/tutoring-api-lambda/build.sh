#!/bin/bash
# Vendorea node_modules en este mismo directorio antes de `terraform apply`,
# porque el modulo terraform empaqueta todo lo que encuentre en source_dir.
# (El runtime nodejs20.x de Lambda ya trae el AWS SDK v3, pero se vendorea
# igual para no depender de la version exacta que el runtime elija incluir.)
set -euo pipefail
cd "$(dirname "$0")"
npm install --omit=dev
