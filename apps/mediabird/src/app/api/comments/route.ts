import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function getCmsBaseUrl(): string {
  return (process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1').replace(/\/+$/, '');
}

function buildCmsHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-site-slug': process.env.CMS_SITE_SLUG || 'mediabird',
  };
  if (process.env.CMS_API_KEY) {
    headers['X-API-Key'] = process.env.CMS_API_KEY;
  }
  return headers;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const articleSlug = searchParams.get('articleSlug') || '';
    const sort = searchParams.get('sort') || 'popular';

    if (!articleSlug) {
      return NextResponse.json({ success: true, comments: [], total: 0, totalComments: 0 });
    }

    const params = new URLSearchParams({
      articleSlug,
      status: 'APPROVED',
      threaded: 'true',
      sort,
      limit: '100',
    });

    const cmsRes = await fetch(`${getCmsBaseUrl()}/comments?${params.toString()}`, {
      method: 'GET',
      headers: buildCmsHeaders(),
      cache: 'no-store',
    });

    const data = await cmsRes.json().catch(() => ({}));
    if (!cmsRes.ok) {
      return NextResponse.json(
        { success: false, error: data?.error || 'Failed to load comments' },
        { status: cmsRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      comments: data.comments || [],
      total: data.total || 0,
      totalComments: data.totalComments ?? data.total ?? 0,
    });
  } catch (err: any) {
    console.error('[mediabird/api/comments] GET error:', err);
    return NextResponse.json(
      { success: false, comments: [], total: 0, totalComments: 0, error: 'Comments service unavailable' },
      { status: 502 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { articleSlug, articleTitle, entryId, parentId, authorName, authorEmail, content, honeypot } = body;

    if (!articleSlug || !authorName || !content) {
      return NextResponse.json(
        { success: false, error: 'articleSlug, authorName, and content are required.' },
        { status: 400 }
      );
    }

    const cmsRes = await fetch(`${getCmsBaseUrl()}/comments`, {
      method: 'POST',
      headers: buildCmsHeaders(),
      body: JSON.stringify({
        articleSlug,
        articleTitle,
        entryId,
        parentId: parentId || null,
        authorName,
        authorEmail,
        content,
        honeypot: honeypot || '',
      }),
    });

    const data = await cmsRes.json().catch(() => ({}));
    if (!cmsRes.ok) {
      return NextResponse.json(
        { success: false, error: data?.error || 'Failed to publish comment.' },
        { status: cmsRes.status }
      );
    }

    return NextResponse.json({ success: true, comment: data.comment }, { status: 201 });
  } catch (err: any) {
    console.error('[mediabird/api/comments] POST error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to submit comment.' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { commentId, action, delta } = body;

    if (!commentId) {
      return NextResponse.json({ success: false, error: 'commentId is required.' }, { status: 400 });
    }

    const cmsRes = await fetch(
      `${getCmsBaseUrl()}/comments/${encodeURIComponent(commentId)}/vote`,
      {
        method: 'POST',
        headers: buildCmsHeaders(),
        body: JSON.stringify({
          action: action || 'upvote',
          delta: typeof delta === 'number' ? delta : action === 'downvote' ? -1 : 1,
        }),
      }
    );

    const data = await cmsRes.json().catch(() => ({}));
    if (!cmsRes.ok) {
      return NextResponse.json(
        { success: false, error: data?.error || 'Failed to vote on comment.' },
        { status: cmsRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      votesCount: data.votesCount,
      upvotes: data.upvotes,
      downvotes: data.downvotes,
    });
  } catch (err: any) {
    console.error('[mediabird/api/comments] PATCH error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update vote.' },
      { status: 500 }
    );
  }
}
