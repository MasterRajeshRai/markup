import {
  CmsArticle,
  CmsArticleListResponse,
  CmsCategory,
  CmsPage,
} from '@/types';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { INSTITUTIONAL_PAGES } from '@/data/pages';
import articlesSnapshot from '@/data/articles-snapshot.json';
import goldenSnapshot from '@/data/golden/articles-snapshot.golden.json';
import { getDeletedOrTrashedIds } from '@/lib/mock-content-store';
import { sanitizeEditorialHtml, normalizeImageUrl } from '@/lib/utils';
import {
  DEFAULT_AUTHOR_AVATAR,
  DEFAULT_AUTHOR_BIO,
  DEFAULT_AUTHOR_NAME,
  DEFAULT_AUTHOR_SLUG,
  getDisplayAuthorName,
  matchesAuthorSlug,
  slugifyAuthor,
} from '@/lib/authors';
import { isImmuneSlug } from '@headless/core';

const CMS_BASE_URL = process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1';
const CMS_API_KEY = process.env.CMS_API_KEY || 'cms_live_caadf19cfe32247af2e4bf793e445c135990f319b9398a99';
const CMS_SITE_SLUG = process.env.CMS_SITE_SLUG || 'mediabird';

// Cast snapshot articles safely
const snapshotArticles: CmsArticle[] = (articlesSnapshot.articles || []) as CmsArticle[];

/**
 * Fetch from Markup Headless CMS with graceful offline fallback and status tracking
 */
async function fetchFromCmsWithStatus<T>(endpoint: string, options: RequestInit = {}): Promise<{ status: number; data: T | null }> {
  const url = `${CMS_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});
  headers.set('X-API-Key', CMS_API_KEY);
  headers.set('Authorization', `Bearer ${CMS_API_KEY}`);
  headers.set('x-site-slug', CMS_SITE_SLUG);
  headers.set('Content-Type', 'application/json');

  const controller = new AbortController();
  const timeoutMs = parseInt(process.env.CMS_TIMEOUT || '10000', 10);
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return { status: res.status, data: null };
    }
    const text = await res.text();
    if (!text || !text.trim()) {
      return { status: res.status, data: null };
    }
    try {
      return { status: res.status, data: JSON.parse(text) as T };
    } catch {
      return { status: res.status, data: null };
    }
  } catch {
    clearTimeout(timeoutId);
    return { status: 0, data: null };
  }
}

async function fetchFromCms<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  const res = await fetchFromCmsWithStatus<T>(endpoint, options);
  return res.data;
}

export interface GetArticlesOptions {
  type?: string;
  category?: string;
  tag?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Retrieve published articles with filtering, pagination, and sorting.
 * Seamlessly checks Markup CMS API, falling back to verified snapshot data.
 */
export async function getArticles(options: GetArticlesOptions = {}): Promise<CmsArticleListResponse> {
  const {
    type = 'articles',
    category,
    tag,
    search,
    page = 1,
    limit = 12,
    sortBy = 'publishedAt',
    sortOrder = 'desc',
  } = options;

  // Try CMS Delivery API first
  const queryParams = new URLSearchParams({
    type,
    page: String(page),
    limit: String(limit),
    sortBy,
    sortOrder,
  });

  if (category) queryParams.set('category', category);
  if (tag) queryParams.set('tag', tag);
  if (search) queryParams.set('q', search);

  const { status, data: cmsResponse } = await fetchFromCmsWithStatus<{ data: CmsArticle[]; meta: any }>(`/content?${queryParams.toString()}`);

  if (cmsResponse && Array.isArray(cmsResponse.data) && cmsResponse.data.length > 0) {
    return {
      data: cmsResponse.data.map(sanitizeArticle),
      meta: cmsResponse.meta || {
        total: cmsResponse.data.length,
        page,
        limit,
        totalPages: Math.ceil(cmsResponse.data.length / limit) || 1,
        hasNextPage: page * limit < cmsResponse.data.length,
        hasPrevPage: page > 1,
      },
    };
  }

  // Resilient snapshot query engine (offline fallback only)
  const { deleted, trashed } = getDeletedOrTrashedIds();
  let filtered = snapshotArticles.filter(
    (art) =>
      !deleted.has(art.slug.toLowerCase()) &&
      !deleted.has(art.id.toLowerCase()) &&
      !trashed.has(art.slug.toLowerCase()) &&
      !trashed.has(art.id.toLowerCase())
  );

  if (category) {
    const catLower = category.toLowerCase();
    filtered = filtered.filter((art) => {
      const matchData =
        art.data?.category_slug?.toLowerCase() === catLower ||
        art.data?.category?.toLowerCase() === catLower;
      const matchTax = art.taxonomies?.some(
        (t) => t.slug.toLowerCase() === catLower || t.name.toLowerCase() === catLower
      );
      if (catLower === 'technology') {
        const titleLower = art.title.toLowerCase();
        const summaryLower = (art.data?.summary || '').toLowerCase();
        const isTechKeyword =
          titleLower.includes('pixel') ||
          titleLower.includes('google') ||
          titleLower.includes('apple') ||
          titleLower.includes('anthropic') ||
          titleLower.includes('dario amodei') ||
          titleLower.includes('parallels') ||
          titleLower.includes('windows on mac') ||
          titleLower.includes('software') ||
          titleLower.includes('ai race') ||
          titleLower.includes('artificial intelligence') ||
          titleLower.includes('smartphone') ||
          titleLower.includes('tech') ||
          summaryLower.includes('technology') ||
          summaryLower.includes('artificial intelligence');
        return matchData || matchTax || isTechKeyword;
      }
      return matchData || matchTax;
    });
  }

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (art) =>
        art.title.toLowerCase().includes(s) ||
        art.data?.summary?.toLowerCase().includes(s) ||
        art.slug.toLowerCase().includes(s)
    );
  }

  // Sort
  filtered.sort((a, b) => {
    const dateA = new Date(a.publishedAt || a.createdAt).getTime();
    const dateB = new Date(b.publishedAt || b.createdAt).getTime();
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const startIndex = (page - 1) * limit;
  const paginated = filtered.slice(startIndex, startIndex + limit);

  return {
    data: paginated.map(sanitizeArticle),
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

function sanitizeArticle(article: CmsArticle): CmsArticle {
  if (!article) return article;

  const data = article.data ? { ...article.data } : {};
  if (data.featured_image) {
    data.featured_image = normalizeImageUrl(data.featured_image);
  }
  if (data.og_image) {
    data.og_image = normalizeImageUrl(data.og_image);
  }
  if (data.content && typeof data.content === 'string') {
    data.content = sanitizeEditorialHtml(data.content);
  }
  if (data.body && typeof data.body === 'string') {
    data.body = sanitizeEditorialHtml(data.body);
  }
  if (data.html && typeof data.html === 'string') {
    data.html = sanitizeEditorialHtml(data.html);
  }

  let blocks = article.blocks;
  // If blocks array is empty or undefined, recover content from data or fields
  if (!blocks || blocks.length === 0) {
    const raw =
      data.content ||
      data.body ||
      data.html ||
      (article as any).contentHtml ||
      (article as any).content;
    if (raw && typeof raw === 'string' && raw.trim().length > 0) {
      blocks = [
        {
          id: `blk_recovered_${article.slug || 'content'}`,
          type: 'html',
          data: { html: sanitizeEditorialHtml(raw) },
        },
      ];
    }
  }

  const sanitizedBlocks = blocks
    ? blocks.map((b) => {
        if (b.type === 'html' || b.type === 'richtext') {
          const rawHtml = b.data?.html || b.data?.text || '';
          return {
            ...b,
            data: {
              ...b.data,
              html: sanitizeEditorialHtml(rawHtml),
            },
          };
        }
        if (b.type === 'image') {
          return {
            ...b,
            data: {
              ...b.data,
              url: normalizeImageUrl(b.data?.url || b.data?.src),
              src: normalizeImageUrl(b.data?.src || b.data?.url),
            },
          };
        }
        return b;
      })
    : [];

  return {
    ...article,
    data,
    blocks: sanitizedBlocks,
  };
}

/**
 * Retrieve a single article by its permanent URL slug.
 */
export async function getArticleBySlug(slug: string, previewToken?: string): Promise<CmsArticle | null> {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '');

  if (previewToken) {
    const previewRes = await fetchFromCms<{ data: CmsArticle }>(
      `/content/${encodeURIComponent(cleanSlug)}?previewToken=${encodeURIComponent(previewToken)}`,
      { cache: 'no-store' }
    );
    if (previewRes?.data) return sanitizeArticle(previewRes.data);
  }

  // Try CMS Delivery API
  const { status, data: cmsRes } = await fetchFromCmsWithStatus<{ data: CmsArticle }>(
    `/content/${encodeURIComponent(cleanSlug)}`
  );
  if (cmsRes?.data) {
    if (cmsRes.data.status !== 'PUBLISHED' && !previewToken) {
      return null;
    }
    return sanitizeArticle(cmsRes.data);
  }

  // Fallback to verified snapshot store (checking deleted/trashed with immunity protection)
  const { deleted, trashed } = getDeletedOrTrashedIds();
  const lower = cleanSlug.toLowerCase();
  const isImmune = isImmuneSlug(cleanSlug);

  if (!isImmune && (deleted.has(lower) || trashed.has(lower))) {
    return null;
  }

  let found = snapshotArticles.find(
    (art) =>
      (art.slug.toLowerCase() === lower || art.id.toLowerCase() === lower) &&
      (isImmune ||
        (!deleted.has(art.slug.toLowerCase()) &&
          !deleted.has(art.id.toLowerCase()) &&
          !trashed.has(art.slug.toLowerCase()) &&
          !trashed.has(art.id.toLowerCase())))
  );

  // If not found in primary snapshot, check golden backup
  if (!found && goldenSnapshot?.articles) {
    found = (goldenSnapshot.articles as any[]).find(
      (art) => art.slug.toLowerCase() === lower || art.id.toLowerCase() === lower
    ) as CmsArticle;
  }

  return found ? sanitizeArticle(found) : null;
}

/**
 * Retrieve all categories
 */
export async function getCategories(): Promise<CmsCategory[]> {
  try {
    const cmsTax = await fetchFromCms<{ data: any[] }>('/taxonomies');
    if (cmsTax?.data && Array.isArray(cmsTax.data)) {
      const catGroup = cmsTax.data.find((t) => t.slug === 'categories');
      if (catGroup?.terms && catGroup.terms.length > 0) {
        const cmsCategories = catGroup.terms.map((term: any) => ({
          id: term.id,
          name: term.name,
          slug: term.slug,
          count: term._count?.entries || 0,
        }));
        // Merge with EDITORIAL_CATEGORIES to ensure all core categories exist
        const merged = [...cmsCategories];
        for (const editCat of EDITORIAL_CATEGORIES) {
          if (!merged.some((m) => m.slug.toLowerCase() === editCat.slug.toLowerCase())) {
            merged.push(editCat);
          }
        }
        return merged;
      }
    }
  } catch (err) {
    console.warn('[getCategories] Fallback to EDITORIAL_CATEGORIES:', err);
  }

  return EDITORIAL_CATEGORIES;
}

/**
 * Get category by slug
 */
export function getCategoryMeta(slug: string): CmsCategory | undefined {
  return EDITORIAL_CATEGORIES.find((c) => c.slug.toLowerCase() === slug.toLowerCase());
}

/**
 * Get related articles for a given article
 */
export async function getRelatedArticles(currentArticle: CmsArticle, limit = 4): Promise<CmsArticle[]> {
  const categorySlug = currentArticle.data?.category_slug || currentArticle.taxonomies?.[0]?.slug;

  const { data: categoryArticles } = await getArticles({
    category: categorySlug,
    limit: limit + 2,
  });

  return categoryArticles
    .filter((art) => art.slug !== currentArticle.slug)
    .slice(0, limit)
    .map((art) => ({
      ...art,
      blocks: [], // Exclude heavy block content from related sidebar list to minimize RSC payload
    }));
}

/**
 * Get lead hero story for homepage
 */
export async function getLeadHeroStory(): Promise<{
  lead: CmsArticle | null;
  secondary: CmsArticle[];
}> {
  const { data } = await getArticles({ limit: 5 });
  const lead = data[0] || null;
  const secondary = data.slice(1, 5);
  return { lead, secondary };
}

/**
 * Get institutional/legal page by slug
 */
export async function getPageBySlug(slug: string, previewToken?: string): Promise<CmsPage | null> {
  const cleanSlug = slug.replace(/^\/+|\/+$/g, '').toLowerCase();

  // If previewToken is provided, check CMS first so admins can preview unpublished draft pages
  if (previewToken) {
    const previewRes = await fetchFromCms<{ data: any }>(
      `/content/${encodeURIComponent(cleanSlug)}?previewToken=${encodeURIComponent(previewToken)}`,
      { cache: 'no-store' }
    );
    const entry = previewRes?.data;
    if (entry && (entry.contentType === 'pages' || entry.contentType === 'page')) {
      const blocksHtml = Array.isArray(entry.blocks)
        ? entry.blocks
            .map((b: any) => b?.data?.html || b?.data?.text || '')
            .filter(Boolean)
            .join('\n')
        : '';
      return {
        id: entry.id || `page_${cleanSlug}`,
        slug: entry.slug || cleanSlug,
        title: entry.title || cleanSlug,
        content: entry.data?.content || blocksHtml || entry.data?.excerpt || '',
        seo: {
          metaTitle: entry.seo?.metaTitle || `${entry.title} — Media Bird Magazine`,
          description: entry.seo?.description || entry.data?.excerpt || '',
          canonical: entry.seo?.canonical || `https://www.mediabirdmag.com/${cleanSlug}/`,
        },
      };
    }
  }

  if (INSTITUTIONAL_PAGES[cleanSlug]) {
    return INSTITUTIONAL_PAGES[cleanSlug];
  }

  // Graceful fallback to any additional pages imported from WordPress XML snapshot
  const snapshotPages = (articlesSnapshot as any).pages || [];
  let found = snapshotPages.find(
    (p: any) => p.slug && p.slug.toLowerCase() === cleanSlug
  );

  // Deep fallback to golden snapshot pages
  if (!found && goldenSnapshot?.pages) {
    found = (goldenSnapshot.pages as any[]).find(
      (p: any) => p.slug && p.slug.toLowerCase() === cleanSlug
    );
  }
  if (found) {
    return {
      id: found.id || `page_${found.slug}`,
      slug: found.slug,
      title: found.title,
      content: found.content || '',
      seo: {
        metaTitle: `${found.title} — Media Bird Magazine`,
        description: `${found.title} for Media Bird Magazine.`,
        canonical: `https://www.mediabirdmag.com/${found.slug}/`,
      },
    };
  }

  return null;
}

/**
 * Get Editor's Picks / Most-read stories (derived from curated engagement/published features)
 */
export async function getEditorsPicks(limit = 4): Promise<CmsArticle[]> {
  const { data } = await getArticles({ limit: 12 });
  if (Array.isArray(data) && data.length > 0) {
    const candidates = data.filter(
      (art) => Boolean(art.data?.featured_image) && (art.data?.word_count || 0) > 400
    );
    if (candidates.length >= limit) return candidates.slice(0, limit);
    return data.slice(0, limit);
  }

  const { deleted, trashed } = getDeletedOrTrashedIds();
  const candidates = snapshotArticles.filter(
    (art) =>
      !deleted.has(art.slug.toLowerCase()) &&
      !deleted.has(art.id.toLowerCase()) &&
      !trashed.has(art.slug.toLowerCase()) &&
      !trashed.has(art.id.toLowerCase()) &&
      Boolean(art.data?.featured_image) &&
      (art.data?.word_count || 0) > 400
  );

  return candidates.slice(0, limit);
}

export interface AuthorArchiveProfile {
  id: string;
  slug: string;
  name: string;
  role: string;
  avatarUrl: string | null;
  bio: string;
  totalArticles: number;
  totalReadMinutes: number;
}

export async function getAuthorArchiveData(
  rawSlug: string,
  page = 1,
  limit = 12
): Promise<{
  author: AuthorArchiveProfile | null;
  articles: CmsArticle[];
  meta: CmsArticleListResponse['meta'];
}> {
  const targetSlug = slugifyAuthor(decodeURIComponent(rawSlug || ''));
  const currentPage = Math.max(1, page);

  // 1. Fetch public author directory from CMS Users API
  let directoryAuthors: Array<{
    id: string;
    slug?: string;
    name: string;
    avatarUrl?: string | null;
    roles?: Array<{ name: string; slug: string }>;
  }> = [];

  try {
    const usersRes = await fetchFromCms<{ data: typeof directoryAuthors }>('/users?authors=true');
    if (usersRes?.data && Array.isArray(usersRes.data)) {
      directoryAuthors = usersRes.data;
    }
  } catch {
    // Non-fatal
  }

  const matchedUser = directoryAuthors.find(
    (u) => slugifyAuthor(u.slug || u.name) === targetSlug || u.id.toLowerCase() === rawSlug.toLowerCase()
  );

  // 2. Gather matching articles from CMS API (large batch to paginate accurately across byline & author.name)
  const cmsBatch = await fetchFromCms<{ data: CmsArticle[]; meta: any }>(
    `/content?type=articles&limit=250&sortBy=publishedAt&sortOrder=desc`
  );

  let allPool: CmsArticle[] = [];
  if (cmsBatch?.data && Array.isArray(cmsBatch.data) && cmsBatch.data.length > 0) {
    allPool = cmsBatch.data.map(sanitizeArticle);
  } else {
    const { deleted, trashed } = getDeletedOrTrashedIds();
    allPool = snapshotArticles
      .filter(
        (art) =>
          !deleted.has(art.slug.toLowerCase()) &&
          !deleted.has(art.id.toLowerCase()) &&
          !trashed.has(art.slug.toLowerCase()) &&
          !trashed.has(art.id.toLowerCase())
      )
      .map(sanitizeArticle);
  }

  const matchedArticles = allPool
    .filter((art) => matchesAuthorSlug(art, targetSlug))
    .sort((a, b) => {
      const dateA = new Date(a.publishedAt || a.createdAt).getTime();
      const dateB = new Date(b.publishedAt || b.createdAt).getTime();
      return dateB - dateA;
    });

  // If neither a CMS user nor any article matches this slug, return null (404)
  if (!matchedUser && matchedArticles.length === 0 && targetSlug !== DEFAULT_AUTHOR_SLUG) {
    return {
      author: null,
      articles: [],
      meta: { total: 0, page: currentPage, limit, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    };
  }

  const sampleArticle = matchedArticles[0];
  const resolvedName =
    targetSlug === DEFAULT_AUTHOR_SLUG
      ? DEFAULT_AUTHOR_NAME
      : matchedUser?.name ||
        (sampleArticle ? getDisplayAuthorName(sampleArticle) : rawSlug.replace(/-/g, ' '));

  const roleName =
    targetSlug === DEFAULT_AUTHOR_SLUG
      ? 'Editorial Desk'
      : matchedUser?.roles?.[0]?.name ||
        sampleArticle?.data?.author_role ||
        'Contributing Author';

  const avatarUrl =
    targetSlug === DEFAULT_AUTHOR_SLUG
      ? matchedUser?.avatarUrl || DEFAULT_AUTHOR_AVATAR
      : matchedUser?.avatarUrl || sampleArticle?.author?.avatarUrl || null;

  const bio =
    targetSlug === DEFAULT_AUTHOR_SLUG
      ? DEFAULT_AUTHOR_BIO
      : sampleArticle?.author?.bio ||
        `${resolvedName} writes for Media Bird Magazine, exploring culture, ideas, and contemporary affairs with depth and slow deliberation.`;

  const totalReadMinutes = matchedArticles.reduce(
    (sum, a) => sum + (Number(a.data?.read_time) || 4),
    0
  );

  const total = matchedArticles.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (currentPage - 1) * limit;
  const paginated = matchedArticles.slice(start, start + limit);

  return {
    author: {
      id: matchedUser?.id || sampleArticle?.author?.id || targetSlug,
      slug: targetSlug,
      name: resolvedName,
      role: roleName,
      avatarUrl,
      bio,
      totalArticles: total,
      totalReadMinutes,
    },
    articles: paginated,
    meta: {
      total,
      page: currentPage,
      limit,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    },
  };
}
