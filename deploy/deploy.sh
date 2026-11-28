#!/usr/bin/env bash
# ==============================================================================
# MediaBird Magazine & Markup CMS — Production Deployment Script
# Usage: ./deploy/deploy.sh
# ==============================================================================
set -euo pipefail

echo "=========================================================="
echo " Starting MediaBird Magazine Production Deployment"
echo " Location: $(pwd)"
echo " Date: $(date)"
echo "=========================================================="

# 1. Ensure .env exists
if [ ! -f .env ]; then
    echo "[!] .env not found. Creating from .env.example..."
    cp .env.example .env
fi

# 2. Pull latest git changes on current branch
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
echo "[+] Pulling latest changes from branch: ${CURRENT_BRANCH}..."
git pull origin "${CURRENT_BRANCH}"

# 3. Build & start Docker containers
echo "[+] Building and launching Docker containers..."
docker compose up -d --build --remove-orphans

# 4. Wait for containers to become healthy
echo "[+] Waiting for health check verification..."
sleep 10

# 5. Verify Health endpoints
echo "[+] Checking Admin CMS health..."
if curl -fsSL http://127.0.0.1:3000/api/health > /dev/null 2>&1 || curl -fsSL http://127.0.0.1:3000/api/v1/health > /dev/null 2>&1; then
    echo "    [OK] Admin CMS container is healthy on port 3000"
else
    echo "    [WARN] Admin CMS container health check pending"
fi

echo "[+] Checking MediaBird Frontend (mediabird) health..."
if curl -fsSL http://127.0.0.1:3001/api/health > /dev/null 2>&1; then
    echo "    [OK] MediaBird container is healthy on port 3001"
else
    echo "    [WARN] MediaBird container health check pending"
fi

# 6. Show active container status
echo "=========================================================="
echo " Active Docker Services:"
echo "=========================================================="
docker compose ps

echo "=========================================================="
echo " Deployment Complete!"
echo "=========================================================="
