import { NextRequest, NextResponse } from 'next/server';
import {
  AdUnitItem,
  AdSenseSettings,
  getAdsConfig,
  updateAdsConfig,
  getAdUnits,
  setAdUnitsList,
  addAdUnit,
  updateAdUnit,
  deleteAdUnit,
  getAdsTxt,
  setAdsTxtContent,
  getAdsAnalytics,
  getAdPlacements,
  setAdPlacementsList,
} from '@/lib/ads-service';
import { guard } from '@/lib/security/guard';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { public: true });
  if (!sec.ok) return sec.response;
  const settings = getAdsConfig();
  const adUnits = getAdUnits();
  const adsTxt = getAdsTxt();
  const analytics = getAdsAnalytics();
  const placements = getAdPlacements();

  return NextResponse.json({
    success: true,
    settings,
    adUnits,
    adsTxt,
    analytics,
    placements,
  });
}

export async function PUT(req: NextRequest) {
  const sec = await guard(req, { permission: 'ads.manage' });
  if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;
  try {
    const body = await req.json();
    const { settings, adUnits, adsTxt, placements } = body;

    if (settings) {
      updateAdsConfig(settings);
    }
    if (Array.isArray(placements)) {
      setAdPlacementsList(placements);
    }
    if (Array.isArray(adUnits)) {
      setAdUnitsList(adUnits);
    }
    if (typeof adsTxt === 'string') {
      setAdsTxtContent(adsTxt);
    }

    return NextResponse.json({
      success: true,
      message: 'AdSense settings & ad units updated successfully.',
      settings: getAdsConfig(),
      adUnits: getAdUnits(),
      placements: getAdPlacements(),
      adsTxt: getAdsTxt(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update ads config' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'ads.manage' });
  if (!sec.ok && process.env.NODE_ENV === 'production') return sec.response;
  try {
    const body = await req.json();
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
    } = body;

    if (!name || !slotId) {
      return NextResponse.json({ error: 'Name and Slot ID are required' }, { status: 400 });
    }

    const currentUnits = getAdUnits();
    const existingIndex = id ? currentUnits.findIndex((u) => u.id === id) : -1;

    let savedUnit: AdUnitItem;

    if (existingIndex !== -1) {
      const existing = currentUnits[existingIndex];
      savedUnit = {
        ...existing,
        name: name.trim(),
        slotId: slotId.trim(),
        placement: placement || existing.placement,
        format: format || existing.format,
        deviceTargeting: deviceTargeting || existing.deviceTargeting,
        isActive: isActive !== undefined ? isActive : existing.isActive,
        priority: priority !== undefined ? priority : existing.priority,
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
      updateAdUnit(id, savedUnit);
    } else {
      savedUnit = {
        id: id || `ad_${Date.now()}`,
        name: name.trim(),
        slotId: slotId.trim(),
        placement: placement || 'in_article',
        format: format || 'responsive',
        deviceTargeting: deviceTargeting || 'all',
        isActive: isActive !== undefined ? isActive : true,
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
      addAdUnit(savedUnit);
    }

    return NextResponse.json({ success: true, adUnit: savedUnit, adUnits: getAdUnits() });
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

    const removed = deleteAdUnit(id);
    if (!removed) {
      return NextResponse.json({ error: 'Ad unit not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Ad unit ${id} deleted successfully.`,
      adUnits: getAdUnits(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete ad unit' }, { status: 500 });
  }
}
