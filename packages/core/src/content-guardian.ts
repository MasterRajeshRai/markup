/**
 * Content Guardian & Immunity Engine
 * Protects critical institutional pages and cornerstone articles from accidental deletion,
 * state poisoning, or truncation.
 */

export const IMMUNE_CONTENT_SLUGS: ReadonlySet<string> = new Set([
  // Core Legal & Institutional Pages
  'privacy-policy',
  'page_privacy_policy',
  'terms-of-use',
  'page_terms_of_use',
  'disclaimer',
  'page_disclaimer',
  'comment-policy',
  'page_comment_policy',
  'about',
  'page_about',
  'contact',
  'page_contact',
  'guest-post',
  'page_guest_post',

  // Cornerstone & Featured Editorial Articles
  '8th-pay-commission-2026',
  'art_mb_5072',
  'delhi-chhatra-sansad-2026',
  'spain-wins-fifa-world-cup-2026',
  'no-legal-action-against-cjp-protesters',
  'dharmendra-pradhan-resigns',
  'fact-check-badshah-isha-rikhi',
  'new-wage-rule-explained',
  'lakshadweep-paradise-found-paradise-preserved',
]);

/**
 * Checks whether an ID or slug is immune from deletion or trashing.
 */
export function isImmuneSlug(slugOrId?: string | null): boolean {
  if (!slugOrId) return false;
  const clean = slugOrId.toLowerCase().trim().replace(/^\/+|\/+$/g, '');
  return IMMUNE_CONTENT_SLUGS.has(clean);
}

/**
 * Filters out immune slugs and IDs from deletion lists, guaranteeing core content cannot be hidden.
 */
export function filterImmuneFromDeleted(ids: string[] = []): string[] {
  if (!Array.isArray(ids)) return [];
  return ids.filter((id) => !isImmuneSlug(id));
}

/**
 * Validates that an article or page has non-empty content blocks and text.
 */
export function validateContentPayload(entry: {
  slug?: string;
  title?: string;
  blocks?: Array<{ type: string; data?: any }>;
  data?: any;
  content?: string;
}): boolean {
  if (!entry) return false;

  // Check explicit content string
  if (entry.content && typeof entry.content === 'string' && entry.content.trim().length > 0) {
    return true;
  }

  // Check data.content or data.body
  if (entry.data?.content && typeof entry.data.content === 'string' && entry.data.content.trim().length > 0) {
    return true;
  }
  if (entry.data?.body && typeof entry.data.body === 'string' && entry.data.body.trim().length > 0) {
    return true;
  }

  // Check blocks
  if (Array.isArray(entry.blocks) && entry.blocks.length > 0) {
    for (const b of entry.blocks) {
      if (b.type === 'html' && b.data?.html && b.data.html.trim().length > 0) return true;
      if (b.type === 'richtext' && b.data?.html && b.data.html.trim().length > 0) return true;
      if (b.type === 'paragraph' && b.data?.text && b.data.text.trim().length > 0) return true;
    }
  }

  return false;
}
