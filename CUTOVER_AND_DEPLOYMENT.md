# Media Bird Magazine — Deployment & Cutover Checklist

This document details the step-by-step procedures for transitioning the production domain `www.mediabirdmag.com` from the legacy WordPress server to the modern decoupled Next.js publishing infrastructure.

---

## 1. Pre-Deployment Verification

- [x] **AdSense Approval Preserved**: Google AdSense publisher tag (`ca-pub-5273119900162802`) and host account (`ca-host-pub-2644536267352236`) verified.
- [x] **Ads.txt Verification**: `/ads.txt` returns `google.com, pub-5273119900162802, DIRECT, f08c47fec0942fa0`.
- [x] **Google Consent / Funding Choices**: Script `https://fundingchoicesmessages.google.com/i/pub-5273119900162802?ers=1` loaded via `next/script`.
- [x] **Analytics**: GA4 measurement tag `G-SBLJQNLZVE` and Google Ads tag `AW-16609865870` configured.
- [x] **All 5 Required Verticals Active**:
  - Culture (`/category/culture/`)
  - Leisure (`/category/leisure/`)
  - Newscast (`/category/newscast/`)
  - Odyssey (`/category/odyssey/`)
  - Rendezvous (`/category/rendezvous/`)
- [x] **All 611 Published Articles Intact**: Verified in `src/data/articles-snapshot.json` and sync tool `scripts/migrate-to-markup.ts`.
- [x] **Institutional Pages Verified**: `/about`, `/contact`, `/guest-post`, `/privacy-policy`, `/terms-of-use`, `/disclaimer`, `/comment-policy`.
- [x] **Automated Tests Passing**: 8/8 tests pass (100% success rate).
- [x] **Production Build Clean**: Zero lint or TypeScript compiler errors.

---

## 2. Infrastructure Setup (Vercel / Cloudflare / Node Server)

### Environment Variables
Configure the following environment variables on the production hosting platform:

```env
NEXT_PUBLIC_SITE_URL=https://www.mediabirdmag.com
NEXT_PUBLIC_SITE_NAME="Media Bird Magazine"
NEXT_PUBLIC_SITE_TAGLINE="Telling It Slow, Saying It Right!"
NEXT_PUBLIC_CONTACT_EMAIL=mediabirdmag@gmail.com

# Headless CMS Connection
CMS_BASE_URL=https://cms.mediabirdmag.com/api/v1
CMS_API_KEY=cms_live_production_key_here
CMS_SITE_SLUG=mediabird
CMS_PREVIEW_SECRET=your_secure_preview_secret_token

# Google AdSense Production Credentials
NEXT_PUBLIC_ADSENSE_PUB_ID=ca-pub-5273119900162802
NEXT_PUBLIC_ADSENSE_HOST_ID=ca-host-pub-2644536267352236

# Analytics & Meta
NEXT_PUBLIC_GA_ID=G-SBLJQNLZVE
NEXT_PUBLIC_ADS_TAG=AW-16609865870
NEXT_PUBLIC_FB_VERIFICATION=oeeogphygbasb6bsxhri29580ycm57
```

---

## 3. DNS Cutover Execution

1. **Lower TTL**: 24 hours prior to cutover, reduce DNS TTL on `mediabirdmag.com` and `www.mediabirdmag.com` to 300 seconds (5 minutes).
2. **Deploy Frontend**: Deploy `wwwmediabird` to production hosting (e.g., Vercel, AWS Amplify, or Docker container).
3. **Verify Preview**: Verify preview deployment URL before repointing domain.
4. **Update CNAME / A Records**:
   - Point `www.mediabirdmag.com` CNAME to `cname.vercel-dns.com` (or production host target).
   - Point root `mediabirdmag.com` A record to designated production IP addresses with auto-redirect to `www`.
5. **SSL Certificate**: Verify automatic Let's Encrypt / Cloudflare SSL certificate provisioning.

---

## 4. Post-Cutover Verification

Immediately following DNS propagation:

1. **Inspect Live Homepage**: Confirm typography, logo, 5 categories, and latest articles load.
2. **Inspect Category Archives**: Click through `/category/culture/`, `/category/leisure/`, `/category/newscast/`, `/category/odyssey/`, `/category/rendezvous/`.
3. **Inspect Article Detail Permalinks**: Test sample articles (e.g. `/why-are-the-older-cartoons-still-appealing/`) to ensure 200 OK.
4. **Verify AdSense Delivery**: Open browser DevTools Network tab and confirm `adsbygoogle.js` and funding choices scripts return 200 OK without console errors.
5. **Verify Ads.txt**: Query `curl -I https://www.mediabirdmag.com/ads.txt` and confirm valid plain text response.
6. **Verify RSS Redirect**: Query `curl -I https://www.mediabirdmag.com/feed/` and confirm HTTP 301 to `/api/rss`.
7. **Submit XML Sitemap**: In Google Search Console, submit `https://www.mediabirdmag.com/sitemap.xml`.
