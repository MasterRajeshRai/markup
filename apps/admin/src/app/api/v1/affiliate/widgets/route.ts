import { NextResponse } from 'next/server';
import { amazonAffiliateStore } from '@/lib/affiliate/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const config = amazonAffiliateStore.getConfig();
    const all = amazonAffiliateStore.getProducts();

    const deals = all.filter((p) => p.isDealOfTheDay || (p.discountPercent && p.discountPercent >= 20));
    const dealOfTheDay = deals[0] || all[0];

    const techPicks = all.filter((p) => p.category === 'tech-gadgets');
    const fashionPicks = all.filter((p) => p.category === 'fashion-style');
    const lifestylePicks = all.filter((p) => p.category === 'lifestyle-wellness' || p.category === 'home-audio');

    return NextResponse.json({
      success: true,
      data: {
        config: {
          partnerTag: config.partnerTag,
          marketplace: config.marketplace,
          disclaimer: config.complianceDisclaimer,
        },
        dealOfTheDay,
        categories: {
          all: all.slice(0, 8),
          tech: techPicks.slice(0, 6),
          fashion: fashionPicks.slice(0, 6),
          lifestyle: lifestylePicks.slice(0, 6),
        },
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch widgets' }, { status: 500 });
  }
}
