import { prisma } from '@headless/database';
import { getMockSiteState, updateMockSiteState } from '@/lib/settings-store';
export * from './modules-constants';
import { REGISTERED_MODULES } from './modules-constants';

// In-memory module toggle cache for fast lookups & DB offline resilience
let MODULES_STATE_CACHE: Record<string, boolean> = {};

// Initialize defaults
for (const m of REGISTERED_MODULES) {
  MODULES_STATE_CACHE[m.id] = m.enabled;
}

/**
 * Retrieves all CMS modules with their current active/inactive status.
 */
export async function getAllModules(siteId?: string): Promise<CmsModule[]> {
  try {
    const siteState = getMockSiteState();
    if (siteState.settings?.ai_fashion_enabled !== undefined) {
      const isEnabled = Boolean(siteState.settings.ai_fashion_enabled);
      MODULES_STATE_CACHE['fashion_gallery'] = isEnabled;
      MODULES_STATE_CACHE['fashion'] = isEnabled;
    }
  } catch {}

  try {
    if (siteId) {
      const setting = await prisma.setting.findFirst({
        where: { siteId, key: 'active_cms_modules' },
      });
      if (setting && setting.value && typeof setting.value === 'object') {
        const savedStates = setting.value as Record<string, boolean>;
        MODULES_STATE_CACHE = { ...MODULES_STATE_CACHE, ...savedStates };
      }
    }
  } catch {
    // Graceful offline fallback
  }

  return REGISTERED_MODULES.map((mod) => ({
    ...mod,
    enabled: mod.isCore ? true : (MODULES_STATE_CACHE[mod.id] ?? mod.enabled),
  }));
}

/**
 * Checks whether a specific module is currently enabled.
 */
export async function isModuleEnabled(moduleId: string, siteId?: string): Promise<boolean> {
  const mod = REGISTERED_MODULES.find((m) => m.id === moduleId);
  if (!mod) return false;
  if (mod.isCore) return true;

  if (MODULES_STATE_CACHE[moduleId] !== undefined) {
    return MODULES_STATE_CACHE[moduleId];
  }

  const all = await getAllModules(siteId);
  const found = all.find((m) => m.id === moduleId);
  return found ? found.enabled : false;
}

/**
 * Synchronous check against the memory cache.
 */
export function isModuleEnabledSync(moduleId: string): boolean {
  const mod = REGISTERED_MODULES.find((m) => m.id === moduleId);
  if (!mod) return false;
  if (mod.isCore) return true;
  return MODULES_STATE_CACHE[moduleId] ?? mod.enabled;
}

/**
 * Toggles a single module's enabled status and persists state.
 */
export async function setModuleEnabled(
  moduleId: string,
  enabled: boolean,
  siteId?: string
): Promise<CmsModule> {
  const mod = REGISTERED_MODULES.find((m) => m.id === moduleId);
  if (!mod) {
    throw new Error(`Module with ID "${moduleId}" not found.`);
  }

  if (mod.isCore && !enabled) {
    throw new Error(`Core foundation module "${mod.name}" cannot be deactivated.`);
  }

  MODULES_STATE_CACHE[moduleId] = enabled;

  if (moduleId === 'fashion_gallery' || moduleId === 'fashion') {
    MODULES_STATE_CACHE['fashion_gallery'] = enabled;
    MODULES_STATE_CACHE['fashion'] = enabled;
    try {
      updateMockSiteState({
        settings: {
          ai_fashion_enabled: enabled,
        },
      });
    } catch {}
  }

  try {
    if (siteId) {
      await prisma.setting.upsert({
        where: { siteId_key: { siteId, key: 'active_cms_modules' } },
        create: {
          siteId,
          key: 'active_cms_modules',
          value: MODULES_STATE_CACHE,
          isPublic: true,
        },
        update: {
          value: MODULES_STATE_CACHE,
        },
      });
    }
  } catch {
    // Offline resilience
  }

  return {
    ...mod,
    enabled,
  };
}

/**
 * Bulk updates multiple modules.
 */
export async function bulkSetModules(
  states: Record<string, boolean>,
  siteId?: string
): Promise<CmsModule[]> {
  for (const [id, enabled] of Object.entries(states)) {
    const mod = REGISTERED_MODULES.find((m) => m.id === id);
    if (mod && !mod.isCore) {
      MODULES_STATE_CACHE[id] = Boolean(enabled);
    }
  }

  if (states['fashion_gallery'] !== undefined || states['fashion'] !== undefined) {
    const enabled = Boolean(states['fashion_gallery'] ?? states['fashion']);
    MODULES_STATE_CACHE['fashion_gallery'] = enabled;
    MODULES_STATE_CACHE['fashion'] = enabled;
    try {
      updateMockSiteState({
        settings: {
          ai_fashion_enabled: enabled,
        },
      });
    } catch {}
  }

  try {
    if (siteId) {
      await prisma.setting.upsert({
        where: { siteId_key: { siteId, key: 'active_cms_modules' } },
        create: {
          siteId,
          key: 'active_cms_modules',
          value: MODULES_STATE_CACHE,
          isPublic: true,
        },
        update: {
          value: MODULES_STATE_CACHE,
        },
      });
    }
  } catch {
    // Offline resilience
  }

  return getAllModules(siteId);
}

/**
 * Determines which module owns a specific pathname.
 */
export function getModuleForRoute(pathname: string): CmsModule | null {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '');
  for (const mod of REGISTERED_MODULES) {
    if (mod.routes.some((r) => cleanPath === r || cleanPath.startsWith(r + '/'))) {
      return mod;
    }
  }
  return null;
}
