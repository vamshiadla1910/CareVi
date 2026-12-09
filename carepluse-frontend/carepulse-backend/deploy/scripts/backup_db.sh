#!/usr/bin/env sh
set -e
STAMP=$(date +%Y%m%d_%H%M%S)
pg_dump "$DATABASE_URL" > "backup_${STAMP}.sql"
echo "Wrote backup_${STAMP}.sql"
