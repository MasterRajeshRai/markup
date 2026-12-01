import { NextRequest, NextResponse } from 'next/server';
import {
  getMaskedBeehiivConfig,
  updateBeehiivConfig,
  testBeehiivConnection,
  importSubscribersFromBeehiiv,
  pushLocalSubscribersToBeehiiv,
  syncSubscriberToBeehiiv,
} from '@/lib/newsletter-service';
import { prisma } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';

export async function GET(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const config = await getMaskedBeehiivConfig(siteId);
    return NextResponse.json({ success: true, config });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();

    await updateBeehiivConfig(siteId, body);
    const config = await getMaskedBeehiivConfig(siteId);
    return NextResponse.json({ success: true, config });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export const PATCH = PUT;

export async function POST(request: NextRequest) {
  const sec = await guard(request, { permission: 'newsletter.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const siteId = site?.id || 'site_default_01';
    const body = await request.json();
    const action = body.action as string;

    if (action === 'test') {
      const result = await testBeehiivConnection(body.beehiivApiKey, body.beehiivPublicationId, siteId);
      return NextResponse.json(result);
    }

    if (action === 'pull') {
      const result = await importSubscribersFromBeehiiv(siteId);
      return NextResponse.json(result);
    }

    if (action === 'push') {
      const result = await pushLocalSubscribersToBeehiiv(siteId);
      return NextResponse.json(result);
    }

    if (action === 'sync-one' && body.subscriberId) {
      const row = await prisma.newsletterSubscriber.findUnique({ where: { id: body.subscriberId } });
      if (!row) {
        return NextResponse.json({ success: false, error: 'Subscriber not found.' }, { status: 404 });
      }
      const result = await syncSubscriberToBeehiiv(
        { id: row.id, email: row.email, name: row.name, source: row.source, siteId: row.siteId },
        siteId
      );
      return NextResponse.json(result);
    }

    return NextResponse.json({ success: false, error: 'Unknown Beehiiv action.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
