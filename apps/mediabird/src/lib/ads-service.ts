import fs from 'node:fs';
import path from 'node:path';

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
  placement: string;
  format: string;
  deviceTargeting: 'all' | 'desktop_only' | 'mobile_only' | string;
  isActive: boolean;
  priority: number;
  customFallbackHtml?: string;
  impressions30d: number;
  clicks30d: number;
  ctr: number;
  earnings30d: number;
}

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

function getAdsConfigFilePath(): string {
  const candidates = [
    path.join(process.cwd(), '..', 'admin', 'src', 'data', 'ads-config.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'ads-config.json'),
    path.join(process.cwd(), 'src', 'data', 'ads-config.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

export function loadAdsConfigData(): {
  settings?: AdSenseSettings;
  adUnits?: AdUnitItem[];
  placements?: AdPlacementItem[];
  adsTxt?: string;
} {
  try {
    const filePath = getAdsConfigFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    // Graceful fallback in browser or edge
  }
  return {};
}

export function getAdPlacements(): AdPlacementItem[] {
  const data = loadAdsConfigData();
  return data.placements || [];
}

export function getPlacementByKey(key: string): AdPlacementItem | undefined {
  const placements = getAdPlacements();
  return placements.find((p) => p.key === key);
}

/**
 * Returns Tailwind responsive visibility utility classes for the target device configuration.
 */
export function getDeviceVisibilityClasses(devices?: PlacementTargetDevices): string {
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
 * Checks whether an ad placement is allowed to display on the given page path or page type.
 */
export function isPlacementAllowedOnPage(
  placement?: AdPlacementItem | null,
  pageType?: 'home' | 'article' | 'category' | 'archive' | 'other'
): boolean {
  if (!placement) return true;
  if (placement.status === 'PAUSED') return false;
  if (!placement.targetPages || !pageType) return true;

  return Boolean(placement.targetPages[pageType]);
}
