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
}

export interface AdsConfigBundle {
  settings: AdSenseSettings;
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  adsTxt: string;
}

const ADS_SETTING_KEY = 'ads_monetization_config';

const DEFAULT_ADSENSE_SETTINGS: AdSenseSettings = {
  publisherId: process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'ca-pub-5273119900162802',
  autoAdsEnabled: false,
  lazyLoadEnabled: true,
  consentModeV2: true,
  testMode: false,
  adBlockerNoticeEnabled: false,
  minWordCountForAds: 450,
  autoInjectParagraphs: [2, 5, 9],
  excludedCategories: ['privacy-policy', 'terms-of-use'],
};

const DEFAULT_ADS_TXT = `google.com, pub-5273119900162802, DIRECT, f08c47fec0942fa0\n`;

const DEFAULT_AD_UNITS: AdUnitItem[] = [
  {
    id: 'ad_below_nav_billboard',
    name: 'Below Navigation Leaderboard (970x250 / 728x90)',
    provider: 'adsense',
    slotId: '9702501842',
    placement: 'below_nav_leaderboard',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 1,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_home_lead_after',
    name: 'Homepage After Lead Hero Banner',
    provider: 'adsense',
    slotId: '8102934101',
    placement: 'home_lead_after',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 2,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_home_section_breaks',
    name: 'Homepage Section Break Responsive Unit',
    provider: 'adsense',
    slotId: '3940192841',
    placement: 'home_section_breaks',
    format: 'fluid_native',
    deviceTargeting: 'all',
    isActive: true,
    priority: 3,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_in_article_native',
    name: 'In-Article Fluid Native Unit',
    provider: 'adsense',
    slotId: '8102934102',
    placement: 'in_article',
    format: 'fluid_native',
    deviceTargeting: 'all',
    isActive: true,
    priority: 4,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_sidebar_rectangle',
    name: 'Sidebar Medium Rectangle (300x250)',
    provider: 'adsense',
    slotId: '8102934104',
    placement: 'sidebar_rectangle',
    format: 'fixed_300x250',
    deviceTargeting: 'desktop_only',
    isActive: true,
    priority: 5,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_sidebar_sticky',
    name: 'Sidebar Sticky Half-Page (300x600)',
    provider: 'adsense',
    slotId: '6192840192',
    placement: 'sidebar_sticky',
    format: 'fixed_300x600',
    deviceTargeting: 'desktop_only',
    isActive: true,
    priority: 6,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_category_in_feed',
    name: 'Category & Search In-Feed Unit',
    provider: 'adsense',
    slotId: '8102934105',
    placement: 'category_in_feed',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 7,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
  {
    id: 'ad_footer_banner',
    name: 'Above-Footer Leaderboard Banner',
    provider: 'adsense',
    slotId: '8102934106',
    placement: 'footer_banner',
    format: 'responsive',
    deviceTargeting: 'all',
    isActive: true,
    priority: 8,
    impressions30d: 0,
    clicks30d: 0,
    ctr: 0,
    earnings30d: 0,
  },
];

function makeDefaultPlacement(
  id: string,
  key: string,
  name: string,
  location: string,
  dimensions: string,
  description: string,
  unitId?: string,
  slotId?: string,
  targetPages?: PlacementTargetPages
): AdPlacementItem {
  return {
    id,
    key,
    name,
    location,
    dimensions,
    description,
    status: 'ACTIVE',
    assignedUnitId: unitId,
    targetPages: targetPages || {
      home: true,
      article: true,
      category: true,
      archive: true,
      other: true,
    },
    devices: { desktop: true, tablet: true, mobile: true },
    totalImpressions: 0,
    totalClicks: 0,
    ctr: 0,
    fillRate: 0,
    earnings30d: 0,
    waterfall: unitId && slotId
      ? [
          {
            id: `tier_${key}_1`,
            name,
            type: 'adsense',
            adUnitId: unitId,
            provider: 'Google AdSense',
            slotOrCode: slotId,
            timeoutMs: 600,
            condition: 'always',
            isActive: true,
          },
        ]
      : [],
  };
}

const DEFAULT_AD_PLACEMENTS: AdPlacementItem[] = [
  makeDefaultPlacement(
    'plc_below_nav_leaderboard',
    'below_nav_leaderboard',
    'Below Navigation Leaderboard',
    'Global Site Header (Below Navigation)',
    '970x250 / 970x90 / 728x90',
    'High-visibility leaderboard positioned below the main navigation bar.',
    'ad_below_nav_billboard',
    '9702501842',
    { home: false, article: true, category: true, archive: true, other: false }
  ),
  makeDefaultPlacement(
    'plc_home_lead_after',
    'home_lead_after',
    'Homepage After Lead Hero',
    'Homepage (Below Lead Story)',
    'Responsive / 728x90',
    'Horizontal display unit placed directly below the homepage hero section.',
    'ad_home_lead_after',
    '8102934101',
    { home: true, article: false, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_home_section_breaks',
    'home_section_breaks',
    'Homepage Section Breaks',
    'Homepage (Between Category Sections)',
    'Responsive Fluid',
    'Native horizontal divider unit between homepage editorial verticals.',
    'ad_home_section_breaks',
    '3940192841',
    { home: true, article: false, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_home_sidebar_sticky',
    'home_sidebar_sticky',
    'Homepage Sticky Sidebar',
    'Homepage Right Rail (Sticky)',
    '300x600 / 300x250',
    'Sticky sidebar unit displayed alongside homepage editorial columns.',
    'ad_sidebar_sticky',
    '6192840192',
    { home: true, article: false, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_article_top',
    'article_top',
    'Article Header Top',
    'Article Page (Above Body)',
    'Responsive / 728x90',
    'Top-of-article display unit positioned above the story body.',
    'ad_below_nav_billboard',
    '9702501842',
    { home: false, article: true, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_in_article',
    'in_article',
    'In-Article Paragraph #1 (Primary)',
    'Article Body (Mid-Content)',
    'Responsive Fluid Native',
    'High-viewability native unit placed between paragraphs in long-form articles.',
    'ad_in_article_native',
    '8102934102',
    { home: false, article: true, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_article_in_content_2',
    'article_in_content_2',
    'In-Article Paragraph #2 (End of Body)',
    'Article Body (Lower / End)',
    'Responsive / 300x250 / 728x90',
    'Secondary high-engagement unit placed near the end of article body before author bio.',
    'ad_in_article_native',
    '8102934103',
    { home: false, article: true, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_article_bottom',
    'article_bottom',
    'Article Footer Bottom',
    'Article Page (Below Body)',
    'Responsive / Multiplex',
    'End-of-article recommendation or banner placement.',
    'ad_footer_banner',
    '8102934106',
    { home: false, article: true, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_article_sidebar',
    'article_sidebar',
    'Article Sticky Sidebar',
    'Article Right Rail (Sticky)',
    '300x600 / 300x250',
    'Sticky sidebar ad rail accompanying readers through article pages.',
    'ad_sidebar_sticky',
    '6192840192',
    { home: false, article: true, category: false, archive: false, other: false }
  ),
  makeDefaultPlacement(
    'plc_sidebar_rectangle',
    'sidebar_rectangle',
    'Sidebar Rectangle',
    'Global Sidebar (300x250)',
    '300x250 Medium Rectangle',
    'Standard medium rectangle placement for desktop sidebars.',
    'ad_sidebar_rectangle',
    '8102934104'
  ),
  makeDefaultPlacement(
    'plc_sidebar_sticky',
    'sidebar_sticky',
    'Sidebar Sticky Half-Page',
    'Global Sticky Sidebar (300x600)',
    '300x600 Half-Page',
    'Tall sticky half-page unit for desktop sidebars.',
    'ad_sidebar_sticky',
    '6192840192'
  ),
  makeDefaultPlacement(
    'plc_category_in_feed',
    'category_in_feed',
    'Category / Search In-Feed',
    'Category & Search Listings',
    'Responsive Fluid',
    'In-feed placement between grid and list sections on category and search pages.',
    'ad_category_in_feed',
    '8102934105',
    { home: false, article: false, category: true, archive: true, other: true }
  ),
  makeDefaultPlacement(
    'plc_footer_banner',
    'footer_banner',
    'Above-Footer Leaderboard',
    'Global Page Footer (Above Footer)',
    '970x90 / 728x90 / Responsive',
    'Full-width banner positioned cleanly above the global site footer.',
    'ad_footer_banner',
    '8102934106'
  ),
];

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

const CANONICAL_PLACEMENT_ALIASES: Record<string, string[]> = {
  below_nav_leaderboard: ['header_leaderboard', 'top_nav_banner'],
  home_section_breaks: ['home_section_break'],
  in_article: ['article_in_content_1', 'in_article_p2'],
  article_in_content_2: ['in_article_p5'],
  category_in_feed: ['category_grid_list_break', 'in_feed'],
  article_sidebar: ['sidebar_sticky'],
  home_sidebar_sticky: ['sidebar_sticky'],
};

function mergeDefaultPlacements(existing: AdPlacementItem[]): AdPlacementItem[] {
  const byKey = new Map<string, AdPlacementItem>();
  for (const p of existing) {
    // Strip any legacy hardcoded fake numbers; real telemetry is overlaid at read time
    const normalizedKey = p.key;
    // Keep assignedUnitId synchronized with waterfall[0].adUnitId when missing
    const primaryUnitId =
      p.assignedUnitId !== undefined
        ? p.assignedUnitId
        : Array.isArray(p.waterfall) && p.waterfall[0]?.adUnitId
        ? p.waterfall[0].adUnitId
        : undefined;
    byKey.set(normalizedKey, {
      ...p,
      assignedUnitId: primaryUnitId,
      totalImpressions: 0,
      totalClicks: 0,
      ctr: 0,
      earnings30d: 0,
    });
  }
  // Ensure all standard placements exist
  for (const def of DEFAULT_AD_PLACEMENTS) {
    if (!byKey.has(def.key)) {
      // Check if an alias exists and inherit its active assignment
      const aliases = CANONICAL_PLACEMENT_ALIASES[def.key] || [];
      let inherited: AdPlacementItem | undefined;
      for (const alias of aliases) {
        if (byKey.has(alias)) {
          inherited = byKey.get(alias);
          break;
        }
      }
      byKey.set(def.key, {
        ...def,
        status: inherited?.status || def.status,
        assignedUnitId: inherited?.assignedUnitId ?? def.assignedUnitId,
        waterfall:
          inherited && Array.isArray(inherited.waterfall) && inherited.waterfall.length > 0
            ? inherited.waterfall.map((t) => ({ ...t }))
            : def.waterfall.map((t) => ({ ...t })),
      });
    }
  }
  return Array.from(byKey.values());
}

/**
 * Keeps placements synchronized whenever an Ad Unit is created/updated.
 * - Updates any waterfall tier referencing `unit.id` with the unit's latest code/slot/provider.
 * - Optionally assigns `unit.id` as the primary unit (assignedUnitId + Tier 1) for `unit.placement`.
 */
export function syncUnitIntoPlacements(
  placements: AdPlacementItem[],
  unit: AdUnitItem,
  assignToUnitPlacement = false
): AdPlacementItem[] {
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

  const latestSlotOrCode = unit.adCodeSnippet || unit.customFallbackHtml || unit.slotId;
  const providerLabel = tierType === 'adsense' ? 'Google AdSense' : unit.provider || 'Google AdSense';

  return placements.map((p) => {
    const existingWaterfall = Array.isArray(p.waterfall) ? p.waterfall : [];

    // 1. Sync any existing tier that references this unit
    let nextWaterfall = existingWaterfall.map((tier) => {
      if (tier.adUnitId !== unit.id) return tier;
      return {
        ...tier,
        name: unit.name,
        type: tierType,
        provider: providerLabel,
        slotOrCode: latestSlotOrCode,
        targetUrl: unit.targetUrl,
        cpmFloor: unit.cpmFloor,
        isActive: unit.isActive,
      };
    });

    // 2. If requested, assign as primary unit for the target placement (matching key or alias)
    const targetAliases = CANONICAL_PLACEMENT_ALIASES[p.key] || [];
    const matchesTarget =
      assignToUnitPlacement &&
      unit.placement &&
      (p.key === unit.placement || targetAliases.includes(unit.placement));

    if (matchesTarget) {
      const primaryTier: WaterfallTier = {
        id: `tier_primary_${unit.id}`,
        name: unit.name,
        type: tierType,
        adUnitId: unit.id,
        provider: providerLabel,
        slotOrCode: latestSlotOrCode,
        targetUrl: unit.targetUrl,
        cpmFloor: unit.cpmFloor,
        timeoutMs: 600,
        condition: 'always',
        isActive: unit.isActive !== false,
      };
      const fallbacks = nextWaterfall.filter((t, idx) => idx > 0 && t.adUnitId !== unit.id);
      nextWaterfall = [primaryTier, ...fallbacks];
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
    const nextAssigned =
      p.assignedUnitId === unitId
        ? nextWaterfall[0]?.adUnitId
        : p.assignedUnitId;
    return {
      ...p,
      assignedUnitId: nextAssigned,
      waterfall: nextWaterfall,
    };
  });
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
        OR: [
          { slug: preferredSlug },
          { id: preferredSlug },
          { isDefault: true },
        ],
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

const LEGACY_FAKE_PUB_ID = 'ca-pub-7489201948271049';
const REAL_DEFAULT_PUB_ID = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID || 'ca-pub-5273119900162802';

/**
 * Normalizes legacy fake publisher IDs (`ca-pub-7489201948271049`) to the real MediaBird
 * publisher ID matching `/ads.txt` (`ca-pub-5273119900162802`), deduplicates placement IDs
 * and alias keys while preserving real user unit assignments.
 */
function autoHealAdsBundle(raw: {
  settings: AdSenseSettings;
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  adsTxt: string;
}): { healed: AdsConfigBundle; changed: boolean } {
  let changed = false;

  // 1. Heal settings.publisherId
  const nextSettings: AdSenseSettings = { ...raw.settings };
  if (!nextSettings.publisherId || nextSettings.publisherId === LEGACY_FAKE_PUB_ID) {
    nextSettings.publisherId = REAL_DEFAULT_PUB_ID;
    changed = true;
  }

  // 2. Heal unit-level legacy fake publisherId
  const nextUnits: AdUnitItem[] = stripFakeUnitStats(raw.adUnits).map((u) => {
    let unitChanged = false;
    let pubId = u.publisherId;
    let snippet = u.adCodeSnippet;
    if (pubId === LEGACY_FAKE_PUB_ID) {
      pubId = nextSettings.publisherId;
      unitChanged = true;
    }
    if (typeof snippet === 'string' && snippet.includes(LEGACY_FAKE_PUB_ID)) {
      snippet = snippet.replaceAll(LEGACY_FAKE_PUB_ID, nextSettings.publisherId);
      unitChanged = true;
    }
    if (unitChanged) {
      changed = true;
      return { ...u, publisherId: pubId, adCodeSnippet: snippet };
    }
    return u;
  });

  // 3. Deduplicate alias placement keys into canonical keys & ensure unique IDs
  const ALIAS_TO_CANONICAL: Record<string, string> = {
    home_section_break: 'home_section_breaks',
    article_in_content_1: 'in_article',
    in_article_p2: 'in_article',
    category_grid_list_break: 'category_in_feed',
    in_feed: 'category_in_feed',
  };
  const DEFAULT_BY_KEY = new Map(DEFAULT_AD_PLACEMENTS.map((d) => [d.key, d]));
  const DEFAULT_UNIT_IDS = new Set(DEFAULT_AD_UNITS.map((u) => u.id));
  const LEGACY_DROP_KEYS = new Set(['header_leaderboard', 'footer_above', 'mobile_sticky_footer']);

  const canonicalMap = new Map<string, AdPlacementItem>();

  for (const p of raw.placements) {
    const mappedKey = ALIAS_TO_CANONICAL[p.key] || p.key;
    if (mappedKey !== p.key || LEGACY_DROP_KEYS.has(p.key)) {
      changed = true;
    }
    if (LEGACY_DROP_KEYS.has(p.key)) continue;

    const canonicalDefault = DEFAULT_BY_KEY.get(mappedKey);
    const desiredId = canonicalDefault ? canonicalDefault.id : p.id;
    const assignedUnitId =
      p.assignedUnitId !== undefined
        ? p.assignedUnitId
        : Array.isArray(p.waterfall) && p.waterfall[0]?.adUnitId
        ? p.waterfall[0].adUnitId
        : undefined;

    const candidate: AdPlacementItem = {
      ...p,
      id: desiredId,
      key: mappedKey,
      name: canonicalDefault?.name || p.name,
      assignedUnitId,
      totalImpressions: 0,
      totalClicks: 0,
      ctr: 0,
      earnings30d: 0,
      waterfall: Array.isArray(p.waterfall)
        ? p.waterfall.map((t) =>
            typeof t.slotOrCode === 'string' && t.slotOrCode.includes(LEGACY_FAKE_PUB_ID)
              ? ((changed = true), { ...t, slotOrCode: t.slotOrCode.replaceAll(LEGACY_FAKE_PUB_ID, nextSettings.publisherId) })
              : t
          )
        : [],
    };

    if (p.id !== desiredId) changed = true;

    const existing = canonicalMap.get(mappedKey);
    if (!existing) {
      canonicalMap.set(mappedKey, candidate);
    } else {
      // Prefer whichever entry has a non-default (user-selected) ad unit or real AdSense snippet
      const existingIsCustom =
        Boolean(existing.assignedUnitId && !DEFAULT_UNIT_IDS.has(existing.assignedUnitId)) ||
        Boolean(existing.waterfall?.[0]?.slotOrCode?.includes('<'));
      const candidateIsCustom =
        Boolean(candidate.assignedUnitId && !DEFAULT_UNIT_IDS.has(candidate.assignedUnitId)) ||
        Boolean(candidate.waterfall?.[0]?.slotOrCode?.includes('<'));

      if (candidateIsCustom && !existingIsCustom) {
        canonicalMap.set(mappedKey, candidate);
      }
      changed = true;
    }
  }

  // Ensure every canonical default placement exists
  for (const def of DEFAULT_AD_PLACEMENTS) {
    if (!canonicalMap.has(def.key)) {
      canonicalMap.set(def.key, {
        ...def,
        waterfall: def.waterfall.map((t) => ({ ...t })),
      });
      changed = true;
    }
  }

  // Final guarantee: unique placement IDs
  const seenIds = new Set<string>();
  const nextPlacements: AdPlacementItem[] = [];
  for (const p of canonicalMap.values()) {
    let id = p.id;
    if (seenIds.has(id)) {
      id = `plc_${p.key}`;
      changed = true;
    }
    seenIds.add(id);
    nextPlacements.push({ ...p, id });
  }

  // 4. Heal ads.txt if empty or pointing to legacy fake ID
  let nextAdsTxt = raw.adsTxt || DEFAULT_ADS_TXT;
  if (nextAdsTxt.includes(LEGACY_FAKE_PUB_ID)) {
    nextAdsTxt = nextAdsTxt.replaceAll(LEGACY_FAKE_PUB_ID, nextSettings.publisherId);
    changed = true;
  }

  return {
    healed: {
      settings: nextSettings,
      adUnits: nextUnits,
      placements: nextPlacements,
      adsTxt: nextAdsTxt,
    },
    changed,
  };
}

/**
 * Loads the live ads configuration from PostgreSQL `Setting` (key: 'ads_monetization_config'),
 * falling back to disk cache and standardized defaults if DB is empty or unreachable.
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
        : cachedSettings;
      const rawUnits = Array.isArray(val.adUnits) ? val.adUnits : cachedAdUnits;
      const rawPlacements = Array.isArray(val.placements) ? val.placements : cachedPlacements;
      const rawAdsTxt = typeof val.adsTxt === 'string' ? val.adsTxt : cachedAdsTxt;

      const { healed, changed } = autoHealAdsBundle({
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
        // Persist cleaned/healed config back to PostgreSQL once
        await saveAdsConfigBundle(healed);
      }

      return healed;
    }

    // Not in DB yet — seed from disk or defaults and persist to DB
    loadAdsFromDisk();
    await saveAdsConfigBundle({
      settings: cachedSettings,
      adUnits: cachedAdUnits,
      placements: cachedPlacements,
      adsTxt: cachedAdsTxt,
    });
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
  if (partial.settings) cachedSettings = { ...cachedSettings, ...partial.settings };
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

// ── Synchronous compatibility helpers (all properly persist to disk) ────────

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

export function addAdUnit(unit: AdUnitItem): AdUnitItem {
  loadAdsFromDisk();
  cachedAdUnits.push(unit);
  persistAdsToDisk();
  return unit;
}

export function updateAdUnit(id: string, updates: Partial<AdUnitItem>): AdUnitItem | null {
  loadAdsFromDisk();
  const target = cachedAdUnits.find((u) => u.id === id);
  if (!target) return null;
  Object.assign(target, updates);
  persistAdsToDisk();
  return target;
}

export function deleteAdUnit(id: string): boolean {
  loadAdsFromDisk();
  const initial = cachedAdUnits.length;
  cachedAdUnits = cachedAdUnits.filter((u) => u.id !== id);
  persistAdsToDisk();
  return cachedAdUnits.length < initial;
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

export function getAdPlacements(): AdPlacementItem[] {
  loadAdsFromDisk();
  return cachedPlacements;
}

export function setAdPlacementsList(placements: AdPlacementItem[]): AdPlacementItem[] {
  loadAdsFromDisk();
  cachedPlacements = mergeDefaultPlacements(placements);
  persistAdsToDisk();
  return cachedPlacements;
}

export function updateAdPlacement(id: string, updates: Partial<AdPlacementItem>): AdPlacementItem | null {
  loadAdsFromDisk();
  const target = cachedPlacements.find((p) => p.id === id);
  if (!target) return null;
  Object.assign(target, updates);
  persistAdsToDisk();
  return target;
}

export function addAdPlacement(placement: AdPlacementItem): AdPlacementItem {
  loadAdsFromDisk();
  cachedPlacements.push(placement);
  persistAdsToDisk();
  return placement;
}

export function deleteAdPlacement(id: string): boolean {
  loadAdsFromDisk();
  const initial = cachedPlacements.length;
  cachedPlacements = cachedPlacements.filter((p) => p.id !== id);
  persistAdsToDisk();
  return cachedPlacements.length < initial;
}

export function getPlacementByKey(key: string): AdPlacementItem | undefined {
  loadAdsFromDisk();
  return cachedPlacements.find((p) => p.key === key);
}

export function getAdsAnalytics() {
  return {
    totalImpressions: 0,
    totalClicks: 0,
    totalEarnings: 0,
    avgCtr: 0,
    avgEcpm: 0,
  };
}

export function injectAdSenseIntoHtml(
  contentHtml: string,
  options?: {
    categorySlug?: string;
    adsDisabled?: boolean;
  }
): string {
  if (options?.adsDisabled) return contentHtml;
  const settings = getAdsConfig();
  if (
    options?.categorySlug &&
    settings.excludedCategories.map((c) => c.toLowerCase()).includes(options.categorySlug.toLowerCase())
  ) {
    return contentHtml;
  }
  const textOnly = contentHtml.replace(/<[^>]*>/g, ' ');
  const wordCount = textOnly.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < settings.minWordCountForAds) return contentHtml;

  const inArticleUnits = getAdUnits().filter(
    (u) => u.isActive && (u.placement === 'in_article' || u.placement === 'custom')
  );
  if (inArticleUnits.length === 0) return contentHtml;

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
        result.push(`
<div class="cms-ad-slot cms-ad-in-article" data-slot="${unit.slotId}" style="margin: 28px 0; text-align: center; min-height: 90px; clear: both;">
  <ins class="adsbygoogle"
       style="display:block; text-align:center;"
       data-ad-layout="in-article"
       data-ad-format="fluid"
       data-ad-client="${settings.publisherId}"
       data-ad-slot="${unit.slotId}"
       ${settings.testMode ? 'data-adtest="on"' : ''}></ins>
</div>
`);
      }
    }
  }
  return result.join('');
}
