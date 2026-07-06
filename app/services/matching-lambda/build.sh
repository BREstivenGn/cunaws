#!/bin/bash
# Vendorea las dependencias de Python en este mismo directorio antes de `terraform apply`,
# porque el modulo serverless empaqueta todo lo que encuentra en source_dir con archive_file.
set -euo pipefail
cd "$(dirname "$0")"
pip install -r requirements.txt -t . --upgrade \
  --platform manylinux2014_x86_64 --implementation cp --python-version 3.12 --only-binary=:all:
