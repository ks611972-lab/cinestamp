#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# CineStamp — one-command VPS deploy (Ubuntu/Debian, Node 20+)
# Usage:  bash deploy.sh
# Expects: .env.production filled in (see .env.production.example)
# ─────────────────────────────────────────────────────────────
set -euo pipefail

echo "▶ CineStamp deploy starting…"

# 1. Load production env
if [ -f .env.production ]; then
  set -a; source .env.production; set +a
  cp .env.production .env
else
  echo "✖ .env.production not found. Copy .env.production.example first."
  exit 1
fi

# 2. Install dependencies (clean, reproducible)
echo "▶ Installing dependencies…"
npm ci

# 3. Apply database schema + seed collections (idempotent)
echo "▶ Applying database schema…"
npx drizzle-kit push
echo "▶ Seeding collections…"
npx tsx src/db/seed.ts

# 4. Production build
echo "▶ Building…"
npm run build

# 5. Start / restart
if command -v pm2 >/dev/null 2>&1; then
  echo "▶ Restarting with PM2…"
  pm2 describe cinestamp >/dev/null 2>&1 \
    && pm2 restart cinestamp --update-env \
    || pm2 start "npm run start" --name cinestamp
  pm2 save
else
  echo "▶ Starting with npm (install PM2 for production: npm i -g pm2)"
  npm run start
fi

echo "✔ Deploy complete → http://localhost:${APP_PORT:-3000}/api/health"
