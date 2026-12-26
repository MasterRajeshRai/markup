import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@headless/database';
import {
  AdUnitItem,
  loadAdsConfigBundle,
  saveAdsConfigBundle,
  computeRealAdsTelemetry,
  syncUnitIntoPlacements,
  removeUnitFromPlacements,
} from '@/lib/ads-service';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { public: true });
  if (!sec.ok) return sec.response;

  try {
    const bundle = await loadAdsConfigBundle();
    const telemetry = await computeRealAdsTelemetry(bundle.adUnits, bundle.placements);

    return NextResponse.json(
      {
        success: true,
        settings: bundle.settings,
        adUnits: telemetry.adUnits,
        adsTxt: bundle.adsTxt,
        analytics: telemetry.analytics,
        placements: telemetry.placements,
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
          Pragma: 'no-cache',
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to load ads configuration' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  const sec = await guard(req, { permission: 'ads.manage' });
  if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;

  try {
    const body = await req.json();
    const { settings, adUnits, adsTxt, placements } = body;

    const current = await loadAdsConfigBundle();
    const saved = await saveAdsConfigBundle({
      settings: settings ? { ...current.settings, ...settings } : current.settings,
      adUnits: Array.isArray(adUnits) ? adUnits : current.adUnits,
      placements: Array.isArray(placements) ? placements : current.placements,
      adsTxt: typeof adsTxt === 'string' ? adsTxt : current.adsTxt,
    });

    const telemetry = await computeRealAdsTelemetry(saved.adUnits, saved.placements);

    return NextResponse.json({
      success: true,
      message: 'Monetization settings, placements, and ad units saved to database.',
      settings: saved.settings,
      adUnits: telemetry.adUnits,
      placements: telemetry.placements,
      adsTxt: saved.adsTxt,
      analytics: telemetry.analytics,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update ads config' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Public telemetry tracking beacon
    if (body?.action === 'track') {
      const pubSec = await guard(req, { public: true, rate: RATE_LIMITS.api });
      if (!pubSec.ok) return pubSec.response;

      const placementKey = typeof body.placementKey === 'string' ? body.placementKey.slice(0, 100) : '';
      if (!placementKey) {
        return NextResponse.json({ error: 'placementKey is required' }, { status: 400 });
      }

      const eventType = body.eventType === 'click' ? 'click' : 'impression';
      const unitId = typeof body.unitId === 'string' ? body.unitId.slice(0, 100) : null;
      const pagePath = typeof body.pagePath === 'string' ? body.pagePath.slice(0, 300) : null;
      const deviceType = body.deviceType === 'mobile' ? 'mobile' : 'desktop';

      try {
        await prisma.adImpressionEvent.create({
          data: {
            placementKey,
            unitId,
            eventType,
            pagePath,
            deviceType,
          },
        });
      } catch (dbErr) {
        console.warn('[ads/track] Failed to record telemetry event:', (dbErr as any)?.message || dbErr);
      }

      return NextResponse.json({ success: true });
    }

    // Admin create / update ad unit
    const sec = await guard(req, { permission: 'ads.manage' });
    if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;

    const {
      id,
      name,
      slotId,
      placement,
      format,
      deviceTargeting,
      customFallbackHtml,
      provider,
      adCodeSnippet,
      publisherId,
      autoRefreshEnabled,
      refreshIntervalSeconds,
      lazyLoadEnabled,
      showAdBadge,
      badgeText,
      cpmFloor,
      cardStyle,
      targetUrl,
      notes,
      isActive,
      priority,
      fallbackChain,
      assignToPlacement,
    } = body;

    if (!name || (!slotId && !customFallbackHtml && !adCodeSnippet)) {
      return NextResponse.json({ error: 'Name and Slot ID (or custom HTML) are required' }, { status: 400 });
    }

    const bundle = await loadAdsConfigBundle();
    const currentUnits = [...bundle.adUnits];
    const existingIndex = id ? currentUnits.findIndex((u) => u.id === id) : -1;

    let savedUnit: AdUnitItem;

    if (existingIndex !== -1) {
      const existing = currentUnits[existingIndex];
      savedUnit = {
        ...existing,
        name: String(name).trim(),
        slotId: String(slotId || existing.slotId || '').trim(),
        placement: placement || existing.placement,
        format: format || existing.format,
        deviceTargeting: deviceTargeting || existing.deviceTargeting,
        isActive: isActive !== undefined ? Boolean(isActive) : existing.isActive,
        priority: priority !== undefined ? Number(priority) : existing.priority,
        customFallbackHtml: customFallbackHtml !== undefined ? customFallbackHtml : existing.customFallbackHtml,
        provider: provider || existing.provider || 'adsense',
        adCodeSnippet: adCodeSnippet !== undefined ? adCodeSnippet : existing.adCodeSnippet,
        publisherId: publisherId || existing.publisherId,
        autoRefreshEnabled: autoRefreshEnabled !== undefined ? autoRefreshEnabled : existing.autoRefreshEnabled,
        refreshIntervalSeconds: refreshIntervalSeconds || existing.refreshIntervalSeconds || 30,
        lazyLoadEnabled: lazyLoadEnabled !== undefined ? lazyLoadEnabled : (existing.lazyLoadEnabled ?? true),
        showAdBadge: showAdBadge !== undefined ? showAdBadge : (existing.showAdBadge ?? true),
        badgeText: badgeText || existing.badgeText || 'Advertisement',
        cpmFloor: cpmFloor !== undefined ? Number(cpmFloor) : existing.cpmFloor,
        cardStyle: cardStyle !== undefined ? cardStyle : existing.cardStyle,
        targetUrl: targetUrl !== undefined ? targetUrl : existing.targetUrl,
        notes: notes !== undefined ? notes : existing.notes,
        fallbackChain: Array.isArray(fallbackChain) ? fallbackChain : existing.fallbackChain,
      };
      currentUnits[existingIndex] = savedUnit;
    } else {
      savedUnit = {
        id: id || `ad_${Date.now()}`,
        name: String(name).trim(),
        slotId: String(slotId || `custom_${Date.now()}`).trim(),
        placement: placement || 'in_article',
        format: format || 'responsive',
        deviceTargeting: deviceTargeting || 'all',
        isActive: isActive !== undefined ? Boolean(isActive) : true,
        priority: priority || currentUnits.length + 1,
        impressions30d: 0,
        clicks30d: 0,
        ctr: 0,
        earnings30d: 0,
        customFallbackHtml: customFallbackHtml || undefined,
        provider: provider || 'adsense',
        adCodeSnippet,
        publisherId,
        autoRefreshEnabled: autoRefreshEnabled ?? false,
        refreshIntervalSeconds: refreshIntervalSeconds || 30,
        lazyLoadEnabled: lazyLoadEnabled ?? true,
        showAdBadge: showAdBadge ?? true,
        badgeText: badgeText || 'Advertisement',
        cpmFloor: cpmFloor ? Number(cpmFloor) : undefined,
        cardStyle: cardStyle ?? false,
        targetUrl,
        notes,
        fallbackChain: Array.isArray(fallbackChain) ? fallbackChain : undefined,
      };
      currentUnits.push(savedUnit);
    }

    // Keep placements synced whenever a unit is created or edited
    const shouldAssign =
      assignToPlacement === true ||
      (existingIndex === -1 && assignToPlacement !== false);
    const nextPlacements = syncUnitIntoPlacements(bundle.placements, savedUnit, shouldAssign);

    const updated = await saveAdsConfigBundle({
      adUnits: currentUnits,
      placements: nextPlacements,
    });
    return NextResponse.json({
      success: true,
      adUnit: savedUnit,
      adUnits: updated.adUnits,
      placements: updated.placements,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to save ad unit' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const sec = await guard(req, { permission: 'ads.manage' });
  if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Ad unit id is required' }, { status: 400 });
    }

    const bundle = await loadAdsConfigBundle();
    const nextUnits = bundle.adUnits.filter((u) => u.id !== id);
    if (nextUnits.length === bundle.adUnits.length) {
      return NextResponse.json({ error: 'Ad unit not found' }, { status: 404 });
    }

    const nextPlacements = removeUnitFromPlacements(bundle.placements, id);
    const updated = await saveAdsConfigBundle({ adUnits: nextUnits, placements: nextPlacements });

    return NextResponse.json({
      success: true,
      message: `Ad unit ${id} deleted successfully.`,
      adUnits: updated.adUnits,
      placements: updated.placements,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete ad unit' }, { status: 500 });
  }
}
