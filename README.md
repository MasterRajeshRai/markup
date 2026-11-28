# Media Bird Magazine — Premium Editorial Website

> **“Telling It Slow, Saying It Right!”**  
> Production-ready, content-first, high-performance editorial publication built for **Media Bird Magazine**, seamlessly integrated with the **Markup Headless CMS Platform**.

---

## 🏛️ Architecture & System Design

```mermaid
flowchart LR
    subgraph CMS["Markup CMS Core (MasterRajeshRai/markup)"]
        CMS_Admin["Admin Editorial Panel (/admin)"]
        CMS_API["Delivery API (/api/v1/content, /api/v1/taxonomies)"]
        CMS_DB[("PostgreSQL / Prisma")]
        CMS_Admin --> CMS_DB
        CMS_API --> CMS_DB
    end

    subgraph Client["Media Bird Magazine Frontend (wwwmediabird)"]
        ResilientClient["Resilient CMS Adapter (lib/cms.ts)"]
        Pages["App Router\n(/, /category/:slug, /:slug, /search)"]
        Monetization["AdSense (pub-5273119900162802) & Affiliate Engine"]
        SEO["JSON-LD, Dynamic Metadata, Sitemap & RSS"]

        ResilientClient --> Pages
        Pages --> Monetization
        Pages --> SEO
    end

    ResilientClient -->|REST API + API Key| CMS_API
```

### Architectural Principles
1. **Repository & CMS Decoupling**: The CMS repository (`Markup`) remains the authoritative source of truth. The frontend is a standalone Next.js project with zero invasive modifications committed to the CMS core.
2. **Offline-Resilient Content Pipeline**: The frontend connects to `Markup CMS` via `/api/v1/content`, `/api/v1/taxonomies`, and `/api/v1/search` with Next.js ISR (`revalidate: 60`). If the CMS daemon is undergoing maintenance or offline, the client seamlessly falls back to the embedded snapshot dataset of all 611 authentic Media Bird stories.
3. **100% SEO & Permalink Preservation**: Preserves the exact `/[slug]/` article URL structure and `/category/[slug]/` taxonomy paths, protecting existing Google indexing, backlink equity, and AdSense target landing pages.
4. **AdSense Compliance**: Fully integrated with Media Bird Magazine's approved Google AdSense publisher credentials (`ca-pub-5273119900162802`), Google Funding Choices consent dialog, and CLS-reserved advertisement containers.

---

## 🗂️ Editorial Categories & Content Inventory

The website features all five required editorial verticals, fully populated with authentic published articles:

1. **Culture** (`/category/culture`): Art, history, traditions, cinema, and societal discourse (117 articles).
2. **Leisure** (`/category/leisure`): Slow living, specialty coffee rituals, food, design, and wellness (80 articles).
3. **Newscast** (`/category/newscast`): Verified public policy analysis, national affairs, and investigative reports (164 articles).
4. **Odyssey** (`/category/odyssey`): AI ethics, scientific horizons, clean energy transitions, and technology essays (59 articles).
5. **Rendezvous** (`/category/rendezvous`): Exclusive profiles, dialogues with cultural icons, and human stories (37 articles).

Institutional Pages:
- `/about`: Newsroom mission, editorial principles, and masthead leadership.
- `/guest-post`: Write for Us guidelines and submission criteria.
- `/contact`: Newsroom contact and editorial inquiries.
- `/privacy-policy`: Privacy policy, cookie disclosure, and AdSense policies.
- `/terms-of-use`: Legal terms and conditions.
- `/disclaimer`: Journalistic disclaimer and outbound links policy.
- `/comment-policy`: Community engagement and moderation standards.

---

## 💰 Monetization & Affiliate Framework

- **Google AdSense**:
  - Publisher ID: `ca-pub-5273119900162802`
  - Host ID: `ca-host-pub-2644536267352236`
  - Consent Script: `https://fundingchoicesmessages.google.com/i/pub-5273119900162802?ers=1`
  - Direct `ads.txt` route at `/ads.txt`
  - In-feed and in-article ad slots with minimum height reservations to eliminate Cumulative Layout Shift (CLS).
- **Affiliate Marketing Engine**:
  - Editorial recommendation cards (`<AffiliateCard />`) with distinct product badges, specs, pros/cons, and merchant links.
  - Comparison tables (`<AffiliateTable />`) for buying guides.
  - Strict compliance with Google guidelines: `rel="sponsored noopener noreferrer"`.
  - Prominent editorial disclosures on every page.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24)
- **npm** or **pnpm**

### 2. Environment Setup
Copy the environment variables template:
```bash
cp .env.example .env.local
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run Development Server
```bash
npm run dev
# Opens on http://localhost:3001
```

### 5. Run Automated Tests
```bash
npm test
```

### 6. Build for Production
```bash
npm run build
npm start
```

---

## 🔄 Content Migration & CMS Sync

To sync the verified 611-article Media Bird Magazine archive into `Markup CMS` (running on port 3000):

```bash
npx tsx scripts/migrate-to-markup.ts
```

This script:
1. Validates the schema against `/api/v1/import?dryRun=true`.
2. Transmits all articles, categories, authors, visual blocks, and SEO metadata into the Markup CMS database.
3. Automatically maps Gutenberg HTML into responsive, sanitized visual blocks.

---

## 📊 Deployment & Cutover Checklist

See `CUTOVER_AND_DEPLOYMENT.md` for zero-downtime DNS cutover instructions, Cloudflare cache purge commands, and Google Search Console sitemap resubmission steps.
