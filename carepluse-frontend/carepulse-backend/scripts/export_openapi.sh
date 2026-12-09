#!/usr/bin/env sh
set -e
python manage.py spectacular --file docs/openapi.yaml
echo "Wrote docs/openapi.yaml"
