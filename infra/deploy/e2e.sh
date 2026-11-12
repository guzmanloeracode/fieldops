#!/usr/bin/env bash
# Runs the Playwright journeys and axe checks against the production images of a commit, with a throwaway
# PostgreSQL that is migrated and seeded first. Nothing touches the live stack or the dev database.
#   infra/deploy/e2e.sh                 # images tagged with HEAD (built by release.sh)
#   TAG=<commit> infra/deploy/e2e.sh
#   E2E_WEB=0 infra/deploy/e2e.sh       # only the site's specs (apps/site/e2e); E2E_SITE=0 skips them
# Extra arguments go to the web app's Playwright run.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TAG="${TAG:-$(git -C "$ROOT" rev-parse --short=12 HEAD)}"
PORT="${E2E_PORT:-3200}"
SITE_PORT="${E2E_SITE_PORT:-3201}"
NAME="fieldops-e2e-$$"
PASSWORD="demo-e2e-$(openssl rand -hex 6)"
DB_URL="postgres://fieldops:fieldops@$NAME-db:5432/fieldops"

RELAY_KEY="rk_e2e_$(openssl rand -hex 8)"
# The operator page (ADR 025) for both suites; site form limits are per visitor, which the specs vary.
OPERATOR_PASSWORD="operator-e2e-$(openssl rand -hex 8)"

cleanup() { docker rm -f "$NAME-web" "$NAME-db" "$NAME-relay" "$NAME-site" >/dev/null 2>&1 || true; docker network rm "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker network create "$NAME" >/dev/null
docker run -d --name "$NAME-db" --network "$NAME" --memory 384m \
  -e POSTGRES_USER=fieldops -e POSTGRES_PASSWORD=fieldops -e POSTGRES_DB=fieldops postgres:18-alpine >/dev/null
until docker exec "$NAME-db" pg_isready -U fieldops -d fieldops >/dev/null 2>&1; do sleep 1; done

docker run --rm --network "$NAME" -e MIGRATION_DATABASE_URL="$DB_URL" -e APP_DB_PASSWORD=app-e2e \
  "fieldops-worker:$TAG" node dist/index.js migrate >/dev/null
docker run --rm --network "$NAME" -e MIGRATION_DATABASE_URL="$DB_URL" -e DEMO_PASSWORD="$PASSWORD" \
  "fieldops-worker:$TAG" node dist/index.js reset >/dev/null

# A fake Relay (packages/relay) for outgoing webhooks (PLT-03): it records deliveries without calling anyone. The
# worker image reads MIGRATION_DATABASE_URL on start; the fake never connects to it.
docker run -d --name "$NAME-relay" --network "$NAME" --memory 128m -e RELAY_PORT=8099 -e RELAY_API_KEY="$RELAY_KEY" \
  -e MIGRATION_DATABASE_URL="$DB_URL" "fieldops-worker:$TAG" node dist/index.js fake-relay >/dev/null

docker run -d --name "$NAME-web" --network "$NAME" --memory 512m -p "127.0.0.1:$PORT:3000" \
  -e APP_URL="http://localhost:$PORT" -e DEMO_MODE=true -e DEMO_PASSWORD="$PASSWORD" -e AI_PROVIDER=fixture \
  -e RELAY_URL="http://$NAME-relay:8099" -e RELAY_API_KEY="$RELAY_KEY" -e OPERATOR_PASSWORD="$OPERATOR_PASSWORD" \
  -e DATABASE_URL="postgres://fieldops_app:app-e2e@$NAME-db:5432/fieldops" \
  -e BETTER_AUTH_SECRET="$(openssl rand -hex 32)" "fieldops-web:$TAG" >/dev/null
for i in $(seq 1 60); do curl -fsS "http://localhost:$PORT/api/health" >/dev/null 2>&1 && break; [ "$i" = 60 ] && { echo "web did not start"; exit 1; }; sleep 1; done

if [ "${E2E_WEB:-1}" != "0" ]; then
  (cd "$ROOT/apps/web" && PLAYWRIGHT_BASE_URL="http://localhost:$PORT" DEMO_PASSWORD="$PASSWORD" \
    OPERATOR_PASSWORD="$OPERATOR_PASSWORD" pnpm exec playwright test --workers=1 --reporter=line "$@")
fi

# The site image, as in production: nginx serving the export, with /api/contact and /api/hit forwarded to this web.
if [ "${E2E_SITE:-1}" != "0" ]; then
  docker run -d --name "$NAME-site" --network "$NAME" --memory 48m -p "127.0.0.1:$SITE_PORT:8080" \
    -e WEB_UPSTREAM="http://$NAME-web:3000" -e SITE_COMMIT="$TAG" "fieldops-site:$TAG" >/dev/null
  for i in $(seq 1 30); do curl -fsS "http://localhost:$SITE_PORT/version.json" >/dev/null 2>&1 && break; [ "$i" = 30 ] && { echo "site did not start"; exit 1; }; sleep 1; done
  (cd "$ROOT/apps/site" && PLAYWRIGHT_BASE_URL="http://localhost:$SITE_PORT" E2E_WEB_URL="http://localhost:$PORT" \
    E2E_DB_CONTAINER="$NAME-db" OPERATOR_PASSWORD="$OPERATOR_PASSWORD" pnpm exec playwright test --reporter=line)
fi
