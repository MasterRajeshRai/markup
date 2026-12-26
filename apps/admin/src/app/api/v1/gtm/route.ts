import { NextRequest, NextResponse } from 'next/server';
import {
  buildGtmSnippets,
  isValidGa4Id,
  isValidGoogleAdsId,
  isValidGtmContainerId,
  isValidServerContainerUrl,
  loadGtmConfig,
  saveGtmConfig,
} from '@/lib/gtm-service';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';
import { recordAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const isPublic = req.nextUrl.searchParams.get('public') === 'true';

  if (isPublic) {
    const pub = await guard(req, { public: true });
    if (!pub.ok) return pub.response;
  } else {
    const sec = await guard(req, {
      anyPermission: ['settings.manage', 'seo.manage', 'ads.manage'],
    });
    if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;
  }

  try {
    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const config = await loadGtmConfig(siteId);

    return NextResponse.json(
      {
        success: true,
        config,
        validation: {
          hasValidGtmId: isValidGtmContainerId(config.gtmContainerId),
          hasValidGa4Id: isValidGa4Id(config.ga4MeasurementId),
          hasValidAdsId: isValidGoogleAdsId(config.googleAdsId),
          hasValidServerUrl: isValidServerContainerUrl(config.serverSideUrl),
          doubleCountWarning:
            config.gtmEnabled &&
            isValidGtmContainerId(config.gtmContainerId) &&
            config.keepDirectGtagFallback &&
            (isValidGa4Id(config.ga4MeasurementId) || isValidGoogleAdsId(config.googleAdsId)),
        },
        snippets: buildGtmSnippets(config),
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load GTM config' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const sec = await guard(req, {
    anyPermission: ['settings.manage', 'seo.manage', 'ads.manage'],
  });
  if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;

  try {
    const body = await req.json();

    if (body.gtmContainerId && body.gtmContainerId.trim() && !isValidGtmContainerId(body.gtmContainerId)) {
      return NextResponse.json(
        { error: 'Invalid GTM Container ID format. Expected GTM-XXXXXXX.' },
        { status: 400 }
      );
    }
    if (body.ga4MeasurementId && body.ga4MeasurementId.trim() && !isValidGa4Id(body.ga4MeasurementId)) {
      return NextResponse.json(
        { error: 'Invalid GA4 Measurement ID format. Expected G-XXXXXXXXXX.' },
        { status: 400 }
      );
    }
    if (body.googleAdsId && body.googleAdsId.trim() && !isValidGoogleAdsId(body.googleAdsId)) {
      return NextResponse.json(
        { error: 'Invalid Google Ads ID format. Expected AW-XXXXXXXXX.' },
        { status: 400 }
      );
    }
    if (body.serverSideUrl && !isValidServerContainerUrl(body.serverSideUrl)) {
      return NextResponse.json(
        { error: 'Invalid Server-Side GTM URL. Must start with https:// or http://.' },
        { status: 400 }
      );
    }

    const site = await resolveSiteContext(req);
    const siteId = site?.id || 'site_default_01';
    const saved = await saveGtmConfig(siteId, body);

    await recordAuditLog({
      siteId,
      actorId: sec.ok ? sec.session?.user?.id : undefined,
      action: 'gtm.config.update',
      entityType: 'Setting',
      entityId: 'gtm_tracking_config',
      metadata: {
        gtmEnabled: saved.gtmEnabled,
        gtmContainerId: saved.gtmContainerId,
        ga4MeasurementId: saved.ga4MeasurementId,
        googleAdsId: saved.googleAdsId,
      },
      req,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Google Tag Manager configuration saved to database.',
      config: saved,
      snippets: buildGtmSnippets(saved),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to save GTM config' }, { status: 500 });
  }
}
