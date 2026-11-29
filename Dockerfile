# Production Multi-Stage Dockerfile for MediaBird Magazine & Markup CMS
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl
RUN corepack enable && corepack prepare pnpm@11.17.0 --activate

# -------------------------------------------------------------
# 1. Dependencies Stage
# -------------------------------------------------------------
FROM base AS dependencies
WORKDIR /app

# Copy dependency manifests & Prisma schema
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/core/package.json ./packages/core/
COPY packages/database/package.json ./packages/database/
COPY packages/database/prisma ./packages/database/prisma
COPY apps/admin/package.json ./apps/admin/
COPY apps/mediabird/package.json ./apps/mediabird/

# Install full workspace dependencies
RUN pnpm install

# Generate Prisma Client
RUN pnpm --filter @headless/database build

# -------------------------------------------------------------
# 2. Builder Base Stage
# -------------------------------------------------------------
FROM base AS builder-base
WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/packages ./packages
COPY --from=dependencies /app/apps ./apps
COPY --from=dependencies /app/package.json ./package.json
COPY --from=dependencies /app/pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS="--max-old-space-size=4096"

# -------------------------------------------------------------
# 3. Admin Builder
# -------------------------------------------------------------
FROM builder-base AS builder-admin
RUN pnpm --filter @headless/admin build || pnpm --filter @headless/admin build

# -------------------------------------------------------------
# 4. MediaBird Frontend Builder
# -------------------------------------------------------------
FROM builder-base AS builder-mediabird
RUN pnpm --filter @headless/mediabird build || pnpm --filter @headless/mediabird build

# -------------------------------------------------------------
# 5. Production Runner - Admin CMS (Port 3000)
# -------------------------------------------------------------
FROM base AS admin
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy runtime files
COPY --from=builder-admin /app ./

RUN chmod +x /app/scripts/*.sh 2>/dev/null || true && \
    chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000

CMD ["/bin/sh", "/app/scripts/start-admin.sh"]

# -------------------------------------------------------------
# 6. Production Runner - MediaBird Magazine (Port 3001)
# -------------------------------------------------------------
FROM base AS mediabird
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"
ENV CMS_BASE_URL="http://admin:3000/api/v1"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy runtime files
COPY --from=builder-mediabird /app ./

RUN chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3001

CMD ["pnpm", "--filter", "@headless/mediabird", "start"]

# Alias for backwards compatibility
FROM mediabird AS web
