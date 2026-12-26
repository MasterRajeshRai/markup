import { NextRequest, NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';
import {
  detectRegionFromHeaders,
  getMarketplaceMeta,
  MARKETPLACE_LIST,
  normalizeMarketplaceCode,
  resolvePartnerTagForRegion,
} from '@/lib/affiliate/geo';
import { guard } from '@/lib/security/guard';
import { resolveSiteContext } from '@/lib/site-context';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const g = await guard(req, { public: true });
  if (!g.ok) return g.response;

  try {
    const site = await resolveSiteContext(req);
    const config = await amazonAffiliateStore.loadConfigFromDb(site?.id || 'site_default_01');
    const primaryMarketplace = normalizeMarketplaceCode(config.marketplace, 'IN');

    const { searchParams } = new URL(req.url);
    const requestedRegion = searchParams.get('region');
    const autoGeo = config.autoGeoRedirect !== false;

    const detected = requestedRegion
      ? { region: normalizeMarketplaceCode(requestedRegion, primaryMarketplace), source: 'override' as const }
      : autoGeo
      ? detectRegionFromHeaders(req.headers, primaryMarketplace)
      : { region: primaryMarketplace, source: 'default' as const };

    const meta = getMarketplaceMeta(detected.region, primaryMarketplace);
    const activeTag = resolvePartnerTagForRegion(
      meta.code,
      config.partnerTag,
      config.partnerTagsByRegion
    );

    const all = amazonAffiliateStore.getProducts({
      activeOnly: true,
      region: meta.code,
    });

    const deals = all.filter((p) => p.isDealOfTheDay || (p.discountPercent && p.discountPercent >= 20));
    const dealOfTheDay = deals[0] || all[0] || null;

    const techPicks = all.filter((p) => p.category === 'tech-gadgets');
    const fashionPicks = all.filter((p) => p.category === 'fashion-style');
    const lifestylePicks = all.filter((p) => p.category === 'lifestyle-wellness' || p.category === 'home-audio');

    return NextResponse.json(
      {
        success: true,
        data: {
          config: {
            partnerTag: activeTag,
            primaryPartnerTag: config.partnerTag,
            marketplace: meta.code,
            primaryMarketplace,
            autoGeoRedirect: autoGeo,
            disclaimer: config.complianceDisclaimer,
          },
          region: {
            code: meta.code,
            isoCode: meta.isoCode,
            name: meta.name,
            shortLabel: meta.shortLabel,
            flag: meta.flag,
            domain: meta.domain,
            currency: meta.currency,
            symbol: meta.symbol,
            partnerTag: activeTag,
            source: detected.source,
          },
          availableRegions: MARKETPLACE_LIST.map((m) => ({
            code: m.code,
            shortLabel: m.shortLabel,
            flag: m.flag,
            domain: m.domain,
            currency: m.currency,
          })),
          dealOfTheDay,
          categories: {
            all: all.slice(0, 12),
            tech: techPicks.slice(0, 8),
            fashion: fashionPicks.slice(0, 8),
            lifestyle: lifestylePicks.slice(0, 8),
          },
        },
      },
      {
        headers: {
          'Cache-Control': 'no-store, private, max-age=0',
          Vary: 'CF-IPCountry, Accept-Language',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch widgets' }, { status: 500 });
  }
}
