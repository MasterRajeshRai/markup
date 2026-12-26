/**
 * In-memory Mock Content Store
 * Provides resilient fallbacks for Content Entries and Content Types
 * Ensures admin UI and frontend delivery APIs function reliably even when Postgres is offline or timing out.
 */

import fs from 'fs';
import path from 'path';
import { isImmuneSlug, filterImmuneFromDeleted } from '@headless/core';
import articlesSnapshot from '@/data/articles-snapshot.json';
import evergreenWeek1 from '@/data/evergreen-week1.json';

export interface MockContentType {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isSingle: boolean;
  isPublishable: boolean;
  hasDrafts: boolean;
  hasRevisions: boolean;
  entriesCount?: number;
  fields: Array<{
    id: string;
    name: string;
    apiId: string;
    type: string;
    isRequired: boolean;
    order?: number;
    options?: any;
    helpText?: string;
  }>;
  seoConfig?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface MockContentEntry {
  id: string;
  slug: string;
  title: string;
  status: string;
  locale: string;
  contentType: string; // slug
  currentVersion?: number;
  data: Record<string, any>;
  blocks: any[];
  seo: Record<string, any>;
  publishedAt?: string | null;
  scheduledPublishAt?: string | null;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string | null;
  } | null;
  taxonomies?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export const initialMockContentTypes: MockContentType[] = [
  {
    id: 'ct_articles',
    name: 'Articles (Blog Posts)',
    slug: 'articles',
    description: 'News, editorial blog posts, and technical articles with SEO optimization and visual blocks.',
    icon: 'BookOpen',
    isSingle: false,
    isPublishable: true,
    hasDrafts: true,
    hasRevisions: true,
    entriesCount: 611,
    fields: [
      { id: 'f_summary', name: 'Summary Excerpt', apiId: 'summary', type: 'longtext', isRequired: true, order: 1 },
      { id: 'f_byline', name: 'Author Byline', apiId: 'byline', type: 'text', isRequired: false, order: 2 },
      { id: 'f_read_time', name: 'Read Time (Minutes)', apiId: 'read_time', type: 'number', isRequired: false, order: 3 },
      { id: 'f_featured', name: 'Featured Story', apiId: 'is_featured', type: 'boolean', isRequired: false, order: 4 },
      { id: 'f_image', name: 'Featured Banner Image', apiId: 'featured_image', type: 'media', isRequired: false, order: 5 },
    ],
    seoConfig: { defaultRobots: 'index, follow' },
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ct_pages',
    name: 'Pages',
    slug: 'pages',
    description: 'Dynamic visual landing and marketing pages composed with nested block sections.',
    icon: 'Layout',
    isSingle: false,
    isPublishable: true,
    hasDrafts: true,
    hasRevisions: true,
    entriesCount: 17,
    fields: [
      { id: 'f_p_summary', name: 'Summary Excerpt', apiId: 'excerpt', type: 'longtext', isRequired: false, order: 1 },
      { id: 'f_p_template', name: 'Template Style', apiId: 'template', type: 'select', isRequired: false, order: 2, options: { options: ['default', 'landing', 'full-width', 'minimal'] } },
      { id: 'f_p_image', name: 'Featured Image', apiId: 'featured_image', type: 'media', isRequired: false, order: 3 },
    ],
    seoConfig: { defaultRobots: 'index, follow' },
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ct_products',
    name: 'Products',
    slug: 'products',
    description: 'E-commerce and SaaS product catalogue entries with SKU and pricing.',
    icon: 'Package',
    isSingle: false,
    isPublishable: true,
    hasDrafts: true,
    hasRevisions: true,
    entriesCount: 3,
    fields: [
      { id: 'f_price', name: 'Price USD', apiId: 'price', type: 'number', isRequired: true, order: 1 },
      { id: 'f_sku', name: 'SKU Identifier', apiId: 'sku', type: 'text', isRequired: true, order: 2 },
      { id: 'f_stock', name: 'Stock Count', apiId: 'stock', type: 'number', isRequired: false, order: 3 },
    ],
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'ct_faqs',
    name: 'FAQs',
    slug: 'faqs',
    description: 'Frequently asked questions and support answers.',
    icon: 'HelpCircle',
    isSingle: false,
    isPublishable: true,
    hasDrafts: true,
    hasRevisions: true,
    entriesCount: 4,
    fields: [
      { id: 'f_question', name: 'Question', apiId: 'question', type: 'text', isRequired: true, order: 1 },
      { id: 'f_answer', name: 'Answer', apiId: 'answer', type: 'richtext', isRequired: true, order: 2 },
    ],
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const seedDemoEntries: MockContentEntry[] = [
  {
    id: 'home_page_entry',
    slug: 'home',
    title: 'Markup — Decoupled Digital Experience',
    status: 'PUBLISHED',
    locale: 'en-US',
    contentType: 'pages',
    currentVersion: 4,
    data: {
      excerpt: 'Universal Content Operating System powering modern digital platforms.',
      template: 'landing',
    },
    seo: {
      metaTitle: 'Markup — Decoupled Digital Experience',
      description: 'Universal Content Operating System powering web apps and omnichannel digital platforms.',
      keywords: 'headless cms, nextjs, decoupled, markup',
    },
    blocks: [
      {
        id: 'blk_hero_1',
        type: 'hero',
        data: {
          badge: 'Enterprise Headless Platform',
          title: 'Universal Content Operating System',
          subtitle: 'Powering web apps, mobile apps, digital kiosks, and commerce with unparalleled API performance and visual block editing.',
          primaryCta: { label: 'Explore Articles', url: '/articles' },
          secondaryCta: { label: 'View Documentation', url: 'http://localhost:3000/api-docs' },
        },
      },
      {
        id: 'blk_cards_1',
        type: 'cards',
        data: {
          columns: 3,
          items: [
            {
              title: 'API-First & Headless',
              description: 'Ultra-fast REST & GraphQL-ready delivery with deep population controls, ETags, and edge caching.',
              icon: 'Zap',
            },
            {
              title: 'Visual Block Composer',
              description: '25+ enterprise blocks with nested columns, accordions, heroes, cards, and custom components.',
              icon: 'Layout',
            },
            {
              title: 'Multi-Tenant & Multi-Site',
              description: 'Manage multiple domains, locales, and digital products from a single unified control plane.',
              icon: 'Globe',
            },
          ],
        },
      },
      {
        id: 'blk_quote_1',
        type: 'quote',
        data: {
          quote: 'Decoupling our frontend experience gave our product team the velocity to deploy digital experiences 10x faster.',
          author: 'Sarah Chen',
          role: 'VP of Platform Engineering',
        },
      },
      {
        id: 'blk_accordion_1',
        type: 'accordion',
        data: {
          items: [
            {
              title: 'Can this CMS power multiple websites simultaneously?',
              content: 'Yes! The multi-site architecture allows managing unlimited independent domains, locales, and content models from one central installation.',
            },
            {
              title: 'Is content protected by revisions and workflows?',
              content: 'Every change is versioned with full JSON snapshotting, visual diffing, and configurable approval workflows.',
            },
          ],
        },
      },
      {
        id: 'blk_cta_1',
        type: 'cta',
        data: {
          title: 'Ready to build your next digital platform?',
          description: 'Connect your favorite frontend framework — Next.js, Nuxt, Remix, Astro, or Flutter.',
          buttonText: 'Read Architecture Guides',
          buttonUrl: '/articles',
        },
      },
    ],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    createdAt: new Date('2025-01-01').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_admin_01', name: 'Sarah Connor (Super Admin)', email: 'admin@headless.io' },
    taxonomies: [{ id: 't2', name: 'Architecture', slug: 'architecture' }],
  },
  {
    id: 'pg_about_02',
    slug: 'about-us',
    title: 'About Markup Enterprise Platform',
    status: 'PUBLISHED',
    locale: 'en-US',
    contentType: 'pages',
    currentVersion: 2,
    data: {
      excerpt: 'Learn about our journey in building an enterprise-grade open-source headless CMS.',
      template: 'default',
    },
    seo: {
      metaTitle: 'About Us — Markup Enterprise Platform',
      description: 'Learn about our journey in building an enterprise-grade open-source headless CMS.',
    },
    blocks: [
      {
        id: 'blk_about_hero',
        type: 'hero',
        data: {
          badge: 'About Markup',
          title: 'Engineered for Digital Autonomy',
          subtitle: 'Empowering engineering organizations to decouple content authoring from rendering layers.',
        },
      },
      {
        id: 'blk_about_text',
        type: 'paragraph',
        data: {
          text: 'Markup was architected to bridge the divide between high-performing engineering workflows and intuitive editorial block composition.',
        },
      },
    ],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
    createdAt: new Date('2025-01-05').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_editor_01', name: 'Marcus Vance (Lead Editor)', email: 'editor@headless.io' },
    taxonomies: [{ id: 't2', name: 'Architecture', slug: 'architecture' }],
  },
  {
    id: 'art-1',
    slug: 'building-enterprise-headless-cms-with-nextjs',
    title: 'Architecting Enterprise Headless CMS with Next.js & Edge Caching',
    status: 'PUBLISHED',
    locale: 'en-US',
    contentType: 'articles',
    currentVersion: 3,
    data: {
      summary: 'Explore how decoupled content architecture eliminates database hotspots, scales across distributed CDN edges, and accelerates time-to-market.',
      byline: 'Devin Vance',
      read_time: 6,
      is_featured: true,
    },
    seo: {
      metaTitle: 'Architecting Enterprise Headless CMS with Next.js & Edge Caching',
      description: 'Explore how decoupled content architecture eliminates database hotspots, scales across distributed CDN edges, and accelerates time-to-market.',
    },
    taxonomies: [
      { id: 't1', name: 'Next.js', slug: 'nextjs' },
      { id: 't2', name: 'Architecture', slug: 'architecture' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Technical Deep Dive',
          title: 'Decoupled Content at Global Scale',
          subtitle: 'Why modern engineering organizations are moving away from monolithic CMS stacks towards headless API backbones.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'Traditional monolithic content management systems couple content authoring directly to server-side HTML rendering. As traffic surges or digital omnichannel requirements emerge, monolithic architectures struggle under database contention and cache invalidation complexity.',
        },
      },
      {
        id: 'b3',
        type: 'quote',
        data: {
          quote: 'Headless CMS gives developers the freedom of modern JavaScript frameworks while giving content creators the power of visual, structured authoring without compromises.',
          author: 'Sarah Chen',
          role: 'VP of Platform Engineering',
        },
      },
    ],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    createdAt: new Date('2025-01-10').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_admin_01', name: 'Sarah Connor (Super Admin)', email: 'admin@headless.io' },
  },
  {
    id: 'art-2',
    slug: 'high-performance-media-pipelines-cloudflare-r2',
    title: 'Cloudflare R2 & Smart WebP Media Pipelines with Zero Storage Overhead',
    status: 'PUBLISHED',
    locale: 'en-US',
    contentType: 'articles',
    currentVersion: 2,
    data: {
      summary: 'Automate focal point detection, crop presets, and aggressive image optimization while maintaining zero-egress cost Cloudflare R2 storage.',
      byline: 'Elena Rostova',
      read_time: 4,
      is_featured: false,
    },
    seo: {
      metaTitle: 'Cloudflare R2 & Smart WebP Media Pipelines with Zero Storage Overhead',
      description: 'Automate focal point detection, crop presets, and aggressive image optimization while maintaining zero-egress cost Cloudflare R2 storage.',
    },
    taxonomies: [
      { id: 't3', name: 'Cloudflare R2', slug: 'cloudflare-r2' },
      { id: 't4', name: 'Performance', slug: 'performance' },
    ],
    blocks: [
      {
        id: 'b21',
        type: 'paragraph',
        data: {
          text: 'By taking advantage of Cloudflare R2 zero-egress pricing combined with on-the-fly Sharp auto-cropping into WebP and JPEG fallbacks, media management becomes virtually costless at scale.',
        },
      },
    ],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    createdAt: new Date('2025-01-12').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_author_01', name: 'Elena Rostova (Staff Author)', email: 'author@headless.io' },
  },
  {
    id: 'art-3',
    slug: 'getting-started-with-headless-architecture',
    title: 'Getting Started with Modern Headless Architecture',
    status: 'PUBLISHED',
    locale: 'en-US',
    contentType: 'articles',
    currentVersion: 3,
    data: {
      summary: 'A comprehensive beginner guide to decoupling your CMS from your presentation tier with high-efficiency edge delivery.',
      byline: 'Sarah Connor',
      read_time: 5,
      is_featured: true,
    },
    seo: {
      metaTitle: 'Getting Started with Modern Headless Architecture',
      description: 'A comprehensive beginner guide to decoupling your CMS from your presentation tier.',
    },
    taxonomies: [
      { id: 't1', name: 'Next.js', slug: 'nextjs' },
      { id: 't2', name: 'Architecture', slug: 'architecture' },
    ],
    blocks: [
      {
        id: 'b31',
        type: 'paragraph',
        data: {
          text: 'Learn how to structure your schemas, connect modern API keys, and build ultra-fast static and dynamic web experiences.',
        },
      },
    ],
    publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    createdAt: new Date('2025-01-15').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_admin_01', name: 'Sarah Connor (Super Admin)', email: 'admin@headless.io' },
  },
  {
    id: 'art-4',
    slug: 'mastering-visual-block-composition',
    title: 'Mastering Visual Block Composition in Enterprise CMS',
    status: 'DRAFT',
    locale: 'en-US',
    contentType: 'articles',
    currentVersion: 1,
    data: {
      summary: 'How modular block editors empower editors without sacrificing design system consistency or accessibility.',
      byline: 'Marcus Vance',
      read_time: 7,
      is_featured: false,
    },
    seo: {
      metaTitle: 'Mastering Visual Block Composition in Enterprise CMS',
      description: 'How modular block editors empower editors without sacrificing design system consistency.',
    },
    taxonomies: [{ id: 't1', name: 'Next.js', slug: 'nextjs' }],
    blocks: [],
    publishedAt: null,
    createdAt: new Date('2025-01-18').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_editor_01', name: 'Marcus Vance (Lead Editor)', email: 'editor@headless.io' },
  },
  {
    id: 'art-5',
    slug: 'multi-site-and-localization-at-scale',
    title: 'Multi-Site and Global Localization at Enterprise Scale',
    status: 'APPROVED',
    locale: 'en-US',
    contentType: 'articles',
    currentVersion: 2,
    data: {
      summary: 'Managing dozens of brands and regional locales from a unified API and admin control plane.',
      byline: 'David Kim',
      read_time: 8,
      is_featured: false,
    },
    seo: {
      metaTitle: 'Multi-Site and Global Localization at Enterprise Scale',
      description: 'Managing dozens of brands and regional locales from a unified API and admin control plane.',
    },
    taxonomies: [{ id: 't2', name: 'Architecture', slug: 'architecture' }],
    blocks: [],
    publishedAt: null,
    createdAt: new Date('2025-01-20').toISOString(),
    updatedAt: new Date().toISOString(),
    author: { id: 'user_reviewer_01', name: 'David Kim (Fact Checker)', email: 'reviewer@headless.io' },
  },
];

const mappedPages: MockContentEntry[] = (articlesSnapshot.pages || []).map((p: any) => ({
  id: p.id ? String(p.id) : `pg_${p.slug}`,
  slug: p.slug,
  title: p.title,
  status: 'PUBLISHED',
  locale: 'en-US',
  contentType: 'pages',
  currentVersion: 1,
  data: {
    excerpt: p.content ? p.content.slice(0, 160).replace(/<[^>]*>/g, '').trim() : '',
    template: 'default',
    content: p.content || '',
  },
  blocks: [
    {
      id: `blk_${p.slug}_content`,
      type: 'html',
      data: {
        html: p.content || '',
      },
    },
  ],
  seo: {
    metaTitle: `${p.title} — Media Bird Magazine`,
    description: p.content ? p.content.slice(0, 160).replace(/<[^>]*>/g, '').trim() : '',
  },
  publishedAt: p.date ? new Date(p.date).toISOString() : new Date().toISOString(),
  createdAt: p.date ? new Date(p.date).toISOString() : new Date().toISOString(),
  updatedAt: p.modified ? new Date(p.modified).toISOString() : new Date().toISOString(),
  author: { id: 'author_1', name: 'Team Mediabird Magazine', email: 'admin@headless.io' },
  taxonomies: [],
}));

const snapshotArticles: MockContentEntry[] = (articlesSnapshot.articles || []).map((a: any) => ({
  id: a.id || a.slug,
  slug: a.slug,
  title: a.title,
  status: a.status || 'PUBLISHED',
  locale: a.locale || 'en-US',
  contentType: 'articles',
  currentVersion: a.currentVersion || 1,
  data: a.data || {},
  blocks: a.blocks || [],
  seo: a.seo || {},
  publishedAt: a.publishedAt || a.createdAt || new Date().toISOString(),
  scheduledPublishAt: a.scheduledPublishAt || null,
  createdAt: a.createdAt || new Date().toISOString(),
  updatedAt: a.updatedAt || new Date().toISOString(),
  author: a.author || { id: 'author_1', name: 'Team Mediabird Magazine', email: 'admin@headless.io' },
  taxonomies: a.taxonomies || [],
}));

const evergreenDraftArticles: MockContentEntry[] = ((evergreenWeek1 as any)?.articles || []).map((a: any) => ({
  id: a.id || a.slug,
  slug: a.slug,
  title: a.title,
  status: 'DRAFT',
  locale: a.locale || 'en-US',
  contentType: 'articles',
  currentVersion: 1,
  data: a.data || {},
  blocks: a.blocks || [],
  seo: a.seo || {},
  publishedAt: null,
  scheduledPublishAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  author: {
    id: 'author_team_mediabird',
    name: 'Team Mediabird Magazine',
    email: 'team@mediabirdmag.com',
  },
  taxonomies: a.taxonomies || [],
}));

export const initialMockContentEntries: MockContentEntry[] = [
  ...snapshotArticles,
  ...evergreenDraftArticles.filter((e) => !snapshotArticles.some((a) => a.slug === e.slug)),
  ...mappedPages,
  ...seedDemoEntries.filter(
    (e) =>
      !snapshotArticles.some((a) => a.slug === e.slug) &&
      !evergreenDraftArticles.some((d) => d.slug === e.slug) &&
      !mappedPages.some((p) => p.slug === e.slug)
  ),
];

function findWorkspaceRoot(): string {
  let curr = process.cwd();
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(curr, 'pnpm-workspace.yaml'))) {
      return curr;
    }
    const parent = path.dirname(curr);
    if (parent === curr) break;
    curr = parent;
  }
  if (typeof __dirname !== 'undefined') {
    let d = __dirname;
    for (let i = 0; i < 5; i++) {
      if (fs.existsSync(path.join(d, 'pnpm-workspace.yaml'))) {
        return d;
      }
      const parent = path.dirname(d);
      if (parent === d) break;
      d = parent;
    }
  }
  return process.cwd();
}

const WORKSPACE_ROOT = findWorkspaceRoot();
const DATA_DIR = path.join(WORKSPACE_ROOT, 'data');
const STATE_FILE = path.join(DATA_DIR, 'content-store-state.json');

export interface ContentStoreState {
  deletedIds: string[];
  trashedIds: string[];
  createdEntries: MockContentEntry[];
  updatedEntries: Record<string, Partial<MockContentEntry>>;
  lastUpdated: string;
}

function readStateFromDisk(): ContentStoreState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        deletedIds: filterImmuneFromDeleted(Array.isArray(parsed.deletedIds) ? parsed.deletedIds : []),
        trashedIds: filterImmuneFromDeleted(Array.isArray(parsed.trashedIds) ? parsed.trashedIds : []),
        createdEntries: Array.isArray(parsed.createdEntries) ? parsed.createdEntries : [],
        updatedEntries: parsed.updatedEntries && typeof parsed.updatedEntries === 'object' ? parsed.updatedEntries : {},
        lastUpdated: parsed.lastUpdated || new Date().toISOString(),
      };
    }
  } catch (err) {
    console.error('[ContentStore] Error reading state from disk:', err);
  }
  return {
    deletedIds: [],
    trashedIds: [],
    createdEntries: [],
    updatedEntries: {},
    lastUpdated: new Date().toISOString(),
  };
}

function writeStateToDisk(state: ContentStoreState) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    state.deletedIds = filterImmuneFromDeleted(state.deletedIds);
    state.trashedIds = filterImmuneFromDeleted(state.trashedIds);
    state.lastUpdated = new Date().toISOString();
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('[ContentStore] Error writing state to disk:', err);
  }
}

const globalForStore = globalThis as unknown as {
  __mockContentTypesStore?: MockContentType[];
  __mockContentEntriesStore?: MockContentEntry[];
  __mockStoreLastMtime?: number;
};

if (!globalForStore.__mockContentTypesStore) {
  globalForStore.__mockContentTypesStore = [...initialMockContentTypes];
}

function syncStoreFromDisk(force = false) {
  try {
    let currentMtime = 0;
    if (fs.existsSync(STATE_FILE)) {
      currentMtime = fs.statSync(STATE_FILE).mtimeMs;
    }
    const lastMtime = globalForStore.__mockStoreLastMtime || 0;
    if (!force && currentMtime > 0 && currentMtime <= lastMtime && globalForStore.__mockContentEntriesStore) {
      return;
    }
    globalForStore.__mockStoreLastMtime = currentMtime || Date.now();

    const state = readStateFromDisk();
    const deletedSet = new Set(state.deletedIds.map((s) => s.toLowerCase()));
    const trashedSet = new Set(state.trashedIds.map((s) => s.toLowerCase()));

    // 1. Filter base snapshot entries (never load deleted ones)
    const baseEntries: MockContentEntry[] = initialMockContentEntries.filter(
      (e) => !deletedSet.has(e.id.toLowerCase()) && !deletedSet.has(e.slug.toLowerCase())
    );

    // 2. Filter custom created entries
    const customEntries: MockContentEntry[] = state.createdEntries.filter(
      (e) => !deletedSet.has(e.id.toLowerCase()) && !deletedSet.has(e.slug.toLowerCase())
    );

    // 3. Combine entries: custom created entries at the top
    const all = [...customEntries, ...baseEntries];

    // 4. Apply updates and trash statuses
    for (let i = 0; i < all.length; i++) {
      const entry = all[i];
      const entryIdLower = entry.id.toLowerCase();
      const entrySlugLower = entry.slug.toLowerCase();

      // Check updates
      const override = state.updatedEntries[entry.id] || state.updatedEntries[entry.slug];
      if (override) {
        all[i] = {
          ...entry,
          ...override,
          data: override.data !== undefined ? { ...(entry.data || {}), ...(override.data || {}) } : entry.data,
          seo: override.seo !== undefined ? { ...(entry.seo || {}), ...(override.seo || {}) } : entry.seo,
          blocks: override.blocks !== undefined ? override.blocks : entry.blocks,
          taxonomies: override.taxonomies !== undefined ? override.taxonomies : entry.taxonomies,
          author: override.author !== undefined ? override.author : entry.author,
        };
      }

      // Check trash
      if (trashedSet.has(entryIdLower) || trashedSet.has(entrySlugLower)) {
        all[i].status = 'TRASH';
      }
    }

    globalForStore.__mockContentEntriesStore = all;
  } catch (err) {
    console.error('[ContentStore] Error syncing from disk:', err);
    if (!globalForStore.__mockContentEntriesStore) {
      globalForStore.__mockContentEntriesStore = [...initialMockContentEntries];
    }
  }
}

// Initial sync on module evaluation
syncStoreFromDisk(true);

export function getContentEntriesStore(): MockContentEntry[] {
  syncStoreFromDisk();
  return globalForStore.__mockContentEntriesStore || [];
}

const contentTypesStore: MockContentType[] = globalForStore.__mockContentTypesStore;

export function getMockContentTypes(): MockContentType[] {
  const entries = getContentEntriesStore();
  return contentTypesStore.map((ct) => {
    const entriesCount = entries.filter((e) => e.contentType === ct.slug).length;
    return { ...ct, entriesCount };
  });
}

export function getMockContentTypeBySlug(slug: string): MockContentType | null {
  const norm = slug === 'page' ? 'pages' : slug === 'article' ? 'articles' : slug === 'product' ? 'products' : slug;
  const found = contentTypesStore.find((ct) => ct.slug === slug || ct.id === slug || ct.slug === norm);
  if (!found) return null;
  const entriesCount = getContentEntriesStore().filter((e) => e.contentType === found.slug || e.contentType === slug).length;
  return { ...found, entriesCount };
}

export function saveMockContentType(ct: Partial<MockContentType> & { name: string; slug: string }): MockContentType {
  const existingIdx = contentTypesStore.findIndex((c) => c.slug === ct.slug || c.id === ct.id);
  const item: MockContentType = {
    id: ct.id || `ct_${Date.now()}`,
    name: ct.name,
    slug: ct.slug,
    description: ct.description || '',
    icon: ct.icon || 'FileText',
    isSingle: ct.isSingle || false,
    isPublishable: ct.isPublishable ?? true,
    hasDrafts: ct.hasDrafts ?? true,
    hasRevisions: ct.hasRevisions ?? true,
    fields: ct.fields || [],
    seoConfig: ct.seoConfig || {},
    createdAt: ct.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    contentTypesStore[existingIdx] = { ...contentTypesStore[existingIdx], ...item };
    return contentTypesStore[existingIdx];
  } else {
    contentTypesStore.unshift(item);
    return item;
  }
}

export interface GetEntriesFilter {
  typeSlug?: string | null;
  locale?: string | null;
  status?: string | null;
  search?: string | null;
  category?: string | null;
  tag?: string | null;
  month?: string | null;
  author?: string | null;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  authorId?: string | null;
  statusFilter?: string[];
  includeBlocks?: boolean;
}

export function getMockContentEntries(filter: GetEntriesFilter = {}) {
  const {
    typeSlug,
    locale,
    status,
    search,
    category,
    tag,
    month,
    author,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    authorId,
    statusFilter,
    includeBlocks = false,
  } = filter;

  // Base scope by contentType for metadata aggregation
  const allEntries = getContentEntriesStore();
  const normType = typeSlug === 'page' ? 'pages' : typeSlug === 'article' ? 'articles' : typeSlug;
  const scopeEntries = allEntries.filter(
    (e) => !normType || e.contentType === normType || (normType === 'articles' && e.contentType === 'article')
  );

  // Non-trash entries vs trash entries
  const nonTrashEntries = scopeEntries.filter((e) => e.status !== 'TRASH' && e.status !== 'ARCHIVED');
  const trashEntries = scopeEntries.filter((e) => e.status === 'TRASH' || e.status === 'ARCHIVED');

  // Status breakdown across scoped entries
  const statusCounts: Record<string, number> = {
    all: nonTrashEntries.length,
    PUBLISHED: scopeEntries.filter((e) => e.status === 'PUBLISHED').length,
    DRAFT: scopeEntries.filter((e) => e.status === 'DRAFT').length,
    IN_REVIEW: scopeEntries.filter((e) => e.status === 'IN_REVIEW').length,
    SCHEDULED: scopeEntries.filter((e) => e.status === 'SCHEDULED').length,
    ARCHIVED: trashEntries.length,
    TRASH: trashEntries.length,
  };

  // Available months
  const monthMap = new Map<string, number>();
  for (const entry of scopeEntries) {
    const dt = entry.publishedAt || entry.createdAt;
    if (dt) {
      const ym = dt.slice(0, 7);
      monthMap.set(ym, (monthMap.get(ym) || 0) + 1);
    }
  }
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const availableMonths = Array.from(monthMap.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([ym, count]) => {
      const [y, m] = ym.split('-');
      const monthName = monthNames[parseInt(m, 10) - 1] || m;
      return { value: ym, label: `${monthName} ${y}`, count };
    });

  // Available categories
  const catMap = new Map<string, { name: string; slug: string; count: number }>();
  for (const entry of scopeEntries) {
    for (const cat of entry.taxonomies || []) {
      const existing = catMap.get(cat.slug) || { name: cat.name, slug: cat.slug, count: 0 };
      existing.count += 1;
      catMap.set(cat.slug, existing);
    }
  }
  const availableCategories = Array.from(catMap.values()).sort((a, b) => b.count - a.count);

  // Available authors
  const authorMap = new Map<string, { id: string; name: string; count: number }>();
  for (const entry of scopeEntries) {
    if (entry.author?.name) {
      const key = entry.author.id || entry.author.name;
      const existing = authorMap.get(key) || { id: key, name: entry.author.name, count: 0 };
      existing.count += 1;
      authorMap.set(key, existing);
    }
  }
  const availableAuthors = Array.from(authorMap.values()).sort((a, b) => b.count - a.count);

  let filtered = [...scopeEntries];

  if (locale) {
    filtered = filtered.filter((e) => e.locale === locale);
  }

  if (status) {
    const sUpper = status.toUpperCase();
    if (sUpper === 'TRASH' || sUpper === 'ARCHIVED') {
      filtered = filtered.filter((e) => e.status === 'TRASH' || e.status === 'ARCHIVED');
    } else {
      filtered = filtered.filter((e) => e.status === sUpper);
    }
  } else if (statusFilter && statusFilter.length > 0) {
    filtered = filtered.filter((e) => statusFilter.includes(e.status));
  } else {
    // By default, 'All' view excludes TRASH and ARCHIVED
    filtered = filtered.filter((e) => e.status !== 'TRASH' && e.status !== 'ARCHIVED');
  }

  if (authorId) {
    const isMeAdmin =
      authorId === 'usr_admin' ||
      authorId === 'usr_superadmin' ||
      authorId === 'user_admin_01' ||
      authorId === 'author_1' ||
      authorId === 'author_7' ||
      authorId === 'me';
    const isDemoAuthor = authorId === 'usr_author' || authorId === 'user_author_01';

    filtered = filtered.filter((e) => {
      if (!e.author) return false;
      if (e.author.id === authorId) return true;
      if (
        isMeAdmin &&
        (e.author.id === 'author_1' ||
          e.author.id === 'author_7' ||
          e.author.email === 'admin@headless.io' ||
          e.author.email === 'mediabirdmag@gmail.com' ||
          e.author.email === 'techackmaster@gmail.com')
      ) {
        return true;
      }
      if (
        isDemoAuthor &&
        (e.author.id === 'author_2' || e.author.email === 'author@headless.io')
      ) {
        return true;
      }
      return false;
    });
  }

  if (author) {
    const aLower = author.toLowerCase();
    filtered = filtered.filter((e) => {
      if (!e.author) return false;
      return (
        e.author.id === author ||
        (e.author.email && e.author.email.toLowerCase() === aLower) ||
        (e.author.name && e.author.name.toLowerCase().includes(aLower))
      );
    });
  }

  if (month) {
    filtered = filtered.filter((e) => {
      const dt = e.publishedAt || e.createdAt;
      return dt ? dt.startsWith(month) : false;
    });
  }

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.title.toLowerCase().includes(s) ||
        e.slug.toLowerCase().includes(s) ||
        (e.data?.summary && String(e.data.summary).toLowerCase().includes(s))
    );
  }

  const term = category || tag;
  if (term) {
    const termLower = term.toLowerCase();
    filtered = filtered.filter((e) => {
      const matchTax = e.taxonomies?.some(
        (t) => t.slug.toLowerCase() === termLower || t.id === term || t.name.toLowerCase() === termLower
      );
      const matchData =
        e.data?.category_slug?.toLowerCase() === termLower ||
        e.data?.category?.toLowerCase() === termLower;
      if (termLower === 'technology') {
        const titleLower = e.title.toLowerCase();
        const summaryLower = (e.data?.summary || '').toLowerCase();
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
        return matchTax || matchData || isTechKeyword;
      }
      return matchTax || matchData;
    });
  }

  // Sorting
  filtered.sort((a: any, b: any) => {
    const valA = a[sortBy] ?? a.data?.[sortBy] ?? '';
    const valB = b[sortBy] ?? b.data?.[sortBy] ?? '';
    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const total = filtered.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const offset = (page - 1) * limit;
  const paginated = filtered.slice(offset, offset + limit).map((e) => {
    if (includeBlocks) return e;
    const { blocks, ...rest } = e;
    return { ...rest, blocks: [] };
  });

  return {
    data: paginated,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      statusCounts,
      availableMonths,
      availableCategories,
      availableAuthors,
    },
  };
}

export function getMockContentEntryByIdOrSlug(idOrSlug: string): MockContentEntry | null {
  const entries = getContentEntriesStore();
  return (
    entries.find((e) => e.id === idOrSlug || e.slug === idOrSlug) || null
  );
}

export function createMockContentEntry(entry: Partial<MockContentEntry> & { title: string; slug: string; contentType: string }): MockContentEntry {
  const normType = entry.contentType === 'page' ? 'pages' : entry.contentType === 'article' ? 'articles' : entry.contentType;
  const now = new Date().toISOString();
  const newEntry: MockContentEntry = {
    id: entry.id || `ent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    slug: entry.slug,
    title: entry.title,
    status: (entry.status as any) || 'DRAFT',
    locale: entry.locale || 'en-US',
    contentType: normType,
    currentVersion: 1,
    data: entry.data || {},
    blocks: entry.blocks || [],
    seo: entry.seo || {},
    publishedAt: entry.status === 'PUBLISHED' ? now : null,
    scheduledPublishAt: entry.scheduledPublishAt || null,
    createdAt: entry.createdAt || now,
    updatedAt: now,
    author: entry.author || { id: 'user_admin_01', name: 'Super Administrator', email: 'admin@headless.io' },
    taxonomies: entry.taxonomies || [],
  };

  const state = readStateFromDisk();
  // Ensure not in deletedIds
  const lowerId = newEntry.id.toLowerCase();
  const lowerSlug = newEntry.slug.toLowerCase();
  state.deletedIds = state.deletedIds.filter(
    (id) => id.toLowerCase() !== lowerId && id.toLowerCase() !== lowerSlug
  );
  state.createdEntries.unshift(newEntry);
  if (newEntry.status === 'TRASH' || newEntry.status === 'ARCHIVED') {
    state.trashedIds.push(newEntry.id, newEntry.slug);
  }
  writeStateToDisk(state);
  syncStoreFromDisk(true);

  return newEntry;
}

export function updateMockContentEntry(idOrSlug: string, updates: Partial<MockContentEntry>): MockContentEntry | null {
  const store = getContentEntriesStore();
  const idx = store.findIndex((e) => e.id === idOrSlug || e.slug === idOrSlug);
  if (idx === -1) return null;

  const current = store[idx];
  const now = new Date().toISOString();

  let finalStatus = updates.status !== undefined ? updates.status : current.status;
  if (finalStatus === 'ARCHIVED') finalStatus = 'TRASH';

  let publishedAt = updates.publishedAt !== undefined ? updates.publishedAt : current.publishedAt;
  if (finalStatus === 'PUBLISHED' && !publishedAt) {
    publishedAt = now;
  }

  const updated: MockContentEntry = {
    ...current,
    ...updates,
    status: finalStatus,
    publishedAt,
    data: updates.data !== undefined ? { ...(current.data || {}), ...(updates.data || {}) } : current.data,
    seo: updates.seo !== undefined ? { ...(current.seo || {}), ...(updates.seo || {}) } : current.seo,
    blocks: updates.blocks !== undefined ? updates.blocks : current.blocks,
    taxonomies: updates.taxonomies !== undefined ? updates.taxonomies : current.taxonomies,
    currentVersion: (current.currentVersion || 1) + 1,
    updatedAt: now,
  };

  const state = readStateFromDisk();
  const lowerId = current.id.toLowerCase();
  const lowerSlug = current.slug.toLowerCase();
  const lowerPassed = idOrSlug.toLowerCase();

  if (finalStatus === 'TRASH') {
    if (!state.trashedIds.some((t) => t.toLowerCase() === lowerId)) state.trashedIds.push(current.id);
    if (!state.trashedIds.some((t) => t.toLowerCase() === lowerSlug)) state.trashedIds.push(current.slug);
  } else {
    state.trashedIds = state.trashedIds.filter(
      (t) => t.toLowerCase() !== lowerId && t.toLowerCase() !== lowerSlug && t.toLowerCase() !== lowerPassed
    );
  }

  // Check if created entry
  const createdIdx = state.createdEntries.findIndex((e) => e.id === current.id || e.slug === current.slug);
  if (createdIdx !== -1) {
    state.createdEntries[createdIdx] = updated;
  } else {
    state.updatedEntries[current.id] = {
      ...(state.updatedEntries[current.id] || {}),
      ...updates,
      status: finalStatus,
      publishedAt,
      updatedAt: now,
    };
  }

  writeStateToDisk(state);
  syncStoreFromDisk(true);

  return updated;
}

export function deleteMockContentEntry(idOrSlug: string): boolean {
  if (isImmuneSlug(idOrSlug)) {
    console.warn(`[ContentStore] Blocked deletion attempt on protected immune content: ${idOrSlug}`);
    return false;
  }

  const store = getContentEntriesStore();
  const found = store.find((e) => e.id === idOrSlug || e.slug === idOrSlug);
  if (found && (isImmuneSlug(found.id) || isImmuneSlug(found.slug))) {
    console.warn(`[ContentStore] Blocked deletion attempt on protected immune content: ${found.slug}`);
    return false;
  }

  const state = readStateFromDisk();
  const keysToDelete = [idOrSlug];
  if (found) {
    keysToDelete.push(found.id, found.slug);
  }

  for (const k of keysToDelete) {
    const kLower = k.toLowerCase();
    if (!state.deletedIds.some((d) => d.toLowerCase() === kLower)) {
      state.deletedIds.push(k);
    }
  }

  // Remove from trashed, created, updated
  const delSet = new Set(keysToDelete.map((k) => k.toLowerCase()));
  state.trashedIds = state.trashedIds.filter((t) => !delSet.has(t.toLowerCase()));
  state.createdEntries = state.createdEntries.filter(
    (e) => !delSet.has(e.id.toLowerCase()) && !delSet.has(e.slug.toLowerCase())
  );
  for (const k of Object.keys(state.updatedEntries)) {
    if (delSet.has(k.toLowerCase())) {
      delete state.updatedEntries[k];
    }
  }

  writeStateToDisk(state);
  syncStoreFromDisk(true);

  return true;
}

export function emptyMockTrash(contentType?: string): number {
  const normType = contentType === 'page' ? 'pages' : contentType === 'article' ? 'articles' : contentType;
  const store = getContentEntriesStore();
  const state = readStateFromDisk();

  const trashedSet = new Set(state.trashedIds.map((t) => t.toLowerCase()));
  const toDeleteEntries = store.filter((e) => {
    const isMatch = !normType || e.contentType === normType || (normType === 'articles' && e.contentType === 'article');
    const isTrashed = e.status === 'TRASH' || e.status === 'ARCHIVED' || trashedSet.has(e.id.toLowerCase()) || trashedSet.has(e.slug.toLowerCase());
    const isImmune = isImmuneSlug(e.id) || isImmuneSlug(e.slug);
    return isMatch && isTrashed && !isImmune;
  });

  for (const e of toDeleteEntries) {
    const lowerId = e.id.toLowerCase();
    const lowerSlug = e.slug.toLowerCase();
    if (!state.deletedIds.some((d) => d.toLowerCase() === lowerId)) {
      state.deletedIds.push(e.id);
    }
    if (!state.deletedIds.some((d) => d.toLowerCase() === lowerSlug)) {
      state.deletedIds.push(e.slug);
    }
  }

  const allDelSet = new Set(state.deletedIds.map((d) => d.toLowerCase()));
  state.trashedIds = state.trashedIds.filter((t) => !allDelSet.has(t.toLowerCase()));
  state.createdEntries = state.createdEntries.filter(
    (e) => !allDelSet.has(e.id.toLowerCase()) && !allDelSet.has(e.slug.toLowerCase())
  );
  for (const k of Object.keys(state.updatedEntries)) {
    if (allDelSet.has(k.toLowerCase())) {
      delete state.updatedEntries[k];
    }
  }

  writeStateToDisk(state);
  syncStoreFromDisk(true);

  return toDeleteEntries.length;
}

export function getDeletedOrTrashedIds(): { deleted: Set<string>; trashed: Set<string> } {
  const state = readStateFromDisk();
  return {
    deleted: new Set(state.deletedIds.map((s) => s.toLowerCase())),
    trashed: new Set(state.trashedIds.map((s) => s.toLowerCase())),
  };
}
