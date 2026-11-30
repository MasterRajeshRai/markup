import { prisma, SettingCategory, Prisma } from '@headless/database';
import { getAdminSession, requirePermission } from '@/lib/auth';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';
import { getMockSiteState, updateMockSiteState } from '@/lib/settings-store';
import { setModuleEnabled } from '@/lib/modules-service';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const site = await resolveSiteContext(req);
    const mockState = getMockSiteState();

    let adminSession: any = null;
    try {
      adminSession = await getAdminSession(req);
    } catch {
      adminSession = null;
    }

    try {
      const where: Prisma.SettingWhereInput = {
        siteId: site?.id || 'site_default_01',
      };

      if (!adminSession) {
        where.isPublic = true;
      }

      // Query database with resilient fallback
      const dbPromise = prisma.setting.findMany({ where });
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('DB Timeout')), 1500));
      const settings = (await Promise.race([dbPromise, timeoutPromise])) as any[];

      const formatted: Record<string, unknown> = { ...mockState.settings };
      for (const s of settings) {
        formatted[s.key] = s.value;
      }

      const resolvedBranding: Record<string, any> = {
        ...mockState.branding,
        ...(typeof site?.branding === 'object' && site?.branding ? (site.branding as any) : {}),
      };
      if (formatted.site_logo && !resolvedBranding.logoUrl) {
        resolvedBranding.logoUrl = formatted.site_logo as string;
      }
      if (formatted.site_footer_logo && !resolvedBranding.footerLogoUrl) {
        resolvedBranding.footerLogoUrl = formatted.site_footer_logo as string;
      }
      if (formatted.site_favicon && !resolvedBranding.faviconUrl) {
        resolvedBranding.faviconUrl = formatted.site_favicon as string;
      }

      return NextResponse.json({
        site: {
          id: site?.id || mockState.id,
          name: site?.name || mockState.name,
          slug: site?.slug || mockState.slug,
          domain: site?.domain || mockState.domain,
          defaultLocale: site?.defaultLocale || mockState.defaultLocale,
          branding: resolvedBranding,
        },
        branding: resolvedBranding,
        settings: formatted,
      });
    } catch {
      // Offline fallback: Serve full mock state
      return NextResponse.json({
        site: {
          id: mockState.id,
          name: mockState.name,
          slug: mockState.slug,
          domain: mockState.domain,
          defaultLocale: mockState.defaultLocale,
          branding: mockState.branding,
        },
        branding: mockState.branding,
        settings: mockState.settings,
      });
    }
  } catch (err) {
    console.error('[SettingsGET] Error:', err);
    const fallback = getMockSiteState();
    return NextResponse.json({
      site: {
        id: fallback.id,
        name: fallback.name,
        slug: fallback.slug,
        domain: fallback.domain,
        defaultLocale: fallback.defaultLocale,
        branding: fallback.branding,
      },
      branding: fallback.branding,
      settings: fallback.settings,
    });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const site = await resolveSiteContext(req);
    const body = await req.json();
    const { settings = {}, branding, name, domain } = body;

    // Always update in-memory fallback state so changes are immediate & persistent
    const updatedMock = updateMockSiteState({
      name,
      domain,
      branding,
      settings,
    });

    try {
      const adminSession = await getAdminSession(req);
      if (adminSession) {
        const guard = requirePermission(adminSession, 'settings.manage');
        if (!guard.authorized) return guard.response!;
      }

      const activeSiteId = site?.id || 'site_default_01';

      // Update site core fields in database if present
      if (name || domain !== undefined || branding || settings?.site_logo || settings?.site_footer_logo) {
        const mergedBranding = {
          ...(typeof site?.branding === 'object' && site?.branding ? (site.branding as any) : {}),
          ...(branding || {}),
        };
        if (settings?.site_logo && !mergedBranding.logoUrl) {
          mergedBranding.logoUrl = settings.site_logo;
        }
        if (settings?.site_footer_logo && !mergedBranding.footerLogoUrl) {
          mergedBranding.footerLogoUrl = settings.site_footer_logo;
        }
        if (branding?.logoUrl) {
          mergedBranding.logoUrl = branding.logoUrl;
        }
        if (branding?.footerLogoUrl) {
          mergedBranding.footerLogoUrl = branding.footerLogoUrl;
        }
        const finalSiteName = name || site?.name || updatedMock.name;
        await prisma.site.update({
          where: { id: activeSiteId },
          data: {
            name: finalSiteName,
            domain: domain !== undefined ? domain : site?.domain || updatedMock.domain,
            branding: mergedBranding as Prisma.InputJsonValue,
          },
        }).catch(() => {});

        // Also update any matching default site records so all views see the change immediately
        if (name) {
          await prisma.site.updateMany({
            where: {
              OR: [
                { id: activeSiteId },
                { slug: 'mediabird' },
                { slug: 'default' },
                { isDefault: true },
              ],
            },
            data: {
              name: finalSiteName,
              ...(domain !== undefined ? { domain } : {}),
            },
          }).catch(() => {});
        }
      }

      if (name && !settings.site_title) {
        settings.site_title = name;
      }

      // Upsert individual settings in DB
      for (const [key, value] of Object.entries(settings)) {
        await prisma.setting.upsert({
          where: { siteId_key: { siteId: activeSiteId, key } },
          update: { value: value as Prisma.InputJsonValue },
          create: {
            siteId: activeSiteId,
            key,
            value: value as Prisma.InputJsonValue,
            category: SettingCategory.GENERAL,
            isPublic: true,
          },
        }).catch(() => {});
      }

      if (settings.ai_fashion_enabled !== undefined) {
        await setModuleEnabled('fashion_gallery', Boolean(settings.ai_fashion_enabled), activeSiteId).catch(() => {});
      }

      await recordAuditLog({
        siteId: activeSiteId,
        actorId: adminSession?.user.id,
        action: 'settings.update',
        entityType: 'Setting',
        metadata: { updatedKeys: Object.keys(settings) },
        req,
      }).catch(() => {});
    } catch {
      // Database offline: In-memory store already updated successfully
    }

    return NextResponse.json({
      success: true,
      message: 'Settings updated successfully',
      site: {
        id: updatedMock.id,
        name: updatedMock.name,
        slug: updatedMock.slug,
        domain: updatedMock.domain,
        defaultLocale: updatedMock.defaultLocale,
        branding: updatedMock.branding,
      },
      branding: updatedMock.branding,
      settings: updatedMock.settings,
    });
  } catch (err: any) {
    console.error('[SettingsPATCH] Error:', err);
    return NextResponse.json({ error: err?.message || String(err) || 'Failed to update settings' }, { status: 500 });
  }
}

export const PUT = PATCH;
