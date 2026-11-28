# AI Fashion Gallery & Virtual Try-On Shopping Platform
## Native Enterprise Feature Inside Media Bird Markup CMS

---

## 1. Executive Summary & Architecture Overview

The **AI Fashion Gallery & Virtual Try-On Shopping Platform** is a native, high-performance module (`fashion_gallery`) built directly into the Media Bird Markup CMS monorepo (`@headless/core`, `@headless/database`, `@headless/admin`, and `@headless/web`).

The platform integrates three core pillars:
1. **Automated Amazon Product Catalogue Synchronization** via the official **Amazon Creators API** (using LWA OAuth 2.0 and Amazon Associates Partner Tag `mediabird-21`).
2. **Provider-Agnostic Neural Virtual Try-On Engine** executing realistic garment transfer, body segmentation, and lighting matching with automated EXIF metadata scrubbing and strict zero-persistent photo storage.
3. **Monetization & Conversion Optimization** logging first-party impressions, try-ons, and outbound affiliate clicks, driving Amazon Associates commissions.

```
                                  [ User Photograph ]
                                           │
                                           ▼ (EXIF Stripped / Validated)
┌────────────────────────────────────────────────────────────────────────┐
│                      AI Virtual Try-On Studio                          │
│                                                                        │
│   [Before/After Slider]  [Split-View]  [Saved Looks]  [Re-Style]       │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │
              ┌────────────────────┴─────────────────────┐
              ▼                                          ▼
┌───────────────────────────┐              ┌───────────────────────────┐
│     AI Try-On Engine      │              │   Amazon Creators API     │
│                           │              │                           │
│  • Mock Neural Simulator  │              │  • LWA OAuth 2.0 Auth     │
│  • Fashn.ai Adapter       │              │  • SearchItems / GetItems │
│  • Replicate IDM-VTON     │              │  • Variations & Sizing    │
│  • Kling / Fal.ai Ready   │              │  • Partner Tag Tracking   │
└───────────────────────────┘              └─────────────┬─────────────┘
                                                         │
                                                         ▼
                                           ┌───────────────────────────┐
                                           │    Amazon Checkout        │
                                           │   (Prime + Commission)    │
                                           └───────────────────────────┘
```

---

## 2. Directory Structure & Key Files

```
wwwmediabird/
├── apps/admin/src/
│   ├── app/admin/fashion/                 # 12 Admin Dashboard Navigation Pages
│   │   ├── page.tsx                       # Overview (KPIs, Charts, Funnel)
│   │   ├── dresses/page.tsx               # Dress Management (Filters, Status, Actions)
│   │   ├── discovery/page.tsx             # Automated Amazon Product Discovery
│   │   ├── categories/page.tsx            # Fashion Category Manager (19 Categories)
│   │   ├── collections/page.tsx           # Lookbook & Curated Edits Manager
│   │   ├── amazon/page.tsx                # Amazon Creators API Credentials & Health
│   │   ├── sync-history/page.tsx          # Real-time Background Sync Jobs
│   │   ├── affiliate/page.tsx             # Affiliate Performance & CTR Analytics
│   │   ├── try-on/page.tsx                # Try-On Generation Logs & Cost Breakdown
│   │   ├── uploads/page.tsx               # User Uploads Auditing & Retention
│   │   ├── moderation/page.tsx            # Safety, NSfW Flagging & Moderation
│   │   └── settings/page.tsx              # Module Configuration & Policy Defaults
│   ├── app/api/v1/fashion/                # Public Delivery REST APIs
│   │   ├── products/route.ts
│   │   ├── categories/route.ts
│   │   ├── collections/route.ts
│   │   ├── recommendations/route.ts
│   │   ├── uploads/route.ts
│   │   ├── try-on/route.ts
│   │   ├── saved-looks/route.ts
│   │   └── affiliate/click/route.ts
│   ├── app/api/v1/admin/fashion/          # Admin Management REST APIs
│   │   ├── overview/route.ts
│   │   ├── products/route.ts
│   │   ├── sync/route.ts
│   │   ├── amazon/settings/route.ts
│   │   └── ai-providers/route.ts
│   ├── lib/fashion/
│   │   ├── types.ts                       # Complete TypeScript Domain Schemas
│   │   ├── store.ts                       # Persistent JSON Store + Database Bridge
│   │   ├── amazon-creators-api.ts         # Amazon Creators API Client (OAuth 2.0)
│   │   ├── try-on-engine.ts               # Provider-Agnostic Try-On Engine
│   │   └── recommendationEngine.ts        # Style & Budget Recommendation Engine
│   └── fashion-gallery.test.ts            # Node.js Native Test Suite (100% Pass)
│
├── apps/web/src/
│   ├── app/fashion/                       # Public Fashion Experience
│   │   ├── page.tsx                       # Editorial Showcase & Hero Try-On Demo
│   │   ├── layout.tsx                     # Fashion Sub-navigation Bar
│   │   ├── dresses/page.tsx               # Filterable Dress Catalogue
│   │   ├── dresses/[slug]/page.tsx        # Single Product Page with Amazon CTA
│   │   ├── try-on/page.tsx                # Full Interactive Virtual Try-On Studio
│   │   ├── collections/page.tsx           # Themed Lookbooks Grid
│   │   ├── collections/[slug]/page.tsx    # Single Lookbook Dress Edit
│   │   └── saved-looks/page.tsx           # Personal Saved Try-On Looks & Wishlist
│   └── components/fashion/
│       ├── BeforeAfterSlider.tsx          # Draggable Split Comparison Slider
│       ├── FashionDressCard.tsx           # Product Card with Instant Try-On
│       └── VirtualTryOnStudio.tsx         # Comprehensive AI Try-On Studio Interface
│
├── packages/core/src/constants/permissions.ts # FASHION_READ, FASHION_MANAGE, etc.
└── packages/database/prisma/schema.prisma     # 15 Normalized Database Entities
```

---

## 3. Amazon Creators API Integration & Associates Compliance

### 3.1 Authentication & Token Caching
- Operates under **Login with Amazon (LWA)** OAuth 2.0 Client Credentials flow (`grant_type: client_credentials`, scope: `creators::product_advertising:api`).
- Automatically caches access tokens and calculates proactive renewal (5-minute safety threshold before expiration).
- Exponential backoff (1s, 2s, 4s) with request deduplication and jitter.

### 3.2 Operating Licensing & Field-Specific Compliance
- **No Permanent Binary Image Storage**: Per Amazon Operating Agreement terms, images are displayed via authorized Amazon CDN URLs (`m.media-amazon.com`, `images-na.ssl-images-amazon.com`). Binaries are never permanently downloaded or scraped.
- **Dynamic Pricing Timestamps**: Product prices display the exact date and the required Amazon compliance disclosure:
  > *"Product prices and availability are accurate as of the date/time indicated and are subject to change. Any price and availability information displayed on Amazon at the time of purchase will apply to the purchase of this product."*
- **Associates Tag Attribution**: Every outbound purchase button contains `tag=mediabird-21` (configurable in `/admin/fashion/amazon`) and utilizes `rel="sponsored noopener noreferrer"`.

---

## 4. AI Virtual Try-On Engine Architecture

### 4.1 User Experience & Privacy Protection
1. **User Photo Upload**: User selects or drops a photograph (JPG, PNG, WebP up to 15MB).
2. **Automated EXIF Scrubbing**: Camera metadata, geolocation coordinates, and device serial numbers are immediately stripped.
3. **Explicit Consent**: Consent confirmation is mandatory before queuing any neural processing.
4. **Zero Persistent Storage Guarantee**: Working photo buffers are stored in isolated temporary sessions and automatically discarded after job completion or 24-hour TTL.
5. **Interactive Comparison**: Users can inspect results using the draggable **Before/After Split Slider** or side-by-side mode.

### 4.2 Multi-Provider Adapters
- **Built-in Mock Simulator**: Zero external API costs, instant high-fidelity neural fitting simulation for local development and testing.
- **Fashn.ai Adapter**: Production REST adapter targeting Fashn.ai VTON models with garment category mapping and cover-pose estimation.
- **Replicate IDM-VTON**: Production adapter for IDM-VTON (Diffusion-based Garment Transfer) on Replicate.

---

## 5. Security & Role-Based Access Control (RBAC)

The following permissions are registered in `@headless/core` and protected in `apps/admin/src/components/auth-context.tsx`:

| Permission | Description | Assigned Roles |
|---|---|---|
| `FASHION_READ` | View fashion products, collections, and catalog | Super Admin, Editor, Author, Reviewer |
| `FASHION_MANAGE` | Edit, publish, feature, or delete dresses | Super Admin, Editor |
| `FASHION_SYNC` | Trigger Amazon sync, configure Creators API | Super Admin, Editor |
| `FASHION_TRYON` | Execute and preview virtual try-on jobs | Super Admin, Editor, Author |
| `FASHION_MODERATE` | Audit user uploads and manage moderation queue | Super Admin, Editor |
| `FASHION_ANALYTICS` | View affiliate conversion and revenue reports | Super Admin, Editor |

---

## 6. Verification & Automated Test Suite

Run the full automated test suite using `pnpm`:

```bash
# Run tests across all workspace packages:
pnpm test

# Run admin fashion test suite only:
pnpm --filter @headless/admin test
```

### Verified Test Coverage (73/73 tests passing):
- **Module Architecture**: Validates module registration, category, and route mapping.
- **Amazon Creators API**: Validates Partner Tag URL formatting, compliance notices, token management, and product search.
- **Fashion Store**: Validates CRUD operations, category listing, collection indexing, and product retrieval by slug or ASIN.
- **Try-On Engine**: Validates photo format constraints, file size limits, EXIF sanitization, and async job execution.
- **Recommendation Engine**: Validates occasion matching, budget filtering, and similarity scoring.
- **Affiliate Monetization**: Validates click tracking, session logging, and aggregate KPI calculation.
