# Deevars — Deployment and Upstream Git Workflow Guide

This document establishes the verified Git workflow, remote synchronization guidelines, build procedures, and production deployment considerations for the **Deevars Chartered Accountants** platform.

---

## 1. Verified Git Remotes & Repository Roles

The local workspace connects to two distinct GitHub remotes:

```bash
origin    https://github.com/deevars/deevars.git (fetch & push)
upstream  https://github.com/MasterRajeshRai/markup.git (fetch & push)
```

### Remote Responsibilities

| Remote | Repository URL | Purpose & Policy |
| :--- | :--- | :--- |
| **`origin`** | `https://github.com/deevars/deevars.git` | **Primary Deevars Project Repository.** All firm-specific frontend features, practice content models, branding, SEO metadata, and configuration must be committed and pushed exclusively to `origin`. |
| **`upstream`** | `https://github.com/MasterRajeshRai/markup.git` | **Base Headless CMS Engine Repository.** Contains core CMS platform engines, admin control plane, and base libraries. Changes are pulled selectively. **NEVER push firm-specific Deevars code to `upstream`**. |

---

## 2. Safe Routine Development Workflow

When performing standard feature additions or content refinements:

1. **Verify Clean Working Tree & Correct Branch:**
   ```bash
   git status
   git branch
   # Confirm you are on 'main'
   ```

2. **Run Local Quality Checks:**
   ```bash
   # Run frontend test suite
   pnpm --filter @headless/web-demo test

   # Run production build
   pnpm --filter @headless/web-demo build
   ```

3. **Inspect Staged Diffs:**
   ```bash
   git diff --staged
   # Verify no unintended files, API keys, or temporary files are included
   ```

4. **Commit & Push to `origin` Only:**
   ```bash
   git commit -m "feat(website): description of change"
   git push origin main
   ```

> [!CAUTION]
> Never force push (`git push --force`) to either `origin` or `upstream`. Never run destructive resets that could discard uncommitted work.

---

## 3. Safe Upstream Synchronisation Protocol

When updates or fixes from the base `upstream` repository need to be evaluated and merged:

### Step 1: Fetch and Compare
```bash
git fetch upstream main
git log main..upstream/main --oneline
```

### Step 2: Review Incoming Changes
Inspect what has changed in `upstream`:
```bash
git diff main..upstream/main --stat
```

### Step 3: Selective Porting / Merge
If merging:
```bash
git merge upstream/main --no-commit
```
Review the staging area to ensure that:
- Deevars branding, navigation, and firm credentials in `apps/web-demo` remain intact.
- The `FALLBACK_SERVICES`, `FALLBACK_ARTICLES`, and `DEEVARS_FIRM_INFO` in `cms-client.ts` are preserved.
- CMS settings and navigation fallbacks in `apps/admin` remain aligned with Deevars.

### Step 4: Validate Builds & Push to Origin
```bash
pnpm --filter @headless/web-demo test
pnpm --filter @headless/web-demo build
git commit -m "chore(sync): merge upstream engine improvements into Deevars"
git push origin main
```

---

## 4. Architecture & Monorepo Structure

```
.
├── apps/
│   ├── web-demo/             # Deevars Public-Facing Website (Next.js 16, Port 3001)
│   │   ├── src/app/          # App Router: /, /services, /about, /articles, /contact, etc.
│   │   ├── src/components/   # Header, Footer, ContactForm, ServiceCard, BlockRenderer
│   │   ├── src/lib/          # Decoupled CMS client with Deevars fallback data
│   │   └── src/theme.test.ts # Client contract verification test suite
│   │
│   └── admin/                # Headless CMS Platform & API Engine (Next.js 16, Port 3000)
│       ├── src/app/api/v1/   # Content Delivery, Settings, Navigation, Forms APIs
│       └── src/lib/          # Mock stores, Auth, RBAC, Webhooks
│
├── packages/
│   ├── core/                 # Shared schema validators, block models, cryptography
│   └── database/             # Prisma schema (32 models), seeds, migrations
```

---

## 5. Production Build & Deployment Procedures

### Environment Variables Required

For `apps/web-demo`:
```env
NEXT_PUBLIC_CMS_API_URL="https://cms.deevars.com/api/v1" # or http://localhost:3000/api/v1
NEXT_PUBLIC_SITE_URL="https://deevars.com"
CMS_API_KEY="cms_live_xxxxxxxxxxxxxxxxxxxxxxxx"
```

### Build Commands

```bash
# Build the Deevars public-facing website
pnpm --filter @headless/web-demo build

# Start the production frontend server
pnpm --filter @headless/web-demo start
```

### Verified Public Routes

| Route | Purpose | Content Mechanism |
| :--- | :--- | :--- |
| `/` | Homepage with Value Prop, Stats & Practice Grid | Dynamic CMS blocks + Insights |
| `/services` | 9 CA Practice Disciplines with Category Filter | CMS Content / Fallback |
| `/services/[slug]` | Dedicated Service Detail Pages (Deliverables, Process, FAQs) | Reusable CMS Service Template |
| `/about` | Firm Profile, Philosophy, Principal Partner Profile | CMS Content / Verified Profile |
| `/articles` | Tax Insights, Circulars & Regulatory Guides | CMS Articles Content Model |
| `/articles/[slug]` | In-Depth Editorial Article Reader | Reusable CMS Article Template |
| `/contact` | Interactive Enquiry Form & Registered Office Info | CMS Forms API Submission |
| `/privacy` | Client Confidentiality & Data Policy | ICAI & DPDP Act Aligned |
| `/terms` | Website Terms & Professional Engagement Boundaries | Legal Terms |
| `/disclaimer` | ICAI Mandatory Non-Solicitation Notice | Council Regulatory Standard |
| `/sitemap.xml` | Dynamic XML Sitemap covering all practice & editorial URLs | Next.js Metadata Route |
| `/robots.txt` | Crawler Directives & Sitemap Reference | Next.js Metadata Route |

---

## 6. Rollback & Contingency Plan

If an unexpected regression occurs in production:

1. **Immediate Git Rollback:**
   ```bash
   git log -n 5 --oneline
   git revert <failing-commit-hash> -m 1
   git push origin main
   ```
2. **Offline CMS Resilience:**
   The Deevars frontend client (`cms-client.ts`) includes comprehensive, verified fallback datasets for all 9 practice areas, firm details, and statutory articles. If the CMS backend database is temporarily unreachable, the frontend automatically falls back to serving verified Deevars data without crashing or displaying blank screens.
3. **Form Submissions Safeguard:**
   The contact form captures inquiries locally via browser storage if the backend API returns a non-200 status, guaranteeing no prospective client message is lost during infrastructure maintenance.
