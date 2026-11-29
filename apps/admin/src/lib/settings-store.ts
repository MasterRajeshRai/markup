import fs from 'fs';
import path from 'path';
import { SettingCategory } from '@headless/database';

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

function getSettingsCandidatePaths(): string[] {
  return [
    path.join(process.cwd(), 'src', 'data', 'site-settings.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'site-settings.json'),
    path.join(process.cwd(), 'data', 'site-settings.json'),
    path.join(process.cwd(), '..', '..', 'data', 'site-settings.json'),
    path.join(process.cwd(), '..', 'admin', 'src', 'data', 'site-settings.json'),
  ];
}

function getSettingsFilePath(): string {
  const candidates = getSettingsCandidatePaths();
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

const DEFAULT_SITE_STORE: InMemoSiteState = {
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

let hasLoadedFromDisk = false;
let globalSiteStore: InMemoSiteState = { ...DEFAULT_SITE_STORE };

function loadFromDisk(): void {
  try {
    const filePath = getSettingsFilePath();
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(raw);
      globalSiteStore = {
        ...DEFAULT_SITE_STORE,
        ...parsed,
        branding: {
          ...DEFAULT_SITE_STORE.branding,
          ...(parsed.branding || {}),
        },
        settings: {
          ...DEFAULT_SITE_STORE.settings,
          ...(parsed.settings || {}),
        },
      };
    }
  } catch (err) {
    console.error('Failed to read site-settings.json from disk:', err);
  }
}

function persistToDisk(): void {
  try {
    const serialized = JSON.stringify(globalSiteStore, null, 2);
    const candidatePaths = getSettingsCandidatePaths();
    for (const p of candidatePaths) {
      try {
        const dir = path.dirname(p);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(p, serialized, 'utf8');
      } catch {}
    }
  } catch (err) {
    console.error('Failed to write site-settings.json to disk:', err);
  }
}

export function isAiFashionEnabled(): boolean {
  loadFromDisk();
  return Boolean(globalSiteStore.settings?.ai_fashion_enabled);
}

export function getMockSiteState(): InMemoSiteState {
  loadFromDisk();
  return globalSiteStore;
}

export function updateMockSiteState(updates: {
  name?: string;
  domain?: string;
  branding?: Partial<SiteBranding>;
  settings?: Record<string, unknown>;
}): InMemoSiteState {
  loadFromDisk();

  if (updates.name !== undefined) globalSiteStore.name = updates.name;
  if (updates.domain !== undefined) globalSiteStore.domain = updates.domain;
  if (updates.branding) {
    globalSiteStore.branding = {
      ...globalSiteStore.branding,
      ...updates.branding,
    };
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
  persistToDisk();
  return globalSiteStore;
}
