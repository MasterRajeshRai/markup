import { prisma } from '@headless/database';
import {
  CommentItem,
  CommentStatus,
  CommentSettings,
  CommentStats,
  runAutomod,
} from '@headless/core';
import { resolveSiteContext } from '@/lib/site-context';
import { sendCommentNotificationEmail } from '@/lib/email-service';

const COMMENTS_SETTINGS_KEY = 'comments_moderation_settings';
const DEFAULT_SITE_ID = 'site_default_01';

const DEFAULT_SETTINGS: CommentSettings = {
  moderationMode: 'AUTO_APPROVE',
  allowGuestComments: true,
  requireEmailVerification: false,
  maxLinksAllowed: 2,
  closeCommentsAfterDays: 0,
  maxThreadDepth: 3,
  enableMarkdown: true,
  enableUpvotes: true,
  enableAvatars: true,
  blocklistKeywords: ['viagra', 'crypto pump', 'free spins', 'buy backlinks', 'whatsapp group'],
  notifyAdminOnNew: true,
  notifyAuthorOnReply: true,
  akismetEnabled: false,
  turnstileEnabled: false,
};

async function resolveActiveSiteId(siteId?: string): Promise<string> {
  if (siteId && siteId.trim()) return siteId.trim();
  try {
    const site = await resolveSiteContext();
    if (site?.id) return site.id;
  } catch {
    // fallback
  }
  return DEFAULT_SITE_ID;
}

export interface ExtendedCommentItem extends CommentItem {
  articleSlug: string;
  articleTitle?: string | null;
  entryId?: string | null;
  upvotes: number;
  downvotes: number;
  isAdminReply: boolean;
}

function mapRowToComment(row: any): ExtendedCommentItem {
  const votesCount = Number(row.upvotes || 0) - Number(row.downvotes || 0);
  const status = (row.status || 'APPROVED') as CommentStatus;
  return {
    id: row.id,
    siteId: row.siteId,
    entryId: row.entryId || null,
    contentEntryId: row.entryId || row.articleSlug,
    contentEntryTitle: row.articleTitle || row.articleSlug,
    contentEntrySlug: row.articleSlug,
    articleSlug: row.articleSlug,
    articleTitle: row.articleTitle || row.articleSlug,
    parentId: row.parentId || null,
    author: {
      name: row.authorName,
      email: row.authorEmail || '',
      avatarUrl: row.authorAvatar || undefined,
      website: row.authorUrl || undefined,
      role: row.isAdminReply ? 'admin' : 'guest',
      isGuest: !row.isAdminReply,
      isVerified: Boolean(row.isAdminReply),
    },
    content: row.content,
    status,
    isPinned: Boolean(row.isPinned),
    isAdminReply: Boolean(row.isAdminReply),
    upvotes: Number(row.upvotes || 0),
    downvotes: Number(row.downvotes || 0),
    votesCount,
    sentiment: status === 'SPAM' ? 'SPAM' : 'NEUTRAL',
    spamScore: status === 'SPAM' ? 90 : 0,
    clientIp: row.ipAddress || undefined,
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
}

export async function loadSettings(siteId?: string): Promise<CommentSettings> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  try {
    const setting = await prisma.setting.findFirst({
      where: { siteId: resolvedSiteId, key: COMMENTS_SETTINGS_KEY },
    });
    if (setting && setting.value && typeof setting.value === 'object') {
      return { ...DEFAULT_SETTINGS, ...(setting.value as Partial<CommentSettings>) };
    }
  } catch (err) {
    console.error('[comments-store] Failed to load settings:', err);
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(
  settings: CommentSettings,
  siteId?: string
): Promise<CommentSettings> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  await prisma.setting.upsert({
    where: { siteId_key: { siteId: resolvedSiteId, key: COMMENTS_SETTINGS_KEY } },
    create: {
      siteId: resolvedSiteId,
      key: COMMENTS_SETTINGS_KEY,
      value: merged as any,
      category: 'GENERAL',
      isPublic: false,
    },
    update: {
      value: merged as any,
    },
  });
  return merged;
}

export async function getCommentById(id: string): Promise<ExtendedCommentItem | null> {
  const row = await prisma.comment.findUnique({ where: { id } });
  return row ? mapRowToComment(row) : null;
}

export interface GetCommentsOptions {
  siteId?: string;
  contentEntryId?: string;
  entryId?: string;
  articleSlug?: string;
  status?: CommentStatus | 'ALL';
  search?: string;
  page?: number;
  limit?: number;
  sort?: 'newest' | 'oldest' | 'popular';
  sortBy?: 'createdAt' | 'votesCount' | 'spamScore';
  sortOrder?: 'asc' | 'desc';
  threaded?: boolean;
}

export function calculateStats(comments: ExtendedCommentItem[]): CommentStats {
  let pending = 0;
  let approved = 0;
  let spam = 0;
  let trash = 0;
  let totalVotes = 0;

  const sentiment = {
    positive: 0,
    neutral: 0,
    negative: 0,
    spam: 0,
  };

  for (const c of comments) {
    if (c.status === 'PENDING') pending++;
    else if (c.status === 'APPROVED') approved++;
    else if (c.status === 'SPAM') spam++;
    else if (c.status === 'TRASH') trash++;

    totalVotes += c.votesCount || 0;

    if (c.sentiment === 'POSITIVE') sentiment.positive++;
    else if (c.sentiment === 'NEGATIVE') sentiment.negative++;
    else if (c.sentiment === 'SPAM') sentiment.spam++;
    else sentiment.neutral++;
  }

  const total = comments.length;
  const spamRate = total > 0 ? Math.round((spam / total) * 100) : 0;

  return {
    total,
    pending,
    approved,
    spam,
    trash,
    totalVotes,
    spamRate,
    sentimentBreakdown: sentiment,
  };
}

export async function getComments(options: GetCommentsOptions = {}) {
  const {
    siteId,
    contentEntryId,
    entryId,
    articleSlug,
    status = 'ALL',
    search,
    page = 1,
    limit = 50,
    sort,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    threaded = false,
  } = options;

  const baseWhere: any = {};
  if (siteId && siteId !== 'site-default') {
    baseWhere.siteId = siteId;
  }
  if (articleSlug) {
    baseWhere.articleSlug = articleSlug;
  }
  const targetEntry = entryId || contentEntryId;
  if (targetEntry) {
    baseWhere.OR = [{ entryId: targetEntry }, { articleSlug: targetEntry }];
  }

  const allScopedRows = await prisma.comment.findMany({
    where: baseWhere,
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    take: 500,
  });

  const allScoped: ExtendedCommentItem[] = allScopedRows.map(mapRowToComment);
  const stats = calculateStats(allScoped);

  let filtered: ExtendedCommentItem[] = allScoped.filter((c: ExtendedCommentItem) => {
    if (status && status !== 'ALL' && c.status !== status) return false;
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      const hit =
        c.content.toLowerCase().includes(q) ||
        c.author.name.toLowerCase().includes(q) ||
        c.author.email.toLowerCase().includes(q) ||
        (c.articleTitle || '').toLowerCase().includes(q) ||
        c.articleSlug.toLowerCase().includes(q) ||
        (c.clientIp || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });

  // Sorting
  let effectiveSortBy = sortBy;
  let effectiveSortOrder = sortOrder;
  if (sort === 'newest') {
    effectiveSortBy = 'createdAt';
    effectiveSortOrder = 'desc';
  } else if (sort === 'oldest') {
    effectiveSortBy = 'createdAt';
    effectiveSortOrder = 'asc';
  } else if (sort === 'popular') {
    effectiveSortBy = 'votesCount';
    effectiveSortOrder = 'desc';
  }

  filtered.sort((a: ExtendedCommentItem, b: ExtendedCommentItem) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    let valA: number =
      effectiveSortBy === 'votesCount'
        ? a.votesCount
        : effectiveSortBy === 'spamScore'
        ? a.spamScore
        : new Date(a.createdAt).getTime();
    let valB: number =
      effectiveSortBy === 'votesCount'
        ? b.votesCount
        : effectiveSortBy === 'spamScore'
        ? b.spamScore
        : new Date(b.createdAt).getTime();

    if (valA < valB) return effectiveSortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return effectiveSortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const totalAllMatching = filtered.length;

  if (threaded) {
    const rootComments: ExtendedCommentItem[] = [];
    const commentMap = new Map<string, ExtendedCommentItem>();

    for (const c of filtered) {
      commentMap.set(c.id, { ...c, replies: [] });
    }

    for (const c of filtered) {
      const item = commentMap.get(c.id)!;
      if (c.parentId && commentMap.has(c.parentId)) {
        const parent = commentMap.get(c.parentId)!;
        parent.replies = parent.replies || [];
        parent.replies.push(item);
      } else {
        rootComments.push(item);
      }
    }

    // Sort replies oldest-first inside each thread
    for (const root of rootComments) {
      if (root.replies && root.replies.length > 1) {
        root.replies.sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }
    }

    const total = rootComments.length;
    const startIndex = (page - 1) * limit;
    const paginated = rootComments.slice(startIndex, startIndex + limit);

    return {
      comments: paginated,
      total,
      totalComments: totalAllMatching,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      stats,
    };
  }

  const total = filtered.length;
  const startIndex = (page - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);

  return {
    comments: paginated,
    total,
    totalComments: totalAllMatching,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    stats,
  };
}

export async function addComment(params: {
  siteId?: string;
  entryId?: string | null;
  contentEntryId?: string;
  articleSlug: string;
  articleTitle?: string | null;
  parentId?: string | null;
  authorName: string;
  authorEmail?: string | null;
  authorUrl?: string | null;
  authorAvatar?: string | null;
  content: string;
  ipAddress?: string | null;
  isAdminReply?: boolean;
  statusOverride?: CommentStatus;
}): Promise<ExtendedCommentItem> {
  const resolvedSiteId = await resolveActiveSiteId(params.siteId);
  const settings = await loadSettings(resolvedSiteId);

  let finalStatus: CommentStatus = 'APPROVED';

  if (params.statusOverride) {
    finalStatus = params.statusOverride;
  } else if (params.isAdminReply) {
    finalStatus = 'APPROVED';
  } else {
    const email = (params.authorEmail || '').toLowerCase().trim();
    const priorApproved = email
      ? await prisma.comment.findFirst({
          where: { siteId: resolvedSiteId, authorEmail: email, status: 'APPROVED' },
          select: { id: true },
        })
      : null;

    const automod = runAutomod(params.content, email || 'guest@reader.local', settings, Boolean(priorApproved));
    finalStatus = automod.status;
  }

  const created = await prisma.comment.create({
    data: {
      siteId: resolvedSiteId,
      entryId: params.entryId || params.contentEntryId || null,
      articleSlug: params.articleSlug.trim(),
      articleTitle: params.articleTitle?.trim() || params.articleSlug.trim(),
      parentId: params.parentId || null,
      authorName: params.authorName.trim(),
      authorEmail: params.authorEmail?.trim() || null,
      authorUrl: params.authorUrl?.trim() || null,
      authorAvatar: params.authorAvatar?.trim() || null,
      content: params.content.trim(),
      status: finalStatus,
      ipAddress: params.ipAddress || null,
      isPinned: false,
      isAdminReply: Boolean(params.isAdminReply),
    },
  });

  // Notify admin via Resend on new non-spam reader comments
  if (settings.notifyAdminOnNew && !params.isAdminReply && finalStatus !== 'SPAM') {
    sendCommentNotificationEmail({
      siteId: resolvedSiteId,
      articleSlug: created.articleSlug,
      articleTitle: created.articleTitle,
      authorName: created.authorName,
      authorEmail: created.authorEmail,
      content: created.content,
      commentId: created.id,
    }).catch((err) => {
      console.warn('[comments-store] Resend comment alert failed:', err);
    });
  }

  return mapRowToComment(created);
}

export async function updateComment(
  id: string,
  updates: Partial<{ status: CommentStatus; isPinned: boolean; content: string }>
): Promise<ExtendedCommentItem | null> {
  try {
    const updated = await prisma.comment.update({
      where: { id },
      data: {
        ...(updates.status !== undefined ? { status: updates.status } : {}),
        ...(updates.isPinned !== undefined ? { isPinned: updates.isPinned } : {}),
        ...(updates.content !== undefined ? { content: updates.content } : {}),
      },
    });
    return mapRowToComment(updated);
  } catch {
    return null;
  }
}

export async function deleteComment(id: string, permanent = false): Promise<boolean> {
  try {
    if (permanent) {
      await prisma.comment.deleteMany({
        where: { OR: [{ id }, { parentId: id }] },
      });
    } else {
      await prisma.comment.update({
        where: { id },
        data: { status: 'TRASH' },
      });
    }
    return true;
  } catch {
    return false;
  }
}

export async function bulkUpdateStatus(ids: string[], status: CommentStatus): Promise<number> {
  const res = await prisma.comment.updateMany({
    where: { id: { in: ids } },
    data: { status },
  });
  return res.count;
}

export async function bulkDeleteComments(ids: string[]): Promise<number> {
  const res = await prisma.comment.deleteMany({
    where: { OR: [{ id: { in: ids } }, { parentId: { in: ids } }] },
  });
  return res.count;
}

export async function voteComment(
  id: string,
  delta: number
): Promise<ExtendedCommentItem | null> {
  try {
    const updated = await prisma.comment.update({
      where: { id },
      data:
        delta >= 0
          ? { upvotes: { increment: Math.max(1, Math.round(delta)) } }
          : { downvotes: { increment: Math.max(1, Math.round(Math.abs(delta))) } },
    });
    return mapRowToComment(updated);
  } catch {
    return null;
  }
}
