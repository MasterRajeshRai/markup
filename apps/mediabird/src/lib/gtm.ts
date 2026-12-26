export interface FrontendGtmConfig {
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
  consentModeV2: {
    enabled: boolean;
    defaultAnalyticsStorage: 'granted' | 'denied';
    defaultAdStorage: 'granted' | 'denied';
    defaultAdUserData: 'granted' | 'denied';
    defaultAdPersonalization: 'granted' | 'denied';
    waitForUpdateMs: number;
  };
  enhancedEvents: {
    spaPageViews: boolean;
    scrollDepth: boolean;
    articleReadTime: boolean;
    outboundLinks: boolean;
    adInteractions: boolean;
    searchQueries: boolean;
    newsletterSubscribes: boolean;
    formSubmissions: boolean;
  };
  customDataLayerVars: Array<{ key: string; value: string }>;
  customHeadHtml: string;
  customBodyNoScriptHtml: string;
}

export const FALLBACK_GTM_CONFIG: FrontendGtmConfig = {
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

export function isValidGtmId(id?: string | null): boolean {
  return Boolean(id && /^GTM-[A-Z0-9]{4,12}$/i.test(id.trim()));
}

export async function fetchLiveGtmConfig(): Promise<FrontendGtmConfig> {
  const cmsBase = (
    process.env.CMS_BASE_URL ||
    process.env.NEXT_PUBLIC_CMS_API_URL ||
    'http://localhost:3000/api/v1'
  ).replace(/\/+$/, '');

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${cmsBase}/gtm?public=true`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const json = await res.json();
      if (json?.config) {
        return {
          ...FALLBACK_GTM_CONFIG,
          ...json.config,
          consentModeV2: {
            ...FALLBACK_GTM_CONFIG.consentModeV2,
            ...(json.config.consentModeV2 || {}),
          },
          enhancedEvents: {
            ...FALLBACK_GTM_CONFIG.enhancedEvents,
            ...(json.config.enhancedEvents || {}),
          },
        };
      }
    }
  } catch {
    // Graceful fallback to existing direct GA4 / Google Ads tags
  }
  return FALLBACK_GTM_CONFIG;
}

export function pushToDataLayer(
  event: string,
  params: Record<string, any> = {},
  dataLayerName = 'dataLayer',
  debugMode = false
): void {
  if (typeof window === 'undefined') return;
  const w = window as any;
  const dl = dataLayerName || 'dataLayer';
  w[dl] = w[dl] || [];
  const payload = { event, ...params };
  w[dl].push(payload);
  if (debugMode) {
    console.info(`[GTM:${dl}]`, payload);
  }
}
