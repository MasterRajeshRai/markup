import { CmsArticle } from '@/types';

export const DEFAULT_AUTHOR_NAME = 'Team Mediabird Magazine';
export const DEFAULT_AUTHOR_SLUG = 'team-mediabird-magazine';
export const DEFAULT_AUTHOR_AVATAR =
  'https://media.mediabirdmag.com/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png';
export const DEFAULT_AUTHOR_BIO =
  'The editorial desk of Media Bird Magazine — reporting on culture, leisure, technology, investigative journalism, and reflective long-form inquiry.';

const TEAM_AUTHOR_ALIASES = new Set([
  'team-mediabird-magazine',
  'team-mediabird',
  'team-media-bird-magazine',
  'media-bird-magazine',
  'media-bird',
  'mediabird',
  'mediabird-magazine',
  'editorial-team',
  'editorial-desk',
  'staff-author',
  'author_team_mediabird',
]);

export function slugifyAuthor(name?: string | null): string {
  const cleaned = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!cleaned || TEAM_AUTHOR_ALIASES.has(cleaned)) {
    return DEFAULT_AUTHOR_SLUG;
  }
  return cleaned;
}

export function getDisplayAuthorName(article: Pick<CmsArticle, 'author' | 'data'>): string {
  const raw = article.data?.byline || article.author?.name || DEFAULT_AUTHOR_NAME;
  const trimmed = String(raw).trim();
  return trimmed || DEFAULT_AUTHOR_NAME;
}

export function getAuthorSlugFromArticle(article: Pick<CmsArticle, 'author' | 'data'>): string {
  return slugifyAuthor(getDisplayAuthorName(article));
}

export function getAuthorHref(nameOrSlug?: string | null): string {
  return `/author/${slugifyAuthor(nameOrSlug)}`;
}

export function getAuthorInitials(name?: string | null): string {
  const clean = String(name || DEFAULT_AUTHOR_NAME).trim();
  if (!clean) return 'MB';
  return clean
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function matchesAuthorSlug(article: CmsArticle, targetSlug: string): boolean {
  const normalizedTarget = slugifyAuthor(targetSlug);
  const articleAuthorSlug = getAuthorSlugFromArticle(article);
  const bylineSlug = article.data?.byline ? slugifyAuthor(article.data.byline) : '';
  const userObjSlug = article.author?.name ? slugifyAuthor(article.author.name) : '';
  const authorIdLower = (article.author?.id || '').toLowerCase();

  return (
    articleAuthorSlug === normalizedTarget ||
    bylineSlug === normalizedTarget ||
    userObjSlug === normalizedTarget ||
    authorIdLower === targetSlug.toLowerCase()
  );
}
