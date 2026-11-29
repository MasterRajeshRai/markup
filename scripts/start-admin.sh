#!/bin/sh
set -e

echo "=========================================================="
echo "🚀 Initializing MediaBird Admin CMS & Delivery API"
echo "=========================================================="

if [ -n "$DATABASE_URL" ]; then
  echo "🔌 PostgreSQL DATABASE_URL detected."
  
  echo "📦 Synchronizing Prisma schema with PostgreSQL database..."
  if command -v pnpm >/dev/null 2>&1; then
    pnpm --filter @headless/database push || true
  else
    npx prisma db push --schema=packages/database/prisma/schema.prisma --accept-data-loss || true
  fi

  echo "🌱 Seeding default records, users, and MediaBird content snapshot..."
  if command -v pnpm >/dev/null 2>&1; then
    pnpm --filter @headless/database seed || true
  else
    npx tsx packages/database/src/seed.ts || true
  fi
else
  echo "ℹ️ No DATABASE_URL specified. Running with fallback file/mock content store."
fi

echo "=========================================================="
echo "✨ Starting Next.js Admin CMS server on port ${PORT:-3000}..."
echo "=========================================================="
exec pnpm --filter @headless/admin start
