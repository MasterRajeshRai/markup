# MediaBird Magazine & Markup CMS — Production VPS Deployment Guide

This guide provides the complete, step-by-step instructions to deploy **MediaBird Magazine** and the **Markup Headless CMS** on your VPS inside `/opt/mediabird/` using **Docker**, **Nginx reverse proxy**, and **free SSL certificates via Let's Encrypt Certbot**.

---

## 📋 Architecture Overview

- **Host Website Directory**: `/opt/mediabird/`
- **Docker Services**:
  - `mediabird-admin`: Markup CMS Admin & Delivery API (`http://127.0.0.1:3002`)
  - `mediabird`: MediaBird Magazine Next.js Frontend (`http://127.0.0.1:3003`)
- **Nginx Reverse Proxy**:
  - `mediabirdmag.com` & `www.mediabirdmag.com` &rarr; `http://127.0.0.1:3003`
  - `api.mediabirdmag.com` (and legacy `admin.mediabirdmag.com`) &rarr; `http://127.0.0.1:3002`
- **SSL**: Automatic Let's Encrypt certificates managed via `certbot --nginx`.
- **Media Asset Storage**: Cloudflare R2 bucket `mediabird-media` served through custom domain `media.mediabirdmag.com`.

---

## 1. DNS Records Setup

Before requesting SSL certificates, ensure the following DNS `A` records point to your VPS Public IP address (in Cloudflare DNS or your DNS provider):

| Type | Name / Host | Target / Value | Proxy Status |
| :--- | :--- | :--- | :--- |
| **A** | `@` (or `mediabirdmag.com`) | `YOUR_VPS_IP` | DNS Only (or Proxied) |
| **A** (or CNAME) | `www` | `YOUR_VPS_IP` | DNS Only (or Proxied) |
| **A** | `admin` | `YOUR_VPS_IP` | DNS Only (or Proxied) |

> [!NOTE]
> If using Cloudflare DNS, set the Proxy status to **DNS Only** (Grey Cloud) during initial Certbot certificate generation, or ensure SSL/TLS encryption mode is set to **Full (Strict)**.

---

## 2. Server Prerequisites & Package Installation

SSH into your VPS and install Git, Nginx, Certbot, and UFW firewall (Docker is already installed):

```bash
# Update package lists
sudo apt update && sudo apt upgrade -y

# Install Git, Nginx, and Certbot
sudo apt install -y git curl ufw nginx certbot python3-certbot-nginx
```

Configure the UFW firewall to allow SSH, HTTP, and HTTPS:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

---

## 3. Clone Repository into `/opt/mediabird/`

Create the deployment directory and clone the `mediabird` branch:

```bash
# 1. Create directory
sudo mkdir -p /opt/mediabird
sudo chown -R $USER:$USER /opt/mediabird
cd /opt/mediabird

# 2. Clone the mediabird branch
git clone -b mediabird https://github.com/MasterRajeshRai/markup.git .
```

---

## 4. Environment Variables Setup

Create your production `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Review or edit the file if needed (`nano .env`):

```env
NODE_ENV=production
NEXT_PUBLIC_SITE_URL=https://www.mediabirdmag.com
CMS_BASE_URL=http://admin:3000/api/v1
CMS_SITE_SLUG=mediabird
CMS_API_KEY=cms_live_caadf19cfe32247af2e4bf793e445c135990f319b9398a99
PREVIEW_SECRET=your_preview_secret_token

# Cloudflare R2 Media Storage
R2_BUCKET_NAME=mediabird-media
R2_CUSTOM_DOMAIN=media.mediabirdmag.com
R2_ENDPOINT=https://<your_account_id>.r2.cloudflarestorage.com
R2_ACCESS_KEY_ID=your_cloudflare_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_cloudflare_r2_secret_access_key

# PostgreSQL Database
DB_USER=postgres
DB_PASSWORD=your_secure_postgres_password
DB_NAME=mediabird
DB_PORT=5432
DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@db:5432/${DB_NAME}?schema=public
```

---

## 5. Build & Launch Docker Containers

Run Docker Compose to build the multi-stage Next.js images and start both services:

```bash
docker compose up -d --build
```

Verify that both containers are running and healthy:

```bash
# Check container status
docker compose ps

# Check local health endpoints
curl -I http://127.0.0.1:3002/api/health
curl -I http://127.0.0.1:3003/api/health
```

---

## 6. Configure Nginx Reverse Proxy

Copy the pre-configured Nginx reverse proxy configuration included in the repository:

```bash
# Copy configuration to Nginx
sudo cp deploy/nginx/mediabird.conf /etc/nginx/sites-available/mediabird.conf

# Enable the site configuration via symlink
sudo ln -sf /etc/nginx/sites-available/mediabird.conf /etc/nginx/sites-enabled/

# Remove default Nginx welcome page if present
sudo rm -f /etc/nginx/sites-enabled/default

# Test Nginx syntax
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## 7. Obtain Free SSL Certificates (Let's Encrypt / Certbot)

Run Certbot to automatically issue SSL certificates and configure HTTPS redirects:

```bash
sudo certbot --nginx -d mediabirdmag.com -d www.mediabirdmag.com -d api.mediabirdmag.com -d admin.mediabirdmag.com
```

- When prompted:
  - Enter your notification email: `mediabirdmag@gmail.com`
  - Agree to the Terms of Service.
  - Select **Redirect** (automatically redirect HTTP traffic to secure HTTPS).

### Test Automated SSL Renewal

Certbot automatically sets up a systemd renewal timer. Verify that renewal works cleanly:

```bash
sudo certbot renew --dry-run
```

---

## 8. Default Administrator Login

Navigate to your CMS login panel at `https://api.mediabirdmag.com/app`:

- **Admin URL**: `https://api.mediabirdmag.com/app`
- **Email**: `mediabirdmag@gmail.com`
- **Password**: Configured in `.env` via `ADMIN_INITIAL_PASSWORD` (or set during initial deployment)

---

## 9. Day-to-Day Operations & Maintenance

### Deploy Updates from GitHub

Whenever changes are committed to the `mediabird` branch, run the automated deployment script:

```bash
cd /opt/mediabird
chmod +x deploy/deploy.sh
./deploy/deploy.sh
```

### View Live Logs

```bash
# View all container logs
docker compose logs -f

# View frontend logs only
docker compose logs -f web

# View admin CMS logs only
docker compose logs -f admin
```

### Restart Services

```bash
cd /opt/mediabird
docker compose restart
```

### Content & Golden State Backups

All client content, articles, and settings persist safely in `/opt/mediabird/data/`.
To perform a manual on-demand snapshot:

```bash
docker compose exec web node scripts/backup-content.cjs
```
