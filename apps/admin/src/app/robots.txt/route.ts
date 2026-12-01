import { buildRobotsTxt } from '@headless/core';
import { resolveSiteContext } from '@/lib/site-context';
import { normalizePublicSiteUrl } from '@/lib/site-url';
import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const site = await resolveSiteContext(req);
    const baseUrl = normalizePublicSiteUrl(site?.domain);

    const robots = buildRobotsTxt({
      sitemapUrl: `${baseUrl}/sitemap.xml`,
      disallowPaths: ['/admin', '/admin/', '/api/'],
      customRules: 'Allow: /ads.txt',
    });

    return new NextResponse(robots, {
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  } catch (err) {
    return new NextResponse('User-agent: *\nAllow: /', { headers: { 'Content-Type': 'text/plain' } });
  }
}
