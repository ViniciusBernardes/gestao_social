#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ ! -f .env ]]; then
  echo "Copie .env.example para .env e configure JWT_SECRET e DATABASE_URL."
  exit 1
fi
docker compose build --no-cache
docker compose up -d
echo "Serviços no ar. API: http://localhost:${API_PORT:-4000}  Web: http://localhost:${WEB_PORT:-3000}"
echo "Swagger: http://localhost:${API_PORT:-4000}/api/docs"
