import { SettingCategory } from '@headless/database';
import fs from 'node:fs';
import path from 'node:path';

export interface SiteBranding {
  logoUrl?: string;
  footerLogoUrl?: string;
  faviconUrl?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface SiteSettingsData {
  site_title: string;
  site_tagline: string;
  site_logo?: string;
  site_footer_logo?: string;
  site_favicon?: string;
  meta_description: string;
  analytics_id: string;
  robots: string;
  email_notifications: boolean;
  publish_alerts: boolean;
  notification_email: string;
  webhook_url: string;
  two_factor_required: boolean;
  session_timeout: string;
  allowed_ips: string;
  ai_fashion_enabled?: boolean;
}

interface InMemoSiteState {
  id: string;
  name: string;
  slug: string;
  domain: string;
  defaultLocale: string;
  isDefault: boolean;
  branding: SiteBranding;
  settings: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

// Global in-memory singleton to persist settings across dev requests
const globalSiteStore: InMemoSiteState = {
  id: 'site_default_01',
  name: 'Media Bird Magazine',
  slug: 'default',
  domain: 'http://localhost:3000',
  defaultLocale: 'en-US',
  isDefault: true,
  branding: {
    logoUrl: '/uploads/branding/site-logo.png',
    faviconUrl: '',
    primaryColor: '#3b82f6',
  },
  settings: {
    site_title: 'Media Bird Magazine',
    site_tagline: 'Telling It Slow, Saying It Right!',
    site_logo: '/uploads/branding/site-logo.png',
    site_favicon: '',
    meta_description: 'Enterprise API-first headless content management system.',
    analytics_id: 'G-MARKUP2026',
    robots: 'index, follow',
    email_notifications: true,
    publish_alerts: true,
    notification_email: 'mediabirdmag@gmail.com',
    webhook_url: 'http://localhost:3000/api/v1/webhooks/mock-consumer',
    two_factor_required: false,
    session_timeout: '60',
    allowed_ips: '',
    ai_fashion_enabled: false,
  },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: new Date().toISOString(),
};

function getSettingsFilePath(): string {
  const candidates = [
    path.join(process.cwd(), 'data', 'site-settings.json'),
    path.join(process.cwd(), '..', '..', 'data', 'site-settings.json'),
    path.join(process.cwd(), '..', 'admin', 'src', 'data', 'site-settings.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'site-settings.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

export function getMockSiteState(): InMemoSiteState {
  try {
    const filePath = getSettingsFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        ...globalSiteStore,
        ...parsed,
        branding: {
          ...globalSiteStore.branding,
          ...(parsed.branding || {}),
        },
        settings: {
          ...globalSiteStore.settings,
          ...(parsed.settings || {}),
        },
      };
    }
  } catch {}
  return globalSiteStore;
}

export function isAiFashionEnabled(): boolean {
  try {
    const state = getMockSiteState();
    return Boolean(state.settings?.ai_fashion_enabled);
  } catch {}
  return false;
}

export function updateMockSiteState(updates: {
  name?: string;
  domain?: string;
  branding?: Partial<SiteBranding>;
  settings?: Record<string, unknown>;
}): InMemoSiteState {
  if (updates.name !== undefined) globalSiteStore.name = updates.name;
  if (updates.domain !== undefined) globalSiteStore.domain = updates.domain;
  if (updates.branding) {
    globalSiteStore.branding = {
      ...globalSiteStore.branding,
      ...updates.branding,
    };
    // Sync top-level settings mirror
    if (updates.branding.logoUrl !== undefined) {
      globalSiteStore.settings.site_logo = updates.branding.logoUrl;
    }
    if (updates.branding.footerLogoUrl !== undefined) {
      globalSiteStore.settings.site_footer_logo = updates.branding.footerLogoUrl;
    }
    if (updates.branding.faviconUrl !== undefined) {
      globalSiteStore.settings.site_favicon = updates.branding.faviconUrl;
    }
  }
  if (updates.settings) {
    globalSiteStore.settings = {
      ...globalSiteStore.settings,
      ...updates.settings,
    };
    // Sync branding mirror
    if (typeof updates.settings.site_logo === 'string') {
      globalSiteStore.branding.logoUrl = updates.settings.site_logo;
    }
    if (typeof updates.settings.site_footer_logo === 'string') {
      globalSiteStore.branding.footerLogoUrl = updates.settings.site_footer_logo;
    }
    if (typeof updates.settings.site_favicon === 'string') {
      globalSiteStore.branding.faviconUrl = updates.settings.site_favicon;
    }
  }
  globalSiteStore.updatedAt = new Date().toISOString();
  return globalSiteStore;
}
