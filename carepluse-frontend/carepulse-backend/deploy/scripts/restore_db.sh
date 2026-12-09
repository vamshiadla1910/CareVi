#!/usr/bin/env sh
set -e
[ -z "$1" ] && echo "Usage: restore_db.sh <backup.sql>" && exit 1
psql "$DATABASE_URL" < "$1"
