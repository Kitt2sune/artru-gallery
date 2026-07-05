#!/bin/sh
set -e

mkdir -p /app/data /app/public/uploads /app/data/fonts

if [ ! -f /app/data/artru.db ]; then
  echo "Initializing database…"
  npx tsx scripts/migrate-tags.ts || true
  npx drizzle-kit push
  npx tsx scripts/seed.ts
  echo "Database ready."
else
  npx tsx scripts/migrate-tags.ts || true
fi

exec node server.js
