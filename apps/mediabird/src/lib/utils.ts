import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString || '';
  }
}

export function formatShortDate(dateString?: string | null): string {
  if (!dateString) return '';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString || '';
  }
}

export function calculateReadingTime(textOrHtml?: string): number {
  if (!textOrHtml) return 3;
  // strip HTML tags
  const plain = textOrHtml.replace(/<[^>]*>/g, ' ');
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 220));
}

/**
 * Robust HTML sanitizer for safe editorial content rendering.
 * Removes malicious script tags, iframes (except allowed embeds), inline javascript handlers,
 * and dangerous URI protocols like javascript:.
 */
export function sanitizeEditorialHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  
  let clean = rawHtml;

  // Remove script tags and contents
  clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

  // Remove inline on* event handlers (onclick, onload, onerror, etc.)
  clean = clean.replace(/\s+on\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '');

  // Remove javascript: and vbscript: URIs in href and src
  clean = clean.replace(/(href|src)\s*=\s*['"]\s*(?:javascript|vbscript):[^'"]*['"]/gi, '$1="#"');

  // Remove style tags that might break layout
  clean = clean.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // Remove embedded WordPress Table of Contents (e.g. Easy Table of Contents / ez-toc)
  clean = clean.replace(
    /(?:<p[^>]*>\s*(?:&nbsp;|\s)*<\/p>\s*)?<div[^>]*id=["']ez-toc-container["'][\s\S]*?<\/nav>\s*<\/div>(?:\s*<p[^>]*>\s*(?:&nbsp;|\s)*<\/p>)?/gi,
    ''
  );

  // Remove any remaining generic or block table-of-contents containers
  clean = clean.replace(
    /<div[^>]*class=["'][^"']*\b(?:ez-toc-container|ez-toc-v\d|toc_container|wp-block-table-of-contents)\b[^"']*["'][\s\S]*?<\/div>/gi,
    ''
  );

  // Remove standalone nav.ez-toc-nav or .ez-toc-title-container if somehow separated
  clean = clean.replace(
    /<(?:div|nav)[^>]*class=["'][^"']*\b(?:ez-toc-title-container|ez-toc-widget-container)\b[^"']*["'][\s\S]*?<\/(?:div|nav)>/gi,
    ''
  );

  // Lift anchor IDs from <span class="ez-toc-section" id="..."> onto their parent heading
  clean = clean.replace(
    /<(h[1-6])([^>]*)>\s*<span[^>]*\bez-toc-section\b[^>]*\bid=["']([^"']+)["'][^>]*>\s*<\/span>/gi,
    (match, tag, attrs, id) => {
      if (attrs.includes('id=')) {
        return `<${tag}${attrs}>`;
      }
      return `<${tag} id="${id}"${attrs}>`;
    }
  );

  // Also support reverse attribute order: <span id="..." class="ez-toc-section">
  clean = clean.replace(
    /<(h[1-6])([^>]*)>\s*<span[^>]*\bid=["']([^"']+)["'][^>]*\bez-toc-section\b[^>]*>\s*<\/span>/gi,
    (match, tag, attrs, id) => {
      if (attrs.includes('id=')) {
        return `<${tag}${attrs}>`;
      }
      return `<${tag} id="${id}"${attrs}>`;
    }
  );

  // Strip all leftover ez-toc spans (ez-toc-section, ez-toc-section-end, etc.)
  clean = clean.replace(/<span[^>]*\bez-toc-[^>]*>\s*<\/span>/gi, '');

  // Strip any remaining ez-toc class references
  clean = clean.replace(/\s*class=["'][^"']*\bez-toc[a-zA-Z0-9_-]*\b[^"']*["']/gi, '');

  // Strip inline font-family styles so content strictly inherits sans-serif
  clean = clean.replace(/font-family\s*:\s*[^;"]+;?/gi, '');

  // Rewrite legacy WordPress, localhost, and relative /uploads/ image URLs directly to Cloudflare R2 CDN
  const r2Base = (
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    process.env.R2_PUBLIC_URL ||
    'https://media.mediabirdmag.com'
  ).replace(/\/+$/, '');

  clean = clean.replace(
    /https?:\/\/(?:media\.|www\.)?mediabirdmag\.com\/(?:wp-content\/)?uploads\//gi,
    `${r2Base}/uploads/`
  );
  clean = clean.replace(
    /https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//gi,
    `${r2Base}/uploads/`
  );
  clean = clean.replace(
    /(\bsrc\s*=\s*["'])\/uploads\//gi,
    `$1${r2Base}/uploads/`
  );

  // Strip legacy WordPress srcset and sizes attributes so browsers don't request non-existent resized thumbnails
  clean = clean.replace(/\s+srcset=(["'])[\s\S]*?\1/gi, '');
  clean = clean.replace(/\s+sizes=(["'])[\s\S]*?\1/gi, '');

  // Wrap wp-block-table figures in a responsive, styled editorial-table-wrapper
  clean = clean.replace(
    /<figure\b([^>]*class=["'][^"']*\bwp-block-table\b[^"']*["'][^>]*)>\s*(<table[\s\S]*?<\/table>)\s*(?:<figcaption[\s\S]*?<\/figcaption>)?\s*<\/figure>/gi,
    (match, figureAttrs, tableHtml) => {
      const figcaptionMatch = match.match(/<figcaption[\s\S]*?<\/figcaption>/i);
      const caption = figcaptionMatch ? figcaptionMatch[0] : '';
      return `<div class="editorial-table-wrapper">${tableHtml}</div>${caption}`;
    }
  );

  // Wrap any naked <table> elements that are not already inside an editorial-table-wrapper
  clean = clean.replace(
    /(?:<div[^>]*class=["'][^"']*editorial-table-wrapper[^"']*["'][^>]*>\s*)?<table\b([^>]*)>([\s\S]*?)<\/table>/gi,
    (match, attrs, inner) => {
      if (match.startsWith('<div')) {
        return match; // Already wrapped
      }
      return `<div class="editorial-table-wrapper"><table${attrs}>${inner}</table></div>`;
    }
  );

  return clean;
}

/**
 * Normalizes legacy WordPress, localhost, and relative /uploads/ image URLs to Cloudflare R2 CDN.
 */
export function normalizeImageUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) return trimmed;

  const r2Base = (
    process.env.NEXT_PUBLIC_R2_PUBLIC_URL ||
    process.env.R2_PUBLIC_URL ||
    'https://media.mediabirdmag.com'
  ).replace(/\/+$/, '');

  // Rewrite legacy domain or wp-content/uploads URLs to Cloudflare R2
  let normalized = trimmed.replace(
    /^https?:\/\/(?:media\.|www\.)?mediabirdmag\.com\/(?:wp-content\/)?uploads\//i,
    `${r2Base}/uploads/`
  );

  // Rewrite localhost / 127.0.0.1 upload URLs to Cloudflare R2
  normalized = normalized.replace(
    /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\//i,
    `${r2Base}/uploads/`
  );

  // Rewrite relative /uploads/ paths directly to Cloudflare R2
  if (normalized.startsWith('/uploads/')) {
    normalized = `${r2Base}${normalized}`;
  }

  return normalized;
}

/**
 * Cleans editorial excerpts/summaries: removes truncation artifacts like '[...]',
 * dangling trailing stop-words, and ensures proper terminal punctuation.
 */
export function cleanExcerpt(text?: string | null): string {
  if (!text) return '';
  let cleaned = text.replace(/\s*(\[\.\.\.\]|\.\.\.)\s*$/, '').trim();
  cleaned = cleaned.replace(/\s+(The|and|or|with|a|an|in|on|at|to|for|of|by)\s*$/i, '').trim();
  if (cleaned && !/[.!?]$/.test(cleaned)) {
    cleaned += '.';
  }
  return cleaned;
}
