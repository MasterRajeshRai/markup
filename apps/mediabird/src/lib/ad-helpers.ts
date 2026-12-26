import { ADSENSE_CONFIG } from '@/lib/monetization';

/**
 * Bidirectional alias map so frontend placement keys and legacy admin keys
 * always resolve to the exact same configured placement.
 */
export const PLACEMENT_ALIASES: Record<string, string[]> = {
  below_nav_leaderboard: ['header_leaderboard', 'top_nav_banner'],
  header_leaderboard: ['below_nav_leaderboard'],
  hero_section_between_slides: ['hero_slide_3', 'hero_between_slides'],
  home_section_breaks: ['home_section_break'],
  home_section_break: ['home_section_breaks'],
  in_article: ['article_in_content_1', 'in_article_p2'],
  article_in_content_1: ['in_article', 'in_article_p2'],
  article_in_content_2: ['in_article_p5', 'article_bottom'],
  article_bottom: ['article_in_content_2'],
  category_in_feed: ['category_grid_list_break', 'in_feed'],
  category_grid_list_break: ['category_in_feed', 'in_feed'],
  article_sidebar: ['sidebar_sticky'],
  home_sidebar_sticky: ['sidebar_sticky'],
  sidebar_sticky: ['article_sidebar', 'home_sidebar_sticky'],
  footer_banner: ['footer_above'],
  sticky_footer_bottom: ['desktop_sticky_footer', 'sticky_footer'],
  mobile_sticky_footer: ['mobile_footer'],
};

export interface ParsedAdSenseSnippet {
  client?: string;
  slot?: string;
  format?: string;
  layout?: string;
  layoutKey?: string;
  fullWidthResponsive?: string;
  width?: number;
  height?: number;
  display?: string;
}

/**
 * Extracts Google AdSense attributes from a raw `<ins class="adsbygoogle" ...>` HTML snippet
 * (even when surrounded by `<script>` loader and push tags).
 */
export function parseAdSenseInsSnippet(raw: string): ParsedAdSenseSnippet | null {
  if (!raw || typeof raw !== 'string') return null;
  if (!/class\s*=\s*["'][^"']*adsbygoogle[^"']*["']/i.test(raw)) return null;

  const insMatch = raw.match(/<ins\b[^>]*>/i);
  if (!insMatch) return null;
  const tag = insMatch[0];

  const getAttr = (name: string): string | undefined => {
    const rx = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
    const m = tag.match(rx);
    return m ? (m[1] ?? m[2] ?? m[3]) : undefined;
  };

  const client = getAttr('data-ad-client');
  const slot = getAttr('data-ad-slot');
  if (!slot && !client) return null;

  const style = getAttr('style') || '';
  const wMatch = style.match(/width\s*:\s*(\d+)px/i);
  const hMatch = style.match(/height\s*:\s*(\d+)px/i);
  const dMatch = style.match(/display\s*:\s*([a-z-]+)/i);

  return {
    client: client?.trim(),
    slot: slot?.trim(),
    format: getAttr('data-ad-format')?.trim(),
    layout: getAttr('data-ad-layout')?.trim(),
    layoutKey: getAttr('data-ad-layout-key')?.trim(),
    fullWidthResponsive: getAttr('data-full-width-responsive')?.trim(),
    width: wMatch ? Number(wMatch[1]) : undefined,
    height: hMatch ? Number(hMatch[1]) : undefined,
    display: dMatch ? dMatch[1].trim() : undefined,
  };
}

/**
 * Parses fixed dimensions from unit format keys like `fixed_728x90`, `fixed_300x600`, etc.
 */
export function parseFormatDimensions(format?: string): { width?: number; height?: number } {
  if (!format) return {};
  const m = String(format).match(/(\d{2,4})x(\d{2,4})/i);
  if (!m) return {};
  return { width: Number(m[1]), height: Number(m[2]) };
}

/**
 * Finds the matching placement object by exact key/id first, then by alias.
 */
export function findMatchingPlacement(placements: any[], placementKey?: string): any | null {
  if (!placementKey || !Array.isArray(placements)) return null;

  const exact = placements.find((p) => p && (p.key === placementKey || p.id === placementKey));
  if (exact) return exact;

  const aliases = PLACEMENT_ALIASES[placementKey] || [];
  for (const alias of aliases) {
    const found = placements.find((p) => p && (p.key === alias || p.id === alias));
    if (found) return found;
  }

  return null;
}

export function getDeviceClasses(
  devices?: { desktop?: boolean; tablet?: boolean; mobile?: boolean },
  deviceTargeting?: string
): string {
  // Explicit unit-level device targeting takes priority when restrictive
  if (deviceTargeting === 'desktop_only') return 'hidden lg:block';
  if (deviceTargeting === 'mobile_only') return 'md:hidden';
  if (deviceTargeting === 'tablet_only') return 'hidden md:block lg:hidden';
  if (deviceTargeting === 'desktop_tablet') return 'hidden md:block';
  if (deviceTargeting === 'mobile_tablet') return 'lg:hidden';

  if (!devices) return '';
  const { desktop = true, tablet = true, mobile = true } = devices;
  if (!desktop && !tablet && !mobile) return 'hidden';
  if (desktop && tablet && mobile) return '';
  if (desktop && !tablet && !mobile) return 'hidden lg:block';
  if (!desktop && tablet && !mobile) return 'hidden md:block lg:hidden';
  if (!desktop && !tablet && mobile) return 'md:hidden';
  if (desktop && tablet && !mobile) return 'hidden md:block';
  if (!desktop && tablet && mobile) return 'lg:hidden';
  if (desktop && !tablet && mobile) return 'md:max-lg:hidden';
  return '';
}

/**
 * Matches Tailwind responsive breakpoints (mobile < 768, tablet 768–1023, desktop >= 1024)
 * so non-matching AdSense `<ins>` elements are NEVER mounted into the DOM where they
 * would hijack Google's FIFO `adsbygoogle.push({})` queue with availableWidth=0.
 */
export function doesViewportMatchDevice(
  viewportWidth: number,
  devices?: { desktop?: boolean; tablet?: boolean; mobile?: boolean },
  deviceTargeting?: string
): boolean {
  const isMobile = viewportWidth < 768;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
  const isDesktop = viewportWidth >= 1024;

  if (deviceTargeting === 'desktop_only') return isDesktop;
  if (deviceTargeting === 'mobile_only') return isMobile;
  if (deviceTargeting === 'tablet_only') return isTablet;
  if (deviceTargeting === 'desktop_tablet') return isDesktop || isTablet;
  if (deviceTargeting === 'mobile_tablet') return isMobile || isTablet;

  if (!devices) return true;
  const { desktop = true, tablet = true, mobile = true } = devices;
  if (isMobile) return mobile;
  if (isTablet) return tablet;
  if (isDesktop) return desktop;
  return true;
}

export interface ClientAdsResponse {
  settings?: {
    publisherId?: string;
    autoAdsEnabled?: boolean;
    lazyLoadEnabled?: boolean;
    consentModeV2?: boolean;
    testMode?: boolean;
    adBlockerNoticeEnabled?: boolean;
    minWordCountForAds?: number;
    excludedCategories?: string[];
  };
  placements?: any[];
  adUnits?: any[];
}

export interface ResolvedAdSpec {
  publisherId: string;
  testMode: boolean;
  placement: any | null;
  linkedUnit: any | null;
  unitId?: string;
  isAllowed: boolean;
  renderMode: 'adsense' | 'custom_html' | 'text_link' | 'preview' | 'none';
  effectiveSlotId: string;
  adFormat?: string;
  adLayout?: string;
  adLayoutKey?: string;
  fullWidthResponsive: boolean;
  fixedWidth?: number;
  fixedHeight?: number;
  customHtml: string;
  targetUrl: string;
  labelOverride?: string;
  deviceClasses: string;
}

export function resolveAdSpec({
  adsData,
  placementKey,
  slotIdProp,
  pathname,
  defaultHomeAllowed = true,
  fallbackLabel,
}: {
  adsData: ClientAdsResponse | null;
  placementKey?: string;
  slotIdProp?: string;
  pathname: string;
  defaultHomeAllowed?: boolean;
  fallbackLabel?: string;
}): ResolvedAdSpec {
  const globalPubId = adsData?.settings?.publisherId || ADSENSE_CONFIG.publisherId;
  const testMode = Boolean(adsData?.settings?.testMode);
  const placements = adsData?.placements || [];
  const adUnits = adsData?.adUnits || [];

  const placement = findMatchingPlacement(placements, placementKey);

  // Page targeting check
  const isHome = pathname === '/' || pathname === '';
  const isCategory = pathname.startsWith('/category/');
  const isArchive = pathname === '/articles' || pathname.startsWith('/articles/');
  const isArticle = !isHome && !isCategory && !isArchive && !pathname.startsWith('/admin');

  let isAllowed = true;
  if (placement) {
    if (placement.status === 'PAUSED') {
      isAllowed = false;
    }
    const tp = placement.targetPages;
    if (tp) {
      if (isHome && tp.home === false) isAllowed = false;
      if (isArticle && tp.article === false) isAllowed = false;
      if (isCategory && tp.category === false) isAllowed = false;
      if (isArchive && tp.archive === false) isAllowed = false;
    } else if (isHome && !defaultHomeAllowed) {
      isAllowed = false;
    }
  } else if (isHome && !defaultHomeAllowed) {
    isAllowed = false;
  }

  // Excluded categories check
  const excludedCats = adsData?.settings?.excludedCategories || [];
  if (isAllowed && excludedCats.length > 0) {
    const cleanPath = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (cleanPath && excludedCats.some((c) => c && cleanPath === c.toLowerCase())) {
      isAllowed = false;
    }
  }

  // Resolve primary unit & waterfall tiers (supporting fallback to active Tier 2+ if Tier 1 is missing/paused)
  let linkedUnit: any = null;
  let activeTier: any = null;

  if (placement) {
    const waterfallTiers: any[] = Array.isArray(placement.waterfall) ? placement.waterfall : [];

    // 1. Check explicit assignedUnitId first if active
    if (placement.assignedUnitId) {
      const explicitUnit = adUnits.find((u: any) => u && u.id === placement.assignedUnitId);
      if (explicitUnit && explicitUnit.isActive !== false) {
        linkedUnit = explicitUnit;
        activeTier = waterfallTiers.find((t: any) => t && t.adUnitId === explicitUnit.id) || waterfallTiers[0] || null;
      }
    }

    // 2. Otherwise walk active waterfall tiers in order
    if (!linkedUnit && waterfallTiers.length > 0) {
      for (const tier of waterfallTiers) {
        if (!tier || tier.isActive === false) continue;
        if (tier.adUnitId) {
          const u = adUnits.find((item: any) => item && item.id === tier.adUnitId);
          if (u && u.isActive !== false) {
            linkedUnit = u;
            activeTier = tier;
            break;
          }
          // Skip tier pointing to deleted or paused unit
          continue;
        }
        // Standalone waterfall tier with inline code/slot
        if (tier.slotOrCode) {
          activeTier = tier;
          break;
        }
      }
    }

    // 3. If placement has explicit assignment that is paused (and no fallback tier), keep disallowed
    if (!linkedUnit && !activeTier && placement.assignedUnitId) {
      const pausedUnit = adUnits.find((u: any) => u && u.id === placement.assignedUnitId);
      if (pausedUnit && pausedUnit.isActive === false) {
        isAllowed = false;
      }
    }

    // 4. Respect explicit unassigned placement ("None / Collapse Placement")
    if (!linkedUnit && !activeTier && !placement.assignedUnitId && waterfallTiers.length === 0) {
      isAllowed = false;
    }
  }

  // Raw code/slot resolution priority:
  // Ad unit snippet/HTML -> Ad unit custom fallback -> Tier slot/code -> Ad unit slotId -> prop slotId (only when no placement row exists)
  const rawCode = linkedUnit
    ? linkedUnit.adCodeSnippet ||
      linkedUnit.customFallbackHtml ||
      activeTier?.slotOrCode ||
      linkedUnit.slotId ||
      ''
    : activeTier?.slotOrCode || (!placement ? slotIdProp || '' : '');

  const rawString = typeof rawCode === 'string' ? rawCode.trim() : String(rawCode || '').trim();
  const parsedIns = parseAdSenseInsSnippet(rawString);

  const unitProvider = String(linkedUnit?.provider || activeTier?.type || 'adsense').toLowerCase();
  const hasHtmlMarkup = rawString.includes('<');

  const isAdSenseProvider = unitProvider === 'adsense' || unitProvider === 'google_adsense';
  const isCustomProvider = [
    'html',
    'custom_html',
    'custom_script',
    'direct_sponsor',
    'affiliate',
    'house_ad',
    'gam',
  ].includes(unitProvider);

  let renderMode: ResolvedAdSpec['renderMode'] = 'none';
  let effectiveSlotId = '';
  let customHtml = '';
  let publisherId = parsedIns?.client || linkedUnit?.publisherId || globalPubId;
  let adFormat: string | undefined;
  let adLayout: string | undefined;
  let adLayoutKey: string | undefined;
  let fullWidthResponsive = true;
  let fixedWidth: number | undefined;
  let fixedHeight: number | undefined;

  // Normalize publisher ID to ca-pub-...
  if (publisherId && /^pub-\d+$/i.test(publisherId.trim())) {
    publisherId = `ca-${publisherId.trim()}`;
  }

  if (parsedIns && (parsedIns.slot || parsedIns.client)) {
    // Pasted AdSense <ins> snippet -> always render cleanly through native AdSense renderer
    renderMode = 'adsense';
    const unitNumericSlot = String(linkedUnit?.slotId || '').replace(/\D+/g, '');
    effectiveSlotId = parsedIns.slot || unitNumericSlot;
    // Also infer format if snippet omitted data-ad-format (e.g. multiplex units)
    adFormat = parsedIns.format || (linkedUnit?.format === 'multiplex' ? 'autorelaxed' : undefined);
    adLayout = parsedIns.layout;
    adLayoutKey = parsedIns.layoutKey;
    fullWidthResponsive = parsedIns.fullWidthResponsive !== 'false';
    fixedWidth = parsedIns.width;
    fixedHeight = parsedIns.height;
  } else if (hasHtmlMarkup) {
    // Custom HTML / Script / Banner / GAM tag
    renderMode = 'custom_html';
    customHtml = rawString;
  } else if (isCustomProvider && rawString) {
    // Plain-text sponsor / house ad label + optional targetUrl
    renderMode = 'text_link';
    customHtml = rawString;
  } else if ((isAdSenseProvider || !isCustomProvider) && rawString) {
    // Numeric AdSense slot ID
    const cleanSlot = rawString.trim();
    if (/^\d{5,}$/.test(cleanSlot)) {
      renderMode = 'adsense';
      effectiveSlotId = cleanSlot;
      const fmtDims = parseFormatDimensions(linkedUnit?.format);
      if (fmtDims.width && fmtDims.height) {
        fixedWidth = fmtDims.width;
        fixedHeight = fmtDims.height;
        fullWidthResponsive = false;
      } else if (linkedUnit?.format === 'multiplex') {
        adFormat = 'autorelaxed';
      } else if (linkedUnit?.format === 'fluid_native' || linkedUnit?.format === 'in_article') {
        adFormat = 'fluid';
        adLayout = 'in-article';
      }
    } else if (testMode) {
      renderMode = 'preview';
    }
  } else if (isAllowed && testMode) {
    renderMode = 'preview';
  }

  // Respect unit showAdBadge toggle
  const labelOverride =
    linkedUnit && linkedUnit.showAdBadge === false
      ? ''
      : linkedUnit?.badgeText || fallbackLabel;

  return {
    publisherId,
    testMode,
    placement,
    linkedUnit,
    unitId: linkedUnit?.id || activeTier?.adUnitId || undefined,
    isAllowed: isAllowed && renderMode !== 'none',
    renderMode,
    effectiveSlotId,
    adFormat,
    adLayout,
    adLayoutKey,
    fullWidthResponsive,
    fixedWidth,
    fixedHeight,
    customHtml,
    targetUrl: activeTier?.targetUrl || linkedUnit?.targetUrl || '',
    labelOverride,
    deviceClasses: getDeviceClasses(placement?.devices, linkedUnit?.deviceTargeting),
  };
}
