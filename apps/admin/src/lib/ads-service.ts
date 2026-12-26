import fs from 'fs';
import path from 'path';
import { prisma } from '@headless/database';

export interface WaterfallTier {
  id: string;
  name: string;
  type: 'adsense' | 'gam' | 'direct_sponsor' | 'affiliate' | 'house_ad' | 'html' | 'custom_html';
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
  assignedUnitId?: string;
  targetPages?: PlacementTargetPages;
  devices?: PlacementTargetDevices;
  waterfall: WaterfallTier[];
  totalImpressions: number;
  totalClicks?: number;
  ctr?: number;
  fillRate: number;
  earnings30d: number;
}

export interface AdUnitItem {
  id: string;
  name: string;
  slotId: string;
  placement: string;
  format: string;
  deviceTargeting: 'all' | 'desktop_only' | 'mobile_only' | 'tablet_only' | 'desktop_tablet' | 'mobile_tablet' | string;
  isActive: boolean;
  priority: number;
  customFallbackHtml?: string;
  impressions30d: number;
  clicks30d: number;
  ctr: number;
  earnings30d: number;
  provider?: 'adsense' | 'gam' | 'direct_sponsor' | 'affiliate' | 'house_ad' | 'html' | 'custom_html' | 'custom_script';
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
  publisherId: string;
  autoAdsEnabled: boolean;
  lazyLoadEnabled: boolean;
  consentModeV2: boolean;
  testMode: boolean;
  adBlockerNoticeEnabled: boolean;
  minWordCountForAds: number;
  autoInjectParagraphs: number[];
  excludedCategories: string[];
  unitsSchemaVersion?: string;
}

export interface AdsConfigBundle {
  settings: AdSenseSettings;
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  adsTxt: string;
}

const ADS_SETTING_KEY = 'ads_monetization_config';
const LEGACY_FAKE_PUB_ID = 'ca-pub-7489201948271049';
const REAL_DEFAULT_PUB_ID = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'ca-pub-5273119900162802';
const UNITS_SCHEMA_VERSION = 'v2_mediabird_8_units';

const KNOWN_FAKE_SLOTS = new Set([
  '1092837461',
  '4920194820',
  '8392019481',
  '6192840192',
  '3829104928',
  '3940192841',
  '8102934101',
  '8102934102',
  '8102934103',
  '8102934104',
  '8102934105',
  '8102934106',
  '8102934107',
  '9702501842',
  '5829104829',
  '9182736450',
  '3002509182',
  '7182930491',
  '4820193857',
  'test',
]);

const DEFAULT_ADSENSE_SETTINGS: AdSenseSettings = {
  publisherId: REAL_DEFAULT_PUB_ID,
  autoAdsEnabled: false,
  lazyLoadEnabled: true,
  consentModeV2: true,
  testMode: false,
  adBlockerNoticeEnabled: false,
  minWordCountForAds: 450,
  autoInjectParagraphs: [2, 5, 9],
  excludedCategories: ['privacy-policy', 'terms-of-use'],
  unitsSchemaVersion: UNITS_SCHEMA_VERSION,
};

const DEFAULT_ADS_TXT = `google.com, ${REAL_DEFAULT_PUB_ID.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`;

/**
 * The 8 clean, standardized MediaBird Magazine Ad Units.
 */
export const DEFAULT_AD_UNITS: AdUnitItem[] = [
  {
    id: 'unit_mobile_footer',
    name: 'Mobile Footer',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'mobile_sticky_footer',
    format: 'fixed_320x50',
    deviceTargeting: 'mobile_only',
    isActive: true,
    priority: 1,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_large_leaderboard',
    name: 'Large Leaderboard',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'home_section_breaks',
    format: 'fixed_970x90',
    deviceTargeting: 'all',
    isActive: true,
    priority: 2,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_header',
    name: 'Header',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'below_nav_leaderboard',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 3,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_skyscrapper',
    name: 'Skyscrapper',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'article_sidebar',
    format: 'fixed_300x600',
    deviceTargeting: 'desktop_only',
    isActive: true,
    priority: 4,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_billboard',
    name: 'Billboard',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '8320682415',
    placement: 'home_lead_after',
    format: 'fixed_970x250',
    deviceTargeting: 'all',
    isActive: true,
    priority: 5,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_responsive_square',
    name: 'Responsive Square',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'in_article',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 6,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_medium_rectangle',
    name: 'Medium Rectangle',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'article_in_content_2',
    format: 'fixed_300x250',
    deviceTargeting: 'all',
    isActive: true,
    priority: 7,
    showAdBadge: true,
    badgeText: 'Advertisement',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'unit_multiplex_ads',
    name: 'Multiplex Ads',
    provider: 'adsense',
    publisherId: REAL_DEFAULT_PUB_ID,
    slotId: '',
    placement: 'article_bottom',
    format: 'multiplex',
    deviceTargeting: 'all',
    isActive: true,
    priority: 8,
    showAdBadge: true,
    badgeText: 'Recommended',
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
];

function makeTierFromUnit(unit: AdUnitItem, suffix = '1'): WaterfallTier {
  const provider = String(unit.provider || 'adsense').toLowerCase();
  const tierType: WaterfallTier['type'] =
    provider === 'direct_sponsor'
      ? 'direct_sponsor'
      : provider === 'affiliate'
      ? 'affiliate'
      : provider === 'house_ad'
      ? 'house_ad'
      : provider === 'html' || provider === 'custom_html' || provider === 'custom_script'
      ? 'custom_html'
      : provider === 'gam'
      ? 'gam'
      : 'adsense';

  return {
    id: `tier_${unit.id}_${suffix}`,
    name: unit.name,
    type: tierType,
    adUnitId: unit.id,
    provider: tierType === 'adsense' ? 'Google AdSense' : unit.provider || 'Google AdSense',
    slotOrCode: unit.adCodeSnippet || unit.customFallbackHtml || unit.slotId || '',
    targetUrl: unit.targetUrl,
    cpmFloor: unit.cpmFloor,
    timeoutMs: 600,
    condition: 'always',
    isActive: unit.isActive !== false,
  };
}

function makeDefaultPlacement(
  id: string,
  key: string,
  name: string,
  location: string,
  dimensions: string,
  description: string,
  units: AdUnitItem[],
  unitId: string,
  targetPages?: PlacementTargetPages,
  devices?: PlacementTargetDevices
): AdPlacementItem {
  const unit = units.find((u) => u.id === unitId);
  return {
    id,
    key,
    name,
    location,
    dimensions,
    description,
    status: 'ACTIVE',
    assignedUnitId: unit?.id,
    targetPages: targetPages || {
      home: true,
      article: true,
      category: true,
      archive: true,
      other: true,
    },
    devices: devices || { desktop: true, tablet: true, mobile: true },
    totalImpressions: 0,
    totalClicks: 0,
    ctr: 0,
    fillRate: 0,
    earnings30d: 0,
    waterfall: unit ? [makeTierFromUnit(unit, key)] : [],
  };
}

function buildDefaultPlacements(units: AdUnitItem[]): AdPlacementItem[] {
  return [
    makeDefaultPlacement(
      'plc_below_nav_leaderboard',
      'below_nav_leaderboard',
      'Below Navigation Header',
      'Global Site Header (Below Navigation)',
      '970×90 / Responsive',
      'High-visibility header unit rendered immediately below the main navigation bar.',
      units,
      'unit_header',
      { home: false, article: true, category: true, archive: true, other: false }
    ),
    makeDefaultPlacement(
      'plc_hero_section_between_slides',
      'hero_section_between_slides',
      'Hero Section Beween Slides',
      'Homepage Hero Slider (Slide #3)',
      'Responsive Large (Auto)',
      'Large, uncluttered Google AdSense responsive ad displayed as the 3rd slide inside the homepage hero carousel.',
      units,
      'unit_responsive_square',
      { home: true, article: false, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_home_lead_after',
      'home_lead_after',
      'Homepage Hero Billboard',
      'Homepage (Below Lead Slider)',
      '970×250 Billboard',
      'Premier billboard display unit directly beneath the homepage hero slider.',
      units,
      'unit_billboard',
      { home: true, article: false, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_home_section_breaks',
      'home_section_breaks',
      'Homepage Section Breaks',
      'Homepage (Between Category Sections)',
      '970×90 Large Leaderboard',
      'Horizontal display break placed between editorial category sections on the homepage.',
      units,
      'unit_large_leaderboard',
      { home: true, article: false, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_home_sidebar_sticky',
      'home_sidebar_sticky',
      'Homepage Sticky Sidebar',
      'Homepage Right Rail (Sticky)',
      '300×600 Skyscrapper',
      'Tall sticky right-rail ad following readers down the homepage editorial grid.',
      units,
      'unit_skyscrapper',
      { home: true, article: false, category: false, archive: false, other: false },
      { desktop: true, tablet: false, mobile: false }
    ),
    makeDefaultPlacement(
      'plc_article_top',
      'article_top',
      'Article Top Banner',
      'Article Page (Above Body)',
      '970×90 Large Leaderboard',
      'Horizontal display unit positioned directly above the article body.',
      units,
      'unit_large_leaderboard',
      { home: false, article: true, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_in_article',
      'in_article',
      'In-Article Mid Content',
      'Article Body (Primary)',
      'Responsive Square',
      'High-viewability responsive square placed inside article body content.',
      units,
      'unit_responsive_square',
      { home: false, article: true, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_article_in_content_2',
      'article_in_content_2',
      'In-Article End of Body',
      'Article Body (Lower / End)',
      '300×250 Medium Rectangle',
      'Secondary engagement unit displayed at the end of the article body before author bio.',
      units,
      'unit_medium_rectangle',
      { home: false, article: true, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_article_bottom',
      'article_bottom',
      'Article Bottom Multiplex',
      'Article Page (Below Body)',
      'Multiplex (autorelaxed)',
      'Native Multiplex recommendation grid shown right below articles.',
      units,
      'unit_multiplex_ads',
      { home: false, article: true, category: false, archive: false, other: false }
    ),
    makeDefaultPlacement(
      'plc_article_sidebar',
      'article_sidebar',
      'Article Sticky Sidebar',
      'Article Right Rail (Sticky)',
      '300×600 Skyscrapper',
      'Tall sticky sidebar rail unit accompanying readers through long-form stories.',
      units,
      'unit_skyscrapper',
      { home: false, article: true, category: false, archive: false, other: false },
      { desktop: true, tablet: false, mobile: false }
    ),
    makeDefaultPlacement(
      'plc_category_in_feed',
      'category_in_feed',
      'Category, Archive & Search',
      'Category / Articles / Search Feeds',
      'Responsive Square',
      'In-feed placement between grid and list sections on category, archive, and search pages.',
      units,
      'unit_responsive_square',
      { home: false, article: false, category: true, archive: true, other: true }
    ),
    makeDefaultPlacement(
      'plc_footer_banner',
      'footer_banner',
      'Above-Footer Leaderboard',
      'Global Page Footer (Above Footer)',
      '970×90 Large Leaderboard',
      'Full-width leaderboard positioned cleanly above the global site footer.',
      units,
      'unit_large_leaderboard',
      { home: true, article: true, category: true, archive: true, other: false }
    ),
    makeDefaultPlacement(
      'plc_sticky_footer_bottom',
      'sticky_footer_bottom',
      'Sticky Footer Bottom',
      'Viewport Bottom (Fixed Anchor)',
      '970×90 / 728×90 / Responsive',
      'Dismissible bottom anchor banner pinned to the bottom of desktop and tablet viewports.',
      units,
      'unit_large_leaderboard',
      { home: true, article: true, category: true, archive: true, other: false },
      { desktop: true, tablet: true, mobile: false }
    ),
    makeDefaultPlacement(
      'plc_mobile_sticky_footer',
      'mobile_sticky_footer',
      'Mobile Sticky Footer',
      'Mobile Viewport Bottom (Fixed Anchor)',
      '320×50 Mobile Footer',
      'Dismissible bottom anchor banner shown exclusively on mobile viewports.',
      units,
      'unit_mobile_footer',
      { home: true, article: true, category: true, archive: true, other: false },
      { desktop: false, tablet: false, mobile: true }
    ),
  ];
}

export const DEFAULT_AD_PLACEMENTS: AdPlacementItem[] = buildDefaultPlacements(DEFAULT_AD_UNITS);

const CANONICAL_PLACEMENT_ALIASES: Record<string, string[]> = {
  below_nav_leaderboard: ['header_leaderboard', 'top_nav_banner'],
  hero_section_between_slides: ['hero_slide_3', 'hero_between_slides'],
  home_section_breaks: ['home_section_break'],
  in_article: ['article_in_content_1', 'in_article_p2'],
  article_in_content_2: ['in_article_p5'],
  category_in_feed: ['category_grid_list_break', 'in_feed'],
  article_sidebar: ['sidebar_sticky'],
  home_sidebar_sticky: ['sidebar_sticky'],
  footer_banner: ['footer_above'],
  sticky_footer_bottom: ['desktop_sticky_footer', 'sticky_footer'],
  mobile_sticky_footer: ['mobile_footer'],
};

// In-memory state (kept synced with PostgreSQL + disk cache fallback)
let cachedSettings: AdSenseSettings = { ...DEFAULT_ADSENSE_SETTINGS };
let cachedAdUnits: AdUnitItem[] = DEFAULT_AD_UNITS.map((u) => ({ ...u }));
let cachedPlacements: AdPlacementItem[] = DEFAULT_AD_PLACEMENTS.map((p) => ({
  ...p,
  waterfall: p.waterfall.map((t) => ({ ...t })),
}));
let cachedAdsTxt: string = DEFAULT_ADS_TXT;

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

function stripFakeUnitStats(units: AdUnitItem[]): AdUnitItem[] {
  return units.map((u) => ({
    ...u,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  }));
}

function mergeDefaultPlacements(existing: AdPlacementItem[], units?: AdUnitItem[]): AdPlacementItem[] {
  const byKey = new Map<string, AdPlacementItem>();
  for (const p of existing) {
    const primaryUnitId =
      p.assignedUnitId !== undefined
        ? p.assignedUnitId
        : Array.isArray(p.waterfall) && p.waterfall[0]?.adUnitId
        ? p.waterfall[0].adUnitId
        : undefined;
    byKey.set(p.key, {
      ...p,
      assignedUnitId: primaryUnitId,
      totalImpressions: 0,
      totalClicks: 0,
      ctr: 0,
      earnings30d: 0,
    });
  }
  const sourceUnits = Array.isArray(units) && units.length > 0 ? units : DEFAULT_AD_UNITS;
  for (const def of buildDefaultPlacements(sourceUnits)) {
    if (!byKey.has(def.key)) {
      byKey.set(def.key, {
        ...def,
        waterfall: def.waterfall.map((t) => ({ ...t })),
      });
    }
  }
  return Array.from(byKey.values());
}

/**
 * Keeps placements synchronized whenever an Ad Unit is created/updated.
 */
export function syncUnitIntoPlacements(
  placements: AdPlacementItem[],
  unit: AdUnitItem,
  assignToUnitPlacement = false
): AdPlacementItem[] {
  return placements.map((p) => {
    const existingWaterfall = Array.isArray(p.waterfall) ? p.waterfall : [];
    const updatedTier = makeTierFromUnit(unit, p.key);

    let nextWaterfall = existingWaterfall.map((tier) =>
      tier.adUnitId === unit.id ? { ...tier, ...updatedTier, id: tier.id } : tier
    );

    const targetAliases = CANONICAL_PLACEMENT_ALIASES[p.key] || [];
    const matchesTarget =
      assignToUnitPlacement &&
      unit.placement &&
      (p.key === unit.placement || targetAliases.includes(unit.placement));

    if (matchesTarget) {
      const fallbacks = nextWaterfall.filter((t, idx) => idx > 0 && t.adUnitId !== unit.id);
      nextWaterfall = [updatedTier, ...fallbacks];
      return {
        ...p,
        status: 'ACTIVE',
        assignedUnitId: unit.id,
        waterfall: nextWaterfall,
      };
    }

    return {
      ...p,
      waterfall: nextWaterfall,
    };
  });
}

/**
 * Removes dangling references when an Ad Unit is deleted.
 */
export function removeUnitFromPlacements(
  placements: AdPlacementItem[],
  unitId: string
): AdPlacementItem[] {
  return placements.map((p) => {
    const nextWaterfall = (p.waterfall || []).filter((t) => t.adUnitId !== unitId);
    const nextAssigned = p.assignedUnitId === unitId ? nextWaterfall[0]?.adUnitId : p.assignedUnitId;
    return {
      ...p,
      assignedUnitId: nextAssigned,
      waterfall: nextWaterfall,
    };
  });
}

function loadAdsFromDisk(): void {
  try {
    const filePath = getAdsConfigFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed.settings) cachedSettings = { ...DEFAULT_ADSENSE_SETTINGS, ...parsed.settings };
      if (Array.isArray(parsed.adUnits) && parsed.adUnits.length > 0) {
        cachedAdUnits = stripFakeUnitStats(parsed.adUnits);
      }
      if (Array.isArray(parsed.placements) && parsed.placements.length > 0) {
        cachedPlacements = mergeDefaultPlacements(parsed.placements);
      }
      if (typeof parsed.adsTxt === 'string' && parsed.adsTxt.trim().length > 0) {
        cachedAdsTxt = parsed.adsTxt;
      }
    }
  } catch (err) {
    console.error('[ads-service] Failed to load ads config from disk:', err);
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
          settings: cachedSettings,
          adUnits: cachedAdUnits,
          placements: cachedPlacements,
          adsTxt: cachedAdsTxt,
        },
        null,
        2
      ),
      'utf8'
    );
  } catch (err) {
    console.error('[ads-service] Failed to write ads config to disk:', err);
  }
}

async function resolveSiteId(): Promise<string> {
  try {
    const preferredSlug = process.env.CMS_SITE_SLUG || process.env.NEXT_PUBLIC_SITE_SLUG || 'mediabird';
    const site = await prisma.site.findFirst({
      where: {
        OR: [{ slug: preferredSlug }, { id: preferredSlug }, { isDefault: true }],
      },
      orderBy: { isDefault: 'desc' },
      select: { id: true },
    });
    if (site?.id) return site.id;

    const firstSite = await prisma.site.findFirst({
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    });
    if (firstSite?.id) return firstSite.id;
  } catch {
    // ignore
  }
  return 'site_default_01';
}

/**
 * One-time clean migration to the 8 MediaBird Ad Units + 12 canonical placements.
 * Preserves any real (non-placeholder) AdSense slot IDs found in the old DB (e.g., `8320682415` -> Billboard).
 */
function migrateToV2EightUnits(raw: {
  settings: AdSenseSettings;
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  adsTxt: string;
}): { healed: AdsConfigBundle; changed: boolean } {
  let changed = false;

  // 1. Heal publisher ID
  const nextSettings: AdSenseSettings = { ...raw.settings };
  if (!nextSettings.publisherId || nextSettings.publisherId === LEGACY_FAKE_PUB_ID) {
    nextSettings.publisherId = REAL_DEFAULT_PUB_ID;
    changed = true;
  }

  // 2. Heal ads.txt
  let nextAdsTxt = raw.adsTxt || DEFAULT_ADS_TXT;
  if (nextAdsTxt.includes(LEGACY_FAKE_PUB_ID)) {
    nextAdsTxt = nextAdsTxt.replaceAll(LEGACY_FAKE_PUB_ID, nextSettings.publisherId);
    changed = true;
  }

  // 3. One-time schema migration from legacy bloated units -> exact 8 clean MediaBird units
  if (raw.settings.unitsSchemaVersion !== UNITS_SCHEMA_VERSION) {
    // Rescue real user-entered slot ID from previous billboard unit if present
    const legacyBillboard = raw.adUnits.find(
      (u) =>
        u.id === 'ad_adsense_billboard_970' ||
        (u.slotId && /^\d{6,}$/.test(u.slotId.trim()) && !KNOWN_FAKE_SLOTS.has(u.slotId.trim()))
    );
    const rescuedBillboardSlot =
      legacyBillboard && /^\d{6,}$/.test(legacyBillboard.slotId.trim()) && !KNOWN_FAKE_SLOTS.has(legacyBillboard.slotId.trim())
        ? legacyBillboard.slotId.trim()
        : '8320682415';

    const freshUnits: AdUnitItem[] = DEFAULT_AD_UNITS.map((u) => {
      if (u.id === 'unit_billboard') {
        return {
          ...u,
          publisherId: nextSettings.publisherId,
          slotId: rescuedBillboardSlot,
        };
      }
      return {
        ...u,
        publisherId: nextSettings.publisherId,
      };
    });

    const freshPlacements = buildDefaultPlacements(freshUnits);
    nextSettings.unitsSchemaVersion = UNITS_SCHEMA_VERSION;

    return {
      healed: {
        settings: nextSettings,
        adUnits: freshUnits,
        placements: freshPlacements,
        adsTxt: nextAdsTxt,
      },
      changed: true,
    };
  }

  // Already on v2 — just ensure unique placement IDs, merge any newly added default placements, & strip fake stats
  const seenIds = new Set<string>();
  const merged = mergeDefaultPlacements(raw.placements, raw.adUnits);
  if (merged.length > raw.placements.length) {
    changed = true;
  }
  const nextPlacements: AdPlacementItem[] = [];
  for (const p of merged) {
    let id = p.id;
    if (seenIds.has(id)) {
      id = `plc_${p.key}`;
      changed = true;
    }
    seenIds.add(id);
    nextPlacements.push({ ...p, id });
  }

  return {
    healed: {
      settings: nextSettings,
      adUnits: stripFakeUnitStats(raw.adUnits),
      placements: nextPlacements,
      adsTxt: nextAdsTxt,
    },
    changed,
  };
}

/**
 * Loads the live ads configuration from PostgreSQL `Setting` (key: 'ads_monetization_config').
 */
export async function loadAdsConfigBundle(): Promise<AdsConfigBundle> {
  try {
    const siteId = await resolveSiteId();
    const row = await prisma.setting.findUnique({
      where: {
        siteId_key: {
          siteId,
          key: ADS_SETTING_KEY,
        },
      },
    });

    if (row && row.value && typeof row.value === 'object') {
      const val = row.value as Record<string, any>;
      const rawSettings = val.settings
        ? { ...DEFAULT_ADSENSE_SETTINGS, ...val.settings }
        : { ...DEFAULT_ADSENSE_SETTINGS };
      // Preserve whether DB actually had unitsSchemaVersion set
      rawSettings.unitsSchemaVersion = val.settings?.unitsSchemaVersion;

      const rawUnits = Array.isArray(val.adUnits) ? val.adUnits : cachedAdUnits;
      const rawPlacements = Array.isArray(val.placements) ? val.placements : cachedPlacements;
      const rawAdsTxt = typeof val.adsTxt === 'string' ? val.adsTxt : cachedAdsTxt;

      const { healed, changed } = migrateToV2EightUnits({
        settings: rawSettings,
        adUnits: rawUnits,
        placements: rawPlacements,
        adsTxt: rawAdsTxt,
      });

      cachedSettings = healed.settings;
      cachedAdUnits = healed.adUnits;
      cachedPlacements = healed.placements;
      cachedAdsTxt = healed.adsTxt;

      if (changed) {
        await saveAdsConfigBundle(healed);
      }

      return healed;
    }

    // Not in DB yet — seed clean 8 units + 12 placements
    loadAdsFromDisk();
    const { healed } = migrateToV2EightUnits({
      settings: { ...cachedSettings, unitsSchemaVersion: UNITS_SCHEMA_VERSION },
      adUnits: DEFAULT_AD_UNITS.map((u) => ({ ...u })),
      placements: DEFAULT_AD_PLACEMENTS.map((p) => ({ ...p, waterfall: p.waterfall.map((t) => ({ ...t })) })),
      adsTxt: cachedAdsTxt,
    });
    await saveAdsConfigBundle(healed);
    return healed;
  } catch (err) {
    console.warn('[ads-service] DB read fallback to disk:', (err as any)?.message || err);
    loadAdsFromDisk();
  }

  return {
    settings: cachedSettings,
    adUnits: cachedAdUnits,
    placements: cachedPlacements,
    adsTxt: cachedAdsTxt,
  };
}

/**
 * Saves the ads configuration bundle to PostgreSQL `Setting` AND writes disk cache fallback.
 */
export async function saveAdsConfigBundle(partial: Partial<AdsConfigBundle>): Promise<AdsConfigBundle> {
  if (partial.settings) {
    cachedSettings = {
      ...cachedSettings,
      ...partial.settings,
      unitsSchemaVersion: partial.settings.unitsSchemaVersion || UNITS_SCHEMA_VERSION,
    };
  }
  if (Array.isArray(partial.adUnits)) cachedAdUnits = stripFakeUnitStats(partial.adUnits);
  if (Array.isArray(partial.placements)) cachedPlacements = mergeDefaultPlacements(partial.placements);
  if (typeof partial.adsTxt === 'string') cachedAdsTxt = partial.adsTxt;

  const bundle: AdsConfigBundle = {
    settings: cachedSettings,
    adUnits: cachedAdUnits,
    placements: cachedPlacements,
    adsTxt: cachedAdsTxt,
  };

  persistAdsToDisk();

  try {
    const siteId = await resolveSiteId();
    await prisma.setting.upsert({
      where: {
        siteId_key: {
          siteId,
          key: ADS_SETTING_KEY,
        },
      },
      create: {
        siteId,
        key: ADS_SETTING_KEY,
        value: bundle as any,
        category: 'GENERAL',
        isPublic: true,
      },
      update: {
        value: bundle as any,
        isPublic: true,
      },
    });
  } catch (err) {
    console.error('[ads-service] Failed to persist ads config to PostgreSQL:', (err as any)?.message || err);
  }

  return bundle;
}

/**
 * Computes real 30-day impression & click telemetry from `prisma.adImpressionEvent`.
 */
export async function computeRealAdsTelemetry(
  adUnits: AdUnitItem[],
  placements: AdPlacementItem[]
): Promise<{
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  analytics: {
    totalImpressions: number;
    totalClicks: number;
    avgCtr: number;
    activePlacements: number;
    activeUnits: number;
    totalEarnings: number;
    avgEcpm: number;
  };
}> {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const placementStats = new Map<string, { impressions: number; clicks: number }>();
  const unitStats = new Map<string, { impressions: number; clicks: number }>();

  let totalImpressions = 0;
  let totalClicks = 0;

  try {
    const grouped = await prisma.adImpressionEvent.groupBy({
      by: ['placementKey', 'unitId', 'eventType'],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    });

    for (const row of grouped) {
      const count = row._count._all;
      const isClick = row.eventType === 'click';

      if (isClick) totalClicks += count;
      else totalImpressions += count;

      if (row.placementKey) {
        const cur = placementStats.get(row.placementKey) || { impressions: 0, clicks: 0 };
        if (isClick) cur.clicks += count;
        else cur.impressions += count;
        placementStats.set(row.placementKey, cur);
      }

      if (row.unitId) {
        const cur = unitStats.get(row.unitId) || { impressions: 0, clicks: 0 };
        if (isClick) cur.clicks += count;
        else cur.impressions += count;
        unitStats.set(row.unitId, cur);
      }
    }
  } catch (err) {
    console.warn('[ads-service] Telemetry query skipped:', (err as any)?.message || err);
  }

  const enrichedUnits = adUnits.map((u) => {
    const st = unitStats.get(u.id) || { impressions: 0, clicks: 0 };
    const ctr = st.impressions > 0 ? Math.round((st.clicks / st.impressions) * 10000) / 100 : 0;
    return {
      ...u,
      impressions30d: st.impressions,
      clicks30d: st.clicks,
      ctr,
      earnings30d: 0,
    };
  });

  const enrichedPlacements = placements.map((p) => {
    let impressions = 0;
    let clicks = 0;
    const keysToSum = [p.key, ...(CANONICAL_PLACEMENT_ALIASES[p.key] || [])];
    for (const k of new Set(keysToSum)) {
      const st = placementStats.get(k);
      if (st) {
        impressions += st.impressions;
        clicks += st.clicks;
      }
    }
    const ctr = impressions > 0 ? Math.round((clicks / impressions) * 10000) / 100 : 0;
    return {
      ...p,
      totalImpressions: impressions,
      totalClicks: clicks,
      ctr,
      fillRate: impressions > 0 ? 100 : 0,
      earnings30d: 0,
    };
  });

  const avgCtr = totalImpressions > 0 ? Math.round((totalClicks / totalImpressions) * 10000) / 100 : 0;

  return {
    adUnits: enrichedUnits,
    placements: enrichedPlacements,
    analytics: {
      totalImpressions,
      totalClicks,
      avgCtr,
      activePlacements: enrichedPlacements.filter((p) => p.status === 'ACTIVE').length,
      activeUnits: enrichedUnits.filter((u) => u.isActive).length,
      totalEarnings: 0,
      avgEcpm: 0,
    },
  };
}

// ── Synchronous compatibility helpers ────────────────────────────────────────

export function getAdsConfig(): AdSenseSettings {
  loadAdsFromDisk();
  return cachedSettings;
}

export function updateAdsConfig(newSettings: Partial<AdSenseSettings>): AdSenseSettings {
  loadAdsFromDisk();
  cachedSettings = { ...cachedSettings, ...newSettings };
  persistAdsToDisk();
  return cachedSettings;
}

export function getAdUnits(): AdUnitItem[] {
  loadAdsFromDisk();
  return cachedAdUnits;
}

export function setAdUnitsList(units: AdUnitItem[]): AdUnitItem[] {
  loadAdsFromDisk();
  cachedAdUnits = stripFakeUnitStats(units);
  persistAdsToDisk();
  return cachedAdUnits;
}

export function getAdPlacements(): AdPlacementItem[] {
  loadAdsFromDisk();
  return cachedPlacements;
}

export function getPlacementByKey(key: string): AdPlacementItem | undefined {
  loadAdsFromDisk();
  return cachedPlacements.find((p) => p.key === key);
}

export function updateAdPlacement(id: string, data: Partial<AdPlacementItem>): AdPlacementItem | null {
  loadAdsFromDisk();
  const idx = cachedPlacements.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  cachedPlacements[idx] = { ...cachedPlacements[idx], ...data };
  persistAdsToDisk();
  return cachedPlacements[idx];
}

export function addAdPlacement(placement: AdPlacementItem): AdPlacementItem {
  loadAdsFromDisk();
  cachedPlacements.push(placement);
  persistAdsToDisk();
  return placement;
}

export function setAdPlacementsList(list: AdPlacementItem[]): AdPlacementItem[] {
  loadAdsFromDisk();
  cachedPlacements = mergeDefaultPlacements(list);
  persistAdsToDisk();
  return cachedPlacements;
}

export function getAdsTxt(): string {
  loadAdsFromDisk();
  return cachedAdsTxt;
}

export function setAdsTxtContent(content: string): string {
  loadAdsFromDisk();
  cachedAdsTxt = content;
  persistAdsToDisk();
  return cachedAdsTxt;
}

export function getAdsAnalytics() {
  loadAdsFromDisk();
  return {
    totalImpressions: 0,
    totalClicks: 0,
    avgCtr: 0,
    activePlacements: cachedPlacements.filter((p) => p.status === 'ACTIVE').length,
    activeUnits: cachedAdUnits.filter((u) => u.isActive).length,
    totalEarnings: 0,
    avgEcpm: 0,
  };
}
