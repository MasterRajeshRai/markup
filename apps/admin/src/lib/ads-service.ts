import fs from 'fs';
import path from 'path';

export interface WaterfallTier {
  id: string;
  name: string;
  type: 'adsense' | 'gam' | 'direct_sponsor' | 'affiliate' | 'house_ad' | 'html';
  adUnitId?: string;
  provider: string;
  slotOrCode: string;
  targetUrl?: string;
  cpmFloor?: number;
  timeoutMs: number;
  condition: 'on_no_fill' | 'on_timeout' | 'on_adblock' | 'always';
  isActive: boolean;
}

export interface PlacementTargetPages {
  home: boolean;
  article: boolean;
  category: boolean;
  archive: boolean;
  other: boolean;
}

export interface PlacementTargetDevices {
  desktop: boolean;
  tablet: boolean;
  mobile: boolean;
}

export interface AdPlacementItem {
  id: string;
  name: string;
  key: string;
  description: string;
  location: string;
  dimensions: string;
  status: 'ACTIVE' | 'PAUSED';
  targetPages?: PlacementTargetPages;
  devices?: PlacementTargetDevices;
  waterfall: WaterfallTier[];
  totalImpressions: number;
  fillRate: number;
  earnings30d: number;
}

export interface AdUnitItem {
  id: string;
  name: string;
  slotId: string;
  placement:
    | 'header_leaderboard'
    | 'top_nav_banner'
    | 'in_article'
    | 'in_article_p2'
    | 'in_article_p5'
    | 'in_article_p8'
    | 'article_top'
    | 'article_bottom'
    | 'sidebar_rectangle'
    | 'sidebar_sticky'
    | 'in_feed'
    | 'home_section_breaks'
    | 'mobile_sticky_footer'
    | 'category_header'
    | 'footer_banner'
    | 'interstitial_exit'
    | 'custom'
    | string;
  format:
    | 'responsive'
    | 'fixed_728x90'
    | 'fixed_970x250'
    | 'fixed_970x90'
    | 'fixed_300x250'
    | 'fixed_300x600'
    | 'fixed_160x600'
    | 'fixed_320x50'
    | 'fixed_320x100'
    | 'multiplex'
    | 'fluid_native'
    | string;
  deviceTargeting: 'all' | 'desktop_only' | 'mobile_only' | 'tablet_only' | 'desktop_tablet' | 'mobile_tablet' | string;
  isActive: boolean;
  priority: number;
  customFallbackHtml?: string;
  impressions30d: number;
  clicks30d: number;
  ctr: number;
  earnings30d: number;
  // Extended Enterprise Ad Controls
  provider?: 'adsense' | 'gam' | 'direct_sponsor' | 'affiliate' | 'house_ad' | 'html' | 'custom_script';
  adCodeSnippet?: string;
  publisherId?: string;
  autoRefreshEnabled?: boolean;
  refreshIntervalSeconds?: number;
  lazyLoadEnabled?: boolean;
  showAdBadge?: boolean;
  badgeText?: string;
  cpmFloor?: number;
  cardStyle?: boolean;
  targetUrl?: string;
  notes?: string;
  fallbackChain?: WaterfallTier[];
}

export type AdPlacementLocation = AdUnitItem['placement'];
export type AdFormatType = AdUnitItem['format'];
export type AdDeviceTargeting = AdUnitItem['deviceTargeting'];

export interface AdSenseSettings {
  publisherId: string; // e.g. "ca-pub-7182938491029384"
  autoAdsEnabled: boolean;
  lazyLoadEnabled: boolean;
  consentModeV2: boolean;
  testMode: boolean;
  adBlockerNoticeEnabled: boolean;
  minWordCountForAds: number;
  autoInjectParagraphs: number[]; // e.g. [2, 5, 8]
  excludedCategories: string[];
}


function getAdsConfigFilePath(): string {
  const candidates = [
    path.join(process.cwd(), 'src', 'data', 'ads-config.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'ads-config.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

let hasLoadedAdsFromDisk = false;

function loadAdsFromDisk(): void {
  if (hasLoadedAdsFromDisk) return;
  hasLoadedAdsFromDisk = true;
  try {
    const filePath = getAdsConfigFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed.settings) MOCK_ADSENSE_SETTINGS = { ...MOCK_ADSENSE_SETTINGS, ...parsed.settings };
      if (Array.isArray(parsed.adUnits)) MOCK_AD_UNITS = parsed.adUnits;
      if (Array.isArray(parsed.placements)) MOCK_AD_PLACEMENTS = parsed.placements;
      if (typeof parsed.adsTxt === 'string') MOCK_ADS_TXT = parsed.adsTxt;
    }
  } catch (err) {
    console.error('Failed to load ads config from disk:', err);
  }
}

function persistAdsToDisk(): void {
  try {
    const filePath = getAdsConfigFilePath();
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(
      filePath,
      JSON.stringify(
        {
          settings: MOCK_ADSENSE_SETTINGS,
          adUnits: MOCK_AD_UNITS,
          placements: MOCK_AD_PLACEMENTS,
          adsTxt: MOCK_ADS_TXT,
        },
        null,
        2
      ),
      'utf8'
    );
  } catch (err) {
    console.error('Failed to write ads config to disk:', err);
  }
}

let MOCK_ADSENSE_SETTINGS: AdSenseSettings = {
  publisherId: 'ca-pub-7489201948271049',
  autoAdsEnabled: true,
  lazyLoadEnabled: true,
  consentModeV2: true,
  testMode: false,
  adBlockerNoticeEnabled: true,
  minWordCountForAds: 450,
  autoInjectParagraphs: [2, 5, 9],
  excludedCategories: ['privacy-policy', 'terms-of-service'],
};

let MOCK_ADS_TXT = `google.com, pub-7489201948271049, DIRECT, f08c47fec0942fa0
# Authorized Resellers & Header Bidding Partners
rubiconproject.com, 10293, RESELLER, 0bfd66d529a55803
appnexus.com, 4920, RESELLER, f5ab79cb980f86d1
openx.com, 539201, RESELLER, 6a698e2ec38604c6
`;

let MOCK_AD_UNITS: AdUnitItem[] = [
  {
    id: 'ad_header_leaderboard',
    name: 'Top Header Leaderboard (728x90)',
    slotId: '1092837461',
    placement: 'header_leaderboard',
    format: 'responsive',
    deviceTargeting: 'desktop_only',
    isActive: true,
    priority: 1,
    impressions30d: 142800,
    clicks30d: 2140,
    ctr: 1.5,
    earnings30d: 428.5,
  },
  {
    id: 'ad_in_article_p2',
    name: 'In-Article Native Unit (Post Paragraph 2)',
    slotId: '4920194820',
    placement: 'in_article',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 2,
    impressions30d: 285400,
    clicks30d: 5420,
    ctr: 1.9,
    earnings30d: 894.2,
  },
  {
    id: 'ad_in_article_p5',
    name: 'In-Article Mid-Content Unit (Post Paragraph 5)',
    slotId: '8392019481',
    placement: 'in_article',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 3,
    impressions30d: 198200,
    clicks30d: 3180,
    ctr: 1.6,
    earnings30d: 594.6,
  },
  {
    id: 'ad_sidebar_sticky',
    name: 'Sidebar Sticky Half-Page (300x600)',
    slotId: '6192840192',
    placement: 'sidebar_rectangle',
    format: 'fixed_300x600',
    deviceTargeting: 'desktop_only',
    isActive: true,
    priority: 4,
    impressions30d: 94100,
    clicks30d: 1220,
    ctr: 1.3,
    earnings30d: 312.8,
  },
  {
    id: 'ad_mobile_anchor',
    name: 'Mobile Sticky Bottom Anchor (320x50)',
    slotId: '3829104928',
    placement: 'mobile_sticky_footer',
    format: 'fixed_320x50',
    deviceTargeting: 'mobile_only',
    isActive: true,
    priority: 5,
    impressions30d: 310500,
    clicks30d: 6830,
    ctr: 2.2,
    earnings30d: 1042.4,
  },
  {
    "id": "ad_cloudscale_sponsor",
    "name": "Direct Brand Sponsor: CloudScale",
    "provider": "direct_sponsor",
    "slotId": "sponsor_cloudscale_728",
    "placement": "header_leaderboard",
    "format": "fixed_728x90",
    "deviceTargeting": "desktop_only",
    "isActive": true,
    "priority": 6,
    "impressions30d": 48200,
    "clicks30d": 950,
    "ctr": 1.97,
    "earnings30d": 385.6,
    "cpmFloor": 8,
    "targetUrl": "https://cloudscale.net",
    "customFallbackHtml": "<a href=\"https://cloudscale.net\" target=\"_blank\" rel=\"noopener sponsored\"><img src=\"/ads/cloudscale-728.png\" alt=\"CloudScale High-Performance Infrastructure\" /></a>",
    "notes": "Direct paid sponsorship contract with CloudScale Infrastructure (Q4-2026 / 2027)"
  },
  {
    "id": "ad_mediabird_print_house",
    "name": "MediaBird Print Magazine House Ad",
    "provider": "house_ad",
    "slotId": "house_mediabird_quarterly",
    "placement": "header_leaderboard",
    "format": "responsive",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 7,
    "impressions30d": 85200,
    "clicks30d": 1480,
    "ctr": 1.74,
    "earnings30d": 210,
    "targetUrl": "/subscribe",
    "customFallbackHtml": "<div class=\"p-4 border rounded bg-amber-500/10 text-center\"><h4 class=\"font-bold\">Subscribe to MediaBird Quarterly Print Edition</h4><p class=\"text-xs mt-1\">Archival slipcase, linen-bound essays, and exclusive folio plates.</p><a href=\"/subscribe\" class=\"inline-block mt-2 px-3 py-1 bg-amber-600 text-white rounded text-xs font-semibold\">Subscribe Now</a></div>",
    "notes": "In-house subscription promotion for print quarterly edition"
  },
  {
    "id": "ad_adsense_fallback_mid",
    "name": "AdSense Secondary Fallback Unit (Floor $3.50)",
    "provider": "adsense",
    "slotId": "5829104829",
    "placement": "in_article",
    "format": "responsive",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 8,
    "impressions30d": 112000,
    "clicks30d": 1890,
    "ctr": 1.69,
    "earnings30d": 392,
    "cpmFloor": 3.5,
    "notes": "Secondary AdSense fallback unit when primary slot yields no-fill"
  },
  {
    "id": "ad_adsense_fallback_low",
    "name": "AdSense Tertiary Fallback Unit (Floor $1.50)",
    "provider": "adsense",
    "slotId": "9182736450",
    "placement": "in_article",
    "format": "responsive",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 9,
    "impressions30d": 54000,
    "clicks30d": 820,
    "ctr": 1.52,
    "earnings30d": 108,
    "cpmFloor": 1.5,
    "notes": "Tertiary AdSense fallback unit for backfill monetization"
  },
  {
    "id": "ad_bookshop_affiliate",
    "name": "Curated Affiliate Bookshelf (Bookshop.org)",
    "provider": "affiliate",
    "slotId": "aff_bookshop_curated",
    "placement": "in_article",
    "format": "responsive",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 10,
    "impressions30d": 76300,
    "clicks30d": 1640,
    "ctr": 2.15,
    "earnings30d": 412.5,
    "targetUrl": "https://bookshop.org",
    "customFallbackHtml": "<div class=\"p-3 border rounded bg-muted/40 text-center\"><p class=\"text-xs font-semibold\">Support Independent Bookstores</p><p class=\"text-[11px] text-muted-foreground mt-0.5\">Explore the MediaBird Literary Nonfiction Reading List on Bookshop.org.</p><a href=\"https://bookshop.org\" target=\"_blank\" class=\"text-xs text-amber-600 underline font-medium\">Browse Bookshop Shelf &rarr;</a></div>"
  },
  {
    "id": "ad_newsletter_house",
    "name": "MediaBird Newsletter Dispatch Club House Ad",
    "provider": "house_ad",
    "slotId": "house_newsletter_dispatch",
    "placement": "home_section_breaks",
    "format": "fluid_native",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 11,
    "impressions30d": 145000,
    "clicks30d": 3200,
    "ctr": 2.21,
    "earnings30d": 180,
    "targetUrl": "/contact",
    "customFallbackHtml": "<div class=\"p-4 border rounded bg-card text-center\"><h4 class=\"font-bold text-sm\">Join 45,000 Thoughtful Readers</h4><p class=\"text-xs text-muted-foreground mt-1\">Get our Saturday morning essay dispatch directly in your inbox.</p><a href=\"/contact\" class=\"inline-block mt-2 px-3 py-1 bg-amber-600 text-white rounded text-xs font-semibold\">Join Free</a></div>"
  },
  {
    "id": "ad_adsense_billboard_970",
    "name": "Google AdSense Premium Billboard (970x250)",
    "provider": "adsense",
    "slotId": "9702501842",
    "placement": "header_leaderboard",
    "format": "fixed_970x250",
    "deviceTargeting": "desktop_only",
    "isActive": true,
    "priority": 12,
    "impressions30d": 98400,
    "clicks30d": 1820,
    "ctr": 1.85,
    "earnings30d": 492.0,
    "cpmFloor": 5.0,
    "notes": "Large high-impact billboard unit above nav"
  },
  {
    "id": "ad_adsense_rectangle_300",
    "name": "Google AdSense Medium Rectangle (300x250)",
    "provider": "adsense",
    "slotId": "3002509182",
    "placement": "sidebar_rectangle",
    "format": "fixed_300x250",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 13,
    "impressions30d": 184000,
    "clicks30d": 3120,
    "ctr": 1.7,
    "earnings30d": 588.8,
    "cpmFloor": 3.2,
    "notes": "Standard medium rectangle ad for sidebar and in-feed"
  },
  {
    "id": "ad_adsense_multiplex",
    "name": "Google AdSense Multiplex Grid Recommendations",
    "provider": "adsense",
    "slotId": "7182930491",
    "placement": "article_bottom",
    "format": "multiplex",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 14,
    "impressions30d": 210000,
    "clicks30d": 4620,
    "ctr": 2.2,
    "earnings30d": 588.0,
    "cpmFloor": 2.8,
    "notes": "4-card content recommendation grid at article footer"
  },
  {
    "id": "ad_adsense_native_feed",
    "name": "Google AdSense In-Feed Native Stream Card",
    "provider": "adsense",
    "slotId": "4820193857",
    "placement": "in_feed",
    "format": "fluid_native",
    "deviceTargeting": "all",
    "isActive": true,
    "priority": 15,
    "impressions30d": 165000,
    "clicks30d": 2980,
    "ctr": 1.8,
    "earnings30d": 396.0,
    "cpmFloor": 2.4,
    "notes": "Seamless styled native card inside homepage stream"
  },
  {
    "id": "ad_datadog_sponsor",
    "name": "Direct Brand Sponsor: Datadog Cloud Observability",
    "provider": "direct_sponsor",
    "slotId": "sponsor_datadog_728",
    "placement": "header_leaderboard",
    "format": "fixed_728x90",
    "deviceTargeting": "desktop_only",
    "isActive": true,
    "priority": 16,
    "impressions30d": 36000,
    "clicks30d": 790,
    "ctr": 2.19,
    "earnings30d": 342.0,
    "cpmFloor": 9.5,
    "targetUrl": "https://datadoghq.com",
    "customFallbackHtml": "<a href=\"https://datadoghq.com\" target=\"_blank\" rel=\"noopener sponsored\"><img src=\"/ads/datadog-728.png\" alt=\"Datadog Cloud Observability\" /></a>",
    "notes": "Direct B2B enterprise monitoring sponsorship"
  },
  {
    "id": "ad_archival_house",
    "name": "MediaBird Archival Linen-Bound Folio Slipcase",
    "provider": "house_ad",
    "slotId": "house_folio_archival",
    "placement": "sidebar_sticky",
    "format": "fixed_300x600",
    "deviceTargeting": "desktop_only",
    "isActive": true,
    "priority": 17,
    "impressions30d": 62000,
    "clicks30d": 1150,
    "ctr": 1.85,
    "earnings30d": 124.0,
    "targetUrl": "/subscribe",
    "customFallbackHtml": "<div class=\"p-5 border rounded-xl bg-amber-500/10 text-center space-y-2\"><h4 class=\"font-serif font-bold text-base\">MediaBird Archival Folio</h4><p class=\"text-xs text-muted-foreground\">Slipcase edition with letterpress title plates, Smyth-sewn binding, and heavy cotton rag paper.</p><a href=\"/subscribe\" class=\"inline-block px-4 py-1.5 bg-amber-600 text-white rounded text-xs font-semibold\">Reserve Volume</a></div>",
    "notes": "Limited edition archival slipcase house promotion"
  },
];

export function getAdsConfig(): AdSenseSettings {
  return MOCK_ADSENSE_SETTINGS;
}

export function updateAdsConfig(newSettings: Partial<AdSenseSettings>): AdSenseSettings {
  MOCK_ADSENSE_SETTINGS = { ...MOCK_ADSENSE_SETTINGS, ...newSettings };
  return MOCK_ADSENSE_SETTINGS;
}

export function getAdUnits(): AdUnitItem[] {
  loadAdsFromDisk();
  return MOCK_AD_UNITS;
}

export function setAdUnitsList(units: AdUnitItem[]): AdUnitItem[] {
  loadAdsFromDisk();
  MOCK_AD_UNITS = units;
  persistAdsToDisk();
  return MOCK_AD_UNITS;
}

export function addAdUnit(unit: AdUnitItem): AdUnitItem {
  loadAdsFromDisk();
  MOCK_AD_UNITS.push(unit);
  persistAdsToDisk();
  return unit;
}

export function updateAdUnit(id: string, updates: Partial<AdUnitItem>): AdUnitItem | null {
  loadAdsFromDisk();
  const target = MOCK_AD_UNITS.find((u) => u.id === id);
  if (!target) return null;
  Object.assign(target, updates);
  persistAdsToDisk();
  return target;
}

export function deleteAdUnit(id: string): boolean {
  loadAdsFromDisk();
  const initial = MOCK_AD_UNITS.length;
  MOCK_AD_UNITS = MOCK_AD_UNITS.filter((u) => u.id !== id);
  persistAdsToDisk();
  return MOCK_AD_UNITS.length < initial;
}

export function getAdsTxt(): string {
  return MOCK_ADS_TXT;
}

export function setAdsTxtContent(content: string): string {
  MOCK_ADS_TXT = content;
  return MOCK_ADS_TXT;
}

export function getAdsAnalytics() {
  const totalImpressions = MOCK_AD_UNITS.reduce((acc, u) => acc + u.impressions30d, 0);
  const totalClicks = MOCK_AD_UNITS.reduce((acc, u) => acc + u.clicks30d, 0);
  const totalEarnings = MOCK_AD_UNITS.reduce((acc, u) => acc + u.earnings30d, 0);
  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;
  const avgEcpm = totalImpressions > 0 ? totalEarnings / (totalImpressions / 1000) : 0;

  return {
    totalImpressions,
    totalClicks,
    totalEarnings: Math.round(totalEarnings * 100) / 100,
    avgCtr: Math.round(avgCtr * 100) / 100,
    avgEcpm: Math.round(avgEcpm * 100) / 100,
  };
}

/**
 * Injects AdSense ad slots into raw HTML or article content blocks
 * according to configured paragraph frequencies and word count thresholds.
 */
export function injectAdSenseIntoHtml(
  contentHtml: string,
  options?: {
    categorySlug?: string;
    adsDisabled?: boolean;
  }
): string {
  if (options?.adsDisabled) {
    return contentHtml;
  }

  const settings = getAdsConfig();

  // Check category exclusions
  if (
    options?.categorySlug &&
    settings.excludedCategories.map((c) => c.toLowerCase()).includes(options.categorySlug.toLowerCase())
  ) {
    return contentHtml;
  }

  // Count words
  const textOnly = contentHtml.replace(/<[^>]*>/g, ' ');
  const wordCount = textOnly.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < settings.minWordCountForAds) {
    return contentHtml;
  }

  const inArticleUnits = getAdUnits().filter(
    (u) => u.isActive && (u.placement === 'in_article' || u.placement === 'custom')
  );
  if (inArticleUnits.length === 0) {
    return contentHtml;
  }

  // Split paragraphs
  const paragraphs = contentHtml.split(/(<\/p>)/i);
  let pCount = 0;
  let unitIndex = 0;
  const result: string[] = [];

  for (let i = 0; i < paragraphs.length; i++) {
    const chunk = paragraphs[i];
    result.push(chunk);

    if (chunk.toLowerCase() === '</p>') {
      pCount++;
      if (settings.autoInjectParagraphs.includes(pCount)) {
        const unit = inArticleUnits[unitIndex % inArticleUnits.length];
        unitIndex++;

        const adMarkup = `
<!-- Google AdSense In-Article Slot (${unit.name}) -->
<div class="cms-ad-slot cms-ad-in-article" data-slot="${unit.slotId}" style="margin: 28px 0; text-align: center; min-height: 90px; clear: both;">
  <ins class="adsbygoogle"
       style="display:block; text-align:center;"
       data-ad-layout="in-article"
       data-ad-format="fluid"
       data-ad-client="${settings.publisherId}"
       data-ad-slot="${unit.slotId}"
       ${settings.testMode ? 'data-adtest="on"' : ''}></ins>
</div>
`;
        result.push(adMarkup);
      }
    }
  }

  return result.join('');
}


let MOCK_AD_PLACEMENTS: AdPlacementItem[] = [
  {
    id: 'plc_below_nav_leaderboard',
    name: 'Below Navigation Multi-Size Leaderboard',
    key: 'below_nav_leaderboard',
    description: 'High-impact multi-size billboard/leaderboard unit positioned immediately below the primary header navigation across all site pages.',
    location: 'Global Site Header (Below Navigation)',
    dimensions: '970x250 (Default) / 970x90 / 728x90',
    status: 'ACTIVE',
    totalImpressions: 156000,
    fillRate: 99.2,
    earnings30d: 485.0,
    waterfall: [
      {
        id: 'tier_below_nav_adsense',
        name: 'Google AdSense Premium Billboard (970x250)',
        type: 'adsense',
        adUnitId: 'ad_adsense_billboard_970',
        provider: 'Google AdSense',
        slotOrCode: '9702501842',
        cpmFloor: 5.0,
        timeoutMs: 600,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_below_nav_leaderboard_fallback',
        name: 'Top Header Leaderboard (728x90)',
        type: 'adsense',
        adUnitId: 'ad_header_leaderboard',
        provider: 'Google AdSense',
        slotOrCode: '1092837461',
        cpmFloor: 3.5,
        timeoutMs: 400,
        condition: 'on_no_fill',
        isActive: true,
      },
      {
        id: 'tier_below_nav_house',
        name: 'MediaBird Print Magazine House Ad',
        type: 'house_ad',
        provider: 'MediaBird In-House Publishing',
        slotOrCode: 'Subscribe to quarterly print dispatch with archival bookplate.',
        targetUrl: '/subscribe',
        timeoutMs: 200,
        condition: 'on_timeout',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_header_leaderboard',
    name: 'Top Header Leaderboard (Global)',
    key: 'header_leaderboard',
    description: 'Premier above-the-fold display position across all site pages.',
    location: 'Global Site Header (Above Nav)',
    dimensions: '728x90 / Responsive Fluid',
    status: 'ACTIVE',
    totalImpressions: 142800,
    fillRate: 99.4,
    earnings30d: 428.5,
    waterfall: [
      {
        id: 'tier_h1',
        name: 'Google AdSense Leaderboard',
        type: 'adsense',
        adUnitId: 'ad_header_leaderboard',
        provider: 'Google AdSense',
        slotOrCode: '1092837461',
        cpmFloor: 4.5,
        timeoutMs: 650,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_h2',
        name: 'Direct Brand Sponsor: CloudScale',
        type: 'direct_sponsor',
        provider: 'CloudScale Infrastructure Direct',
        slotOrCode: '<a href="https://cloudscale.net"><img src="/ads/cloudscale-728.png" alt="CloudScale" /></a>',
        targetUrl: 'https://cloudscale.net',
        cpmFloor: 8.0,
        timeoutMs: 400,
        condition: 'on_no_fill',
        isActive: true,
      },
      {
        id: 'tier_h3',
        name: 'MediaBird Print Magazine House Ad',
        type: 'house_ad',
        provider: 'MediaBird In-House Publishing',
        slotOrCode: 'Subscribe to quarterly print dispatch with archival bookplate.',
        targetUrl: '/subscribe',
        timeoutMs: 200,
        condition: 'on_timeout',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_home_section_breaks',
    name: 'Homepage Section Breaks (Culture, Newscast, Rendezvous)',
    key: 'home_section_break',
    description: 'Native horizontal divider ad units inserted between homepage editorial verticals.',
    location: 'Homepage Feed (Inter-Section Dividers)',
    dimensions: 'Responsive In-Feed Fluid',
    status: 'ACTIVE',
    totalImpressions: 215300,
    fillRate: 98.7,
    earnings30d: 684.2,
    waterfall: [
      {
        id: 'tier_hb1',
        name: 'Primary In-Feed Native Unit',
        type: 'adsense',
        provider: 'Google AdSense Native',
        slotOrCode: '3940192841',
        cpmFloor: 3.8,
        timeoutMs: 600,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_hb2',
        name: 'Heritage Archive Trust Sponsor Unit',
        type: 'direct_sponsor',
        provider: 'Heritage Archive Trust',
        slotOrCode: 'Preserving 100 years of literary marginalia and slow reportage.',
        targetUrl: 'https://heritagearchive.uk',
        timeoutMs: 400,
        condition: 'on_no_fill',
        isActive: true,
      },
      {
        id: 'tier_hb3',
        name: 'MediaBird Newsletter Dispatch Club',
        type: 'house_ad',
        provider: 'MediaBird Editorial',
        slotOrCode: 'Join 45,000 thoughtful readers receiving our Saturday morning essay dispatch.',
        targetUrl: '/contact',
        timeoutMs: 200,
        condition: 'on_timeout',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_article_mid1',
    name: 'In-Article Primary Break (Post Paragraph 2)',
    key: 'article_in_content_1',
    description: 'High-visibility native unit placed right after paragraph 2 of long-form articles.',
    location: 'Article Body (Post P2)',
    dimensions: 'Responsive Fluid Native',
    status: 'ACTIVE',
    totalImpressions: 285400,
    fillRate: 99.1,
    earnings30d: 894.2,
    waterfall: [
      {
        id: 'tier_a1',
        name: 'AdSense In-Article Slot',
        type: 'adsense',
        adUnitId: 'ad_in_article_p2',
        provider: 'Google AdSense',
        slotOrCode: '4920194820',
        cpmFloor: 5.2,
        timeoutMs: 600,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_a2',
        name: 'Curated Affiliate Bookshelf (Bookshop.org)',
        type: 'affiliate',
        provider: 'Bookshop.org Partner Program',
        slotOrCode: 'Support independent bookstores with curated slow reading recommendations.',
        targetUrl: 'https://bookshop.org',
        timeoutMs: 350,
        condition: 'on_no_fill',
        isActive: true,
      },
      {
        id: 'tier_a3',
        name: 'MediaBird Audio Stories Podcast Teaser',
        type: 'house_ad',
        provider: 'MediaBird Audio',
        slotOrCode: 'Listen to narrated versions of our investigative deep-dives on Apple Podcasts.',
        targetUrl: '/podcasts',
        timeoutMs: 200,
        condition: 'on_adblock',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_article_mid2',
    name: 'In-Article Mid-Content #2 (Post Paragraph 5)',
    key: 'article_in_content_2',
    description: 'Secondary engagement slot placed midway through long-read articles (1,200+ words).',
    location: 'Article Body (Post P5)',
    dimensions: 'Responsive Fluid Native',
    status: 'ACTIVE',
    totalImpressions: 198200,
    fillRate: 97.9,
    earnings30d: 594.6,
    waterfall: [
      {
        id: 'tier_a2_1',
        name: 'AdSense Secondary Native Slot',
        type: 'adsense',
        adUnitId: 'ad_in_article_p5',
        provider: 'Google AdSense',
        slotOrCode: '8392019481',
        cpmFloor: 4.0,
        timeoutMs: 600,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_a2_2',
        name: 'Oxford Fellowship for Literary Nonfiction',
        type: 'direct_sponsor',
        provider: 'Oxford Writing Institute',
        slotOrCode: 'Applications open for 2027 residential fellowship in narrative reporting.',
        targetUrl: 'https://oxfordlit.org/fellowship',
        timeoutMs: 300,
        condition: 'on_no_fill',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_sidebar_sticky',
    name: 'Sidebar Sticky Half-Page (300x600)',
    key: 'sidebar_sticky',
    description: 'High-impact sticky rail unit that accompanies readers as they scroll through long stories.',
    location: 'Desktop Article Sidebar (Sticky)',
    dimensions: '300x600 Half-Page',
    status: 'ACTIVE',
    totalImpressions: 94100,
    fillRate: 98.2,
    earnings30d: 312.8,
    waterfall: [
      {
        id: 'tier_s1',
        name: 'Google AdSense 300x600 Half-Page',
        type: 'adsense',
        adUnitId: 'ad_sidebar_sticky',
        provider: 'Google AdSense',
        slotOrCode: '6192840192',
        cpmFloor: 6.5,
        timeoutMs: 750,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_s2',
        name: 'Quarterly Print Anthology House Banner',
        type: 'house_ad',
        provider: 'MediaBird Publishing',
        slotOrCode: '<img src="/ads/anthology-300x600.png" alt="MediaBird Anthology" />',
        targetUrl: '/shop',
        timeoutMs: 250,
        condition: 'on_no_fill',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_mobile_footer',
    name: 'Mobile Sticky Footer Anchor (320x50)',
    key: 'mobile_sticky_footer',
    description: 'Fixed bottom anchor banner visible on smartphone screens.',
    location: 'Mobile Viewport Bottom (Sticky Fixed)',
    dimensions: '320x50 Anchor',
    status: 'ACTIVE',
    totalImpressions: 310500,
    fillRate: 99.6,
    earnings30d: 1042.4,
    waterfall: [
      {
        id: 'tier_m1',
        name: 'AdSense Mobile Sticky Anchor',
        type: 'adsense',
        adUnitId: 'ad_mobile_anchor',
        provider: 'Google AdSense',
        slotOrCode: '3829104928',
        cpmFloor: 3.5,
        timeoutMs: 500,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_m2',
        name: 'MediaBird Mobile App Prompt',
        type: 'house_ad',
        provider: 'MediaBird Digital',
        slotOrCode: 'Install MediaBird Web App for distraction-free offline reading.',
        targetUrl: '/app',
        timeoutMs: 200,
        condition: 'on_no_fill',
        isActive: true,
      },
    ],
  },
  {
    id: 'plc_category_grid_list_break',
    name: 'Category Grid-List Divider Leaderboard',
    key: 'category_grid_list_break',
    description: 'Premier responsive multi-size billboard placed seamlessly between the featured grid and chronological archive list on category & archive pages.',
    location: 'Category & Archive Pages (Between Grid and List Sections)',
    dimensions: '970x250 / 970x90 / 728x90 / Responsive Fluid',
    status: 'ACTIVE',
    totalImpressions: 189200,
    fillRate: 98.9,
    earnings30d: 592.5,
    waterfall: [
      {
        id: 'tier_cat_break_adsense',
        name: 'Category In-Feed Responsive Unit',
        type: 'adsense',
        adUnitId: 'ad_category_grid_list_break',
        provider: 'Google AdSense',
        slotOrCode: '8102934105',
        cpmFloor: 4.2,
        timeoutMs: 600,
        condition: 'always',
        isActive: true,
      },
      {
        id: 'tier_cat_break_sponsor',
        name: 'Direct Brand Sponsor: Datadog Cloud Observability',
        type: 'direct_sponsor',
        adUnitId: 'ad_datadog_sponsor',
        provider: 'Datadog Partner Network',
        slotOrCode: 'Modern monitoring and security for cloud-scale applications.',
        targetUrl: 'https://datadoghq.com',
        cpmFloor: 9.5,
        timeoutMs: 400,
        condition: 'on_no_fill',
        isActive: true,
      },
      {
        id: 'tier_cat_break_house',
        name: 'MediaBird Audio Stories Podcast Teaser',
        type: 'house_ad',
        provider: 'MediaBird Audio',
        slotOrCode: 'Listen to narrated versions of our investigative deep-dives on Apple Podcasts.',
        targetUrl: '/podcasts',
        timeoutMs: 200,
        condition: 'on_timeout',
        isActive: true,
      },
    ],
  },
];

export function getAdPlacements(): AdPlacementItem[] {
  loadAdsFromDisk();
  return MOCK_AD_PLACEMENTS;
}

export function setAdPlacementsList(placements: AdPlacementItem[]): AdPlacementItem[] {
  loadAdsFromDisk();
  MOCK_AD_PLACEMENTS = placements;
  persistAdsToDisk();
  return MOCK_AD_PLACEMENTS;
}

export function updateAdPlacement(id: string, updates: Partial<AdPlacementItem>): AdPlacementItem | null {
  const target = MOCK_AD_PLACEMENTS.find((p) => p.id === id);
  if (!target) return null;
  Object.assign(target, updates);
  return target;
}

export function addAdPlacement(placement: AdPlacementItem): AdPlacementItem {
  MOCK_AD_PLACEMENTS.push(placement);
  return placement;
}

export function deleteAdPlacement(id: string): boolean {
  const initial = MOCK_AD_PLACEMENTS.length;
  MOCK_AD_PLACEMENTS = MOCK_AD_PLACEMENTS.filter((p) => p.id !== id);
  persistAdsToDisk();
  return MOCK_AD_PLACEMENTS.length < initial;
}

export function getPlacementByKey(key: string): AdPlacementItem | undefined {
  loadAdsFromDisk();
  return MOCK_AD_PLACEMENTS.find((p) => p.key === key);
}
