import fs from 'node:fs';
import path from 'node:path';
import { prisma, SettingCategory, type Prisma } from '@headless/database';

export interface GtmConsentModeConfig {
  enabled: boolean;
  defaultAnalyticsStorage: 'granted' | 'denied';
  defaultAdStorage: 'granted' | 'denied';
  defaultAdUserData: 'granted' | 'denied';
  defaultAdPersonalization: 'granted' | 'denied';
  waitForUpdateMs: number;
}

export interface GtmEnhancedEventsConfig {
  spaPageViews: boolean;
  scrollDepth: boolean;
  articleReadTime: boolean;
  outboundLinks: boolean;
  adInteractions: boolean;
  searchQueries: boolean;
  newsletterSubscribes: boolean;
  formSubmissions: boolean;
}

export interface GtmDataLayerVar {
  key: string;
  value: string;
}

export interface GtmConfig {
  gtmEnabled: boolean;
  gtmContainerId: string;
  serverSideUrl: string;
  dataLayerName: string;
  ga4MeasurementId: string;
  googleAdsId: string;
  keepDirectGtagFallback: boolean;
  debugMode: boolean;
  excludePaths: string[];
  gtmAuth: string;
  gtmPreview: string;
  consentModeV2: GtmConsentModeConfig;
  enhancedEvents: GtmEnhancedEventsConfig;
  customDataLayerVars: GtmDataLayerVar[];
  customHeadHtml: string;
  customBodyNoScriptHtml: string;
  updatedAt?: string;
}

const GTM_SETTING_KEY = 'gtm_tracking_config';
const DISK_FALLBACK_PATH = path.resolve(process.cwd(), 'data/gtm-config.json');

export const DEFAULT_GTM_CONFIG: GtmConfig = {
  gtmEnabled: true,
  gtmContainerId: '',
  serverSideUrl: '',
  dataLayerName: 'dataLayer',
  ga4MeasurementId: 'G-SBLJQNLZVE',
  googleAdsId: 'AW-16609865870',
  keepDirectGtagFallback: true,
  debugMode: false,
  excludePaths: ['/admin', '/api'],
  gtmAuth: '',
  gtmPreview: '',
  consentModeV2: {
    enabled: true,
    defaultAnalyticsStorage: 'granted',
    defaultAdStorage: 'granted',
    defaultAdUserData: 'granted',
    defaultAdPersonalization: 'granted',
    waitForUpdateMs: 500,
  },
  enhancedEvents: {
    spaPageViews: true,
    scrollDepth: true,
    articleReadTime: true,
    outboundLinks: true,
    adInteractions: true,
    searchQueries: true,
    newsletterSubscribes: true,
    formSubmissions: true,
  },
  customDataLayerVars: [
    { key: 'site_name', value: 'Media Bird Magazine' },
    { key: 'platform', value: 'nextjs_headless' },
  ],
  customHeadHtml: '',
  customBodyNoScriptHtml: '',
};

let cachedGtmConfig: GtmConfig = { ...DEFAULT_GTM_CONFIG };

export function isValidGtmContainerId(id?: string | null): boolean {
  if (!id || !id.trim()) return false;
  return /^GTM-[A-Z0-9]{4,12}$/i.test(id.trim());
}

export function isValidGa4Id(id?: string | null): boolean {
  if (!id || !id.trim()) return false;
  return /^G-[A-Z0-9]{6,14}$/i.test(id.trim());
}

export function isValidGoogleAdsId(id?: string | null): boolean {
  if (!id || !id.trim()) return false;
  return /^AW-\d{6,14}$/i.test(id.trim());
}

export function isValidServerContainerUrl(url?: string | null): boolean {
  if (!url || !url.trim()) return true; // optional
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeDataLayerName(name?: string | null): string {
  const clean = String(name || 'dataLayer').replace(/[^a-zA-Z0-9_$]/g, '');
  return clean && /^[a-zA-Z_$]/.test(clean) ? clean : 'dataLayer';
}

function normalizeGtmConfig(raw?: Partial<GtmConfig> | null): GtmConfig {
  const src = raw || {};
  return {
    gtmEnabled: src.gtmEnabled !== undefined ? Boolean(src.gtmEnabled) : DEFAULT_GTM_CONFIG.gtmEnabled,
    gtmContainerId: String(src.gtmContainerId || '').trim().toUpperCase(),
    serverSideUrl: String(src.serverSideUrl || '').trim().replace(/\/+$/, ''),
    dataLayerName: sanitizeDataLayerName(src.dataLayerName),
    ga4MeasurementId: String(src.ga4MeasurementId ?? DEFAULT_GTM_CONFIG.ga4MeasurementId).trim().toUpperCase(),
    googleAdsId: String(src.googleAdsId ?? DEFAULT_GTM_CONFIG.googleAdsId).trim().toUpperCase(),
    keepDirectGtagFallback:
      src.keepDirectGtagFallback !== undefined
        ? Boolean(src.keepDirectGtagFallback)
        : DEFAULT_GTM_CONFIG.keepDirectGtagFallback,
    debugMode: Boolean(src.debugMode),
    excludePaths: Array.isArray(src.excludePaths)
      ? src.excludePaths.map((p) => String(p).trim()).filter(Boolean)
      : [...DEFAULT_GTM_CONFIG.excludePaths],
    gtmAuth: String(src.gtmAuth || '').trim(),
    gtmPreview: String(src.gtmPreview || '').trim(),
    consentModeV2: {
      enabled:
        src.consentModeV2?.enabled !== undefined
          ? Boolean(src.consentModeV2.enabled)
          : DEFAULT_GTM_CONFIG.consentModeV2.enabled,
      defaultAnalyticsStorage:
        src.consentModeV2?.defaultAnalyticsStorage === 'denied' ? 'denied' : 'granted',
      defaultAdStorage: src.consentModeV2?.defaultAdStorage === 'denied' ? 'denied' : 'granted',
      defaultAdUserData: src.consentModeV2?.defaultAdUserData === 'denied' ? 'denied' : 'granted',
      defaultAdPersonalization:
        src.consentModeV2?.defaultAdPersonalization === 'denied' ? 'denied' : 'granted',
      waitForUpdateMs: Math.max(
        0,
        Math.min(5000, Number(src.consentModeV2?.waitForUpdateMs ?? 500) || 500)
      ),
    },
    enhancedEvents: {
      spaPageViews: src.enhancedEvents?.spaPageViews ?? true,
      scrollDepth: src.enhancedEvents?.scrollDepth ?? true,
      articleReadTime: src.enhancedEvents?.articleReadTime ?? true,
      outboundLinks: src.enhancedEvents?.outboundLinks ?? true,
      adInteractions: src.enhancedEvents?.adInteractions ?? true,
      searchQueries: src.enhancedEvents?.searchQueries ?? true,
      newsletterSubscribes: src.enhancedEvents?.newsletterSubscribes ?? true,
      formSubmissions: src.enhancedEvents?.formSubmissions ?? true,
    },
    customDataLayerVars: Array.isArray(src.customDataLayerVars)
      ? src.customDataLayerVars
          .filter((v) => v && String(v.key || '').trim().length > 0)
          .map((v) => ({
            key: String(v.key).trim().slice(0, 64),
            value: String(v.value ?? '').trim().slice(0, 200),
          }))
      : [...DEFAULT_GTM_CONFIG.customDataLayerVars],
    customHeadHtml: typeof src.customHeadHtml === 'string' ? src.customHeadHtml : '',
    customBodyNoScriptHtml:
      typeof src.customBodyNoScriptHtml === 'string' ? src.customBodyNoScriptHtml : '',
    updatedAt: src.updatedAt,
  };
}

function loadFromDisk(): GtmConfig | null {
  try {
    if (fs.existsSync(DISK_FALLBACK_PATH)) {
      return normalizeGtmConfig(JSON.parse(fs.readFileSync(DISK_FALLBACK_PATH, 'utf8')));
    }
  } catch {
    // ignore
  }
  return null;
}

function saveToDisk(cfg: GtmConfig): void {
  try {
    const dir = path.dirname(DISK_FALLBACK_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DISK_FALLBACK_PATH, JSON.stringify(cfg, null, 2), 'utf8');
  } catch {
    // ignore
  }
}

export async function loadGtmConfig(siteId = 'site_default_01'): Promise<GtmConfig> {
  try {
    const row = await prisma.setting.findUnique({
      where: { siteId_key: { siteId, key: GTM_SETTING_KEY } },
    });
    if (row && row.value && typeof row.value === 'object') {
      cachedGtmConfig = normalizeGtmConfig(row.value as Partial<GtmConfig>);
      return cachedGtmConfig;
    }
  } catch {
    // Fallback to disk/memory
  }

  const disk = loadFromDisk();
  if (disk) {
    cachedGtmConfig = disk;
    return disk;
  }
  return cachedGtmConfig;
}

export async function saveGtmConfig(
  siteId: string,
  partial: Partial<GtmConfig>
): Promise<GtmConfig> {
  const current = await loadGtmConfig(siteId);
  const merged = normalizeGtmConfig({
    ...current,
    ...partial,
    consentModeV2: partial.consentModeV2
      ? { ...current.consentModeV2, ...partial.consentModeV2 }
      : current.consentModeV2,
    enhancedEvents: partial.enhancedEvents
      ? { ...current.enhancedEvents, ...partial.enhancedEvents }
      : current.enhancedEvents,
    updatedAt: new Date().toISOString(),
  });

  cachedGtmConfig = merged;
  saveToDisk(merged);

  try {
    await prisma.setting.upsert({
      where: { siteId_key: { siteId, key: GTM_SETTING_KEY } },
      create: {
        siteId,
        key: GTM_SETTING_KEY,
        value: merged as unknown as Prisma.InputJsonValue,
        category: SettingCategory.GENERAL,
        isPublic: false,
      },
      update: {
        value: merged as unknown as Prisma.InputJsonValue,
      },
    });
  } catch (err) {
    console.error('[gtm-service] Failed to persist GTM config:', err);
  }

  return merged;
}

export function buildGtmSnippets(cfg: GtmConfig): {
  headScript: string;
  bodyNoScript: string;
  consentDefaultScript: string;
} {
  const host = cfg.serverSideUrl || 'https://www.googletagmanager.com';
  const dl = cfg.dataLayerName || 'dataLayer';
  const dlParam = dl !== 'dataLayer' ? `&l=${encodeURIComponent(dl)}` : '';
  const authParam =
    cfg.gtmAuth && cfg.gtmPreview
      ? `&gtm_auth=${encodeURIComponent(cfg.gtmAuth)}&gtm_preview=${encodeURIComponent(cfg.gtmPreview)}&gtm_cookies_win=x`
      : '';

  const consentDefaultScript = cfg.consentModeV2.enabled
    ? `window.${dl} = window.${dl} || [];
function gtag(){${dl}.push(arguments);}
gtag('consent', 'default', {
  'analytics_storage': '${cfg.consentModeV2.defaultAnalyticsStorage}',
  'ad_storage': '${cfg.consentModeV2.defaultAdStorage}',
  'ad_user_data': '${cfg.consentModeV2.defaultAdUserData}',
  'ad_personalization': '${cfg.consentModeV2.defaultAdPersonalization}',
  'wait_for_update': ${cfg.consentModeV2.waitForUpdateMs}
});`
    : '';

  const headScript = isValidGtmContainerId(cfg.gtmContainerId)
    ? `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'${host}/gtm.js?id='+i+dl+'${authParam}';f.parentNode.insertBefore(j,f);
})(window,document,'script','${dl}','${cfg.gtmContainerId}');`
    : '';

  const bodyNoScript = isValidGtmContainerId(cfg.gtmContainerId)
    ? `<iframe src="${host}/ns.html?id=${cfg.gtmContainerId}${dlParam}${authParam}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`
    : '';

  return { headScript, bodyNoScript, consentDefaultScript };
}
