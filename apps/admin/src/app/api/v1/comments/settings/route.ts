import { NextRequest, NextResponse } from 'next/server';
import { loadSettings, saveSettings } from '@/lib/comments-store';
import { resolveSiteContext } from '@/lib/site-context';
import { guard } from '@/lib/security/guard';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const sec = await guard(request, {});
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(request);
    const settings = await loadSettings(site?.id);
    return NextResponse.json({ settings });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to load comment settings' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const sec = await guard(req, { permission: 'comments.manage' });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(req);
    const body = await req.json();
    const current = await loadSettings(site?.id);
    const updated = await saveSettings({ ...current, ...body }, site?.id);

    return NextResponse.json({ success: true, settings: updated });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to update comment settings' },
      { status: 500 }
    );
  }
}
