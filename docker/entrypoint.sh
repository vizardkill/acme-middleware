#!/bin/sh
set -e

echo "==> Running database migrations..."
npx prisma migrate deploy

echo "==> Starting server..."
npx tsx server/server.ts &
SERVER_PID=$!

echo "==> Waiting for server to be ready..."
MAX_RETRIES=30
RETRY=0
until wget -q --spider http://localhost:${PORT:-3000}/api/v1/legacy/transactions 2>/dev/null; do
  RETRY=$((RETRY + 1))
  if [ "$RETRY" -ge "$MAX_RETRIES" ]; then
    echo "==> Server did not become ready in time, skipping ingestion"
    break
  fi
  sleep 1
done

if [ "$RETRY" -lt "$MAX_RETRIES" ]; then
  echo "==> Server is ready! Running ingestion..."
  npx tsx scripts/ingest.ts || echo "==> Ingestion failed (non-fatal), server continues running"
fi

echo "==> Startup complete. Server running with PID $SERVER_PID"
wait $SERVER_PID
