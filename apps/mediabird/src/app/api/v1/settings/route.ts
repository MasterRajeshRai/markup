import { NextResponse } from 'next/server';
import { getMockSiteState } from '@/lib/settings-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const siteState = getMockSiteState();
    return NextResponse.json({
      success: true,
      site: siteState,
      settings: siteState.settings,
      branding: siteState.branding,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to load site settings' },
      { status: 500 }
    );
  }
}
