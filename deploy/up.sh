#!/usr/bin/env sh
set -e
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  cp .env.docker.example .env
  echo "Created .env from .env.docker.example — edit AUTH_SECRET and SERVER_IP before production."
fi

docker compose up -d --build
echo ""
echo "Frontend: https://${FRONTEND_DOMAIN:-artru.gallery} (see .env)"
echo "Backend:  https://${BACKEND_DOMAIN:-fitting.artru.gallery}/api/health"
echo "DNS setup: deploy/DNS.md"
