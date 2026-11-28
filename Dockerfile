# Production Multi-Stage Dockerfile for MediaBird Magazine & Markup CMS
FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat openssl
RUN corepack enable && corepack prepare pnpm@11.17.0 --activate

# -------------------------------------------------------------
# 1. Dependencies Stage
# -------------------------------------------------------------
FROM base AS dependencies
WORKDIR /app

# Copy dependency manifests
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY packages/core/package.json ./packages/core/
COPY packages/database/package.json ./packages/database/
COPY apps/admin/package.json ./apps/admin/
COPY apps/web/package.json ./apps/web/

# Install full workspace dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma Client
COPY packages/database/prisma ./packages/database/prisma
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
ENV NODE_OPTIONS="--max-old-space-size=4096"

# -------------------------------------------------------------
# 3. Admin Builder
# -------------------------------------------------------------
FROM builder-base AS builder-admin
RUN pnpm --filter @headless/admin build

# -------------------------------------------------------------
# 4. Web Builder
# -------------------------------------------------------------
FROM builder-base AS builder-web
RUN pnpm --filter @headless/web build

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

RUN chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000

CMD ["pnpm", "--filter", "@headless/admin", "start"]

# -------------------------------------------------------------
# 6. Production Runner - Web Frontend (Port 3001)
# -------------------------------------------------------------
FROM base AS web
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3001
ENV HOSTNAME="0.0.0.0"
ENV CMS_BASE_URL="http://admin:3000/api/v1"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy runtime files
COPY --from=builder-web /app ./

RUN chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3001

CMD ["pnpm", "--filter", "@headless/web", "start"]
