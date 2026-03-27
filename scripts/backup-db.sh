#!/usr/bin/env bash
# Backup PostgreSQL (uso com Docker Compose). LGPD: armazene em local seguro e criptografado.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${ROOT}/.env"
if [[ -f "$ENV_FILE" ]]; then
  # shellcheck source=/dev/null
  set -a && source "$ENV_FILE" && set +a
fi
OUT_DIR="${ROOT}/backups"
mkdir -p "$OUT_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
FILE="${OUT_DIR}/suas_${STAMP}.sql.gz"

if docker compose -f "${ROOT}/docker-compose.yml" ps postgres --status running -q 2>/dev/null | grep -q .; then
  docker compose -f "${ROOT}/docker-compose.yml" exec -T postgres \
    pg_dump -U "${POSTGRES_USER:-postgres}" "${POSTGRES_DB:-suas}" | gzip >"$FILE"
  echo "Backup criado: $FILE"
else
  if command -v pg_dump >/dev/null && [[ -n "${DATABASE_URL:-}" ]]; then
    pg_dump "$DATABASE_URL" | gzip >"$FILE"
    echo "Backup criado: $FILE"
  else
    echo "Suba o Postgres (docker compose up -d postgres) ou defina DATABASE_URL e pg_dump no PATH."
    exit 1
  fi
fi
