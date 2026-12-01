import { NextRequest, NextResponse } from 'next/server';
import {
  getComments,
  addComment,
  type GetCommentsOptions,
} from '@/lib/comments-store';
import { resolveSiteContext } from '@/lib/site-context';
import { CommentStatus } from '@headless/core';
import { guard } from '@/lib/security/guard';
import { RATE_LIMITS } from '@/lib/security/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.api });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const { searchParams } = req.nextUrl;

    const articleSlug = searchParams.get('articleSlug') || undefined;
    const entryId = searchParams.get('entryId') || undefined;
    const contentEntryId = searchParams.get('contentEntryId') || undefined;
    const statusParam = searchParams.get('status') || 'ALL';
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const sort = (searchParams.get('sort') as 'newest' | 'oldest' | 'popular' | null) || undefined;
    const sortBy = (searchParams.get('sortBy') as any) || 'createdAt';
    const sortOrder = (searchParams.get('sortOrder') as any) || 'desc';
    const threaded = searchParams.get('threaded') === 'true';

    const options: GetCommentsOptions = {
      siteId: site?.id,
      articleSlug,
      entryId,
      contentEntryId,
      status: statusParam as CommentStatus | 'ALL',
      search,
      page,
      limit,
      sort,
      sortBy,
      sortOrder,
      threaded,
    };

    const result = await getComments(options);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    console.error('[CommentsGET] Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve comments' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { public: true, rate: RATE_LIMITS.publicWrite });
  if (!sec.ok) return sec.response;
  try {
    const site = await resolveSiteContext(req).catch(() => null);
    const body = await req.json();

    // Anti-spam honeypot hygiene
    if (body._honeypot || body.honeypot || body.website_url_hp) {
      return NextResponse.json({ success: true, message: 'Comment received.' }, { status: 201 });
    }

    const articleSlug = String(
      body.articleSlug || body.contentEntrySlug || body.contentEntryId || ''
    ).trim();
    const articleTitle = String(body.articleTitle || body.contentEntryTitle || articleSlug).trim();
    const entryId = body.entryId || body.contentEntryId || null;
    const authorName = String(body.authorName || body.author?.name || '').trim();
    const authorEmail = String(body.authorEmail || body.author?.email || '').trim();
    const authorUrl = body.authorUrl || body.author?.website || null;
    const authorAvatar = body.authorAvatar || body.author?.avatarUrl || null;
    const content = String(body.content || '').trim();
    const parentId = body.parentId || null;
    const isAdminReply = Boolean(body.isAdminReply || body.author?.role === 'admin');

    if (!articleSlug || !content || !authorName) {
      return NextResponse.json(
        { error: 'articleSlug, authorName, and content are required' },
        { status: 400 }
      );
    }

    if (content.length < 3 || content.length > 2000) {
      return NextResponse.json(
        { error: 'Comment content must be between 3 and 2000 characters' },
        { status: 400 }
      );
    }

    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      sec.ip ||
      '127.0.0.1';

    const newComment = await addComment({
      siteId: site?.id || 'site_default_01',
      entryId,
      articleSlug,
      articleTitle,
      parentId,
      authorName,
      authorEmail: authorEmail || null,
      authorUrl,
      authorAvatar,
      content,
      ipAddress: clientIp,
      isAdminReply,
    });

    return NextResponse.json({ success: true, comment: newComment }, { status: 201 });
  } catch (error: any) {
    console.error('[CommentsPOST] Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit comment' },
      { status: 500 }
    );
  }
}
