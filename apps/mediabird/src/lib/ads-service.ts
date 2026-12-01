import fs from 'node:fs';
import path from 'node:path';
import { ADSENSE_CONFIG } from '@/lib/monetization';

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
  provider?: string;
  adCodeSnippet?: string;
  customFallbackHtml?: string;
  targetUrl?: string;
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

export interface AdsPayload {
  settings: AdSenseSettings;
  adUnits: AdUnitItem[];
  placements: AdPlacementItem[];
  adsTxt: string;
}

function getCmsBaseUrl(): string {
  return (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');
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

export function loadAdsConfigData(): Partial<AdsPayload> {
  try {
    const filePath = getAdsConfigFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch {
    // Graceful fallback
  }
  return {};
}

const DEFAULT_SETTINGS: AdSenseSettings = {
  publisherId: ADSENSE_CONFIG.publisherId,
  autoAdsEnabled: false,
  lazyLoadEnabled: true,
  consentModeV2: true,
  testMode: false,
  adBlockerNoticeEnabled: false,
  minWordCountForAds: 450,
  autoInjectParagraphs: [2, 5, 9],
  excludedCategories: ['privacy-policy', 'terms-of-use'],
};

/**
 * Fetches live ads config from the Admin CMS API (PostgreSQL-backed) with 5s timeout,
 * falling back cleanly to local disk cache and defaults if unreachable.
 */
export async function fetchLiveAdsConfig(): Promise<AdsPayload> {
  const cmsBase = getCmsBaseUrl();
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${cmsBase}/ads`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      return {
        settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
        adUnits: Array.isArray(data.adUnits) ? data.adUnits : [],
        placements: Array.isArray(data.placements) ? data.placements : [],
        adsTxt:
          typeof data.adsTxt === 'string' && data.adsTxt.trim()
            ? data.adsTxt
            : `google.com, ${ADSENSE_CONFIG.publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`,
      };
    }
  } catch {
    // Fallback to local file cache
  }

  const disk = loadAdsConfigData();
  return {
    settings: { ...DEFAULT_SETTINGS, ...(disk.settings || {}) },
    adUnits: Array.isArray(disk.adUnits) ? disk.adUnits : [],
    placements: Array.isArray(disk.placements) ? disk.placements : [],
    adsTxt:
      typeof disk.adsTxt === 'string' && disk.adsTxt.trim()
        ? disk.adsTxt
        : `google.com, ${ADSENSE_CONFIG.publisherId.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`,
  };
}

export function getAdPlacements(): AdPlacementItem[] {
  const data = loadAdsConfigData();
  return data.placements || [];
}

export function getPlacementByKey(key: string): AdPlacementItem | undefined {
  const placements = getAdPlacements();
  return placements.find((p) => p.key === key);
}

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

export function isPlacementAllowedOnPage(
  placement?: AdPlacementItem | null,
  pageType?: 'home' | 'article' | 'category' | 'archive' | 'other'
): boolean {
  if (!placement) return true;
  if (placement.status === 'PAUSED') return false;
  if (!placement.targetPages || !pageType) return true;

  return Boolean(placement.targetPages[pageType]);
}
