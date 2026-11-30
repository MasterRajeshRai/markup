export enum EntryStatus {
  PUBLISHED = 'PUBLISHED',
  DRAFT = 'DRAFT',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  SCHEDULED = 'SCHEDULED',
  ARCHIVED = 'ARCHIVED',
}

export enum MenuItemType {
  LINK = 'LINK',
  INTERNAL = 'INTERNAL',
  CONTENT_ENTRY = 'CONTENT_ENTRY',
  TAXONOMY_TERM = 'TAXONOMY_TERM',
  CUSTOM = 'CUSTOM',
}

export enum ApiKeyRole {
  READ_ONLY = 'READ_ONLY',
  READ_WRITE = 'READ_WRITE',
  ADMIN = 'ADMIN',
}

export enum ApiKeyEnvironment {
  DEVELOPMENT = 'DEVELOPMENT',
  STAGING = 'STAGING',
  PRODUCTION = 'PRODUCTION',
}

export enum ActorType {
  USER = 'USER',
  API_KEY = 'API_KEY',
  SYSTEM = 'SYSTEM',
}

export enum SettingCategory {
  GENERAL = 'GENERAL',
  SEO = 'SEO',
  MEDIA = 'MEDIA',
  SECURITY = 'SECURITY',
  EMAIL = 'EMAIL',
  LOCALIZATION = 'LOCALIZATION',
}

export enum JobStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role?: string;
  isActive: boolean;
  passwordHash?: string;
  userRoles?: any[];
  [key: string]: any;
}

export interface Site {
  id: string;
  name: string;
  slug?: string;
  domain?: string;
  url?: string;
  isDefault?: boolean;
  locales?: string[];
  defaultLocale?: string;
  settings?: any;
  [key: string]: any;
}

const inMemoryStore = new Map<string, any[]>();

const DEFAULT_CROP_PRESETS_DATA = [
  { id: 'cp_1', name: 'Thumbnail', slug: 'thumbnail', width: 300, height: 300, fit: 'cover', isDefault: true },
  { id: 'cp_2', name: 'Card', slug: 'card', width: 600, height: 400, fit: 'cover', isDefault: true },
  { id: 'cp_post', name: 'Post Cover', slug: 'post', width: 1200, height: 630, fit: 'cover', isDefault: true },
  { id: 'cp_3', name: 'Medium', slug: 'medium', width: 1200, height: 800, fit: 'cover', isDefault: true },
  { id: 'cp_4', name: 'Hero', slug: 'hero', width: 1920, height: 1080, fit: 'cover', isDefault: true },
  { id: 'cp_5', name: 'Social', slug: 'social', width: 1200, height: 630, fit: 'cover', isDefault: false },
  { id: 'cp_6', name: 'Square', slug: 'square', width: 800, height: 800, fit: 'cover', isDefault: false },
  { id: 'cp_7', name: 'Portrait', slug: 'portrait', width: 800, height: 1200, fit: 'cover', isDefault: false },
  { id: 'cp_8', name: 'Landscape', slug: 'landscape', width: 1600, height: 900, fit: 'cover', isDefault: false },
];

const DEFAULT_LOCALES = [
  { id: 'loc_1', siteId: 'site_acme_portal', code: 'en-US', name: 'English (US)', isDefault: true },
  { id: 'loc_2', siteId: 'site_acme_portal', code: 'es-ES', name: 'Spanish (ES)', isDefault: false },
  { id: 'loc_3', siteId: 'site_acme_portal', code: 'fr-FR', name: 'French (FR)', isDefault: false },
];

const DEFAULT_API_KEYS = [
  {
    id: 'key_live_default',
    name: 'Production Delivery Key',
    keyPrefix: 'cms_live_caadf19c',
    keyHash: 'dummy_hash',
    role: ApiKeyRole.READ_ONLY,
    environment: ApiKeyEnvironment.PRODUCTION,
    isActive: true,
    siteId: 'site_acme_portal',
  },
];

const INITIAL_USERS = [
  {
    id: 'usr_admin',
    email: 'admin@headless.io',
    name: 'Super Administrator',
    avatarUrl: null,
    isActive: true,
    passwordHash: 'pbkdf2-sha512$210000$762625e58e1fddd043688292465ad8f6$3ef66f7c95e1af1f7d3c66551304ef5d86fe3930ee879358a6c7adc96c6dc3aa8d6291ea232d90ac2f479f0bbdd423f023cebdb2c2d04ddf3675b8bc39f4b8cf',
    userRoles: [
      {
        role: {
          slug: 'super_admin',
          name: 'Super Administrator',
          rolePermissions: [{ permission: { action: '*' } }],
        },
      },
    ],
  },
  {
    id: 'usr_ankita_mishra',
    email: 'mediabirdmag@gmail.com',
    name: 'Ankita Mishra',
    avatarUrl: 'https://secure.gravatar.com/avatar/77cd1765b14dd4be47388e8199eca445402866cd25420def922d0022df749e33?s=96',
    isActive: true,
    passwordHash: 'pbkdf2-sha512$210000$a249d709675f20ae3e0a9ab161f344dc$02be82d754645cf6805f0a082a6c8555e43b71cbe9eef49911e0c9dca42dc2e560dbbc99b9c7dcd3573f3ef9de74db088d2531f3a0362588592e9360989eded9',
    userRoles: [
      {
        role: {
          slug: 'super_admin',
          name: 'Super Administrator',
          rolePermissions: [{ permission: { action: '*' } }],
        },
      },
    ],
  },
  {
    id: 'author_1',
    email: 'mediabirdmag@gmail.com',
    name: 'Ankita Mishra',
    avatarUrl: 'https://secure.gravatar.com/avatar/77cd1765b14dd4be47388e8199eca445402866cd25420def922d0022df749e33?s=96',
    isActive: true,
    bio: 'A monthly magazine with a team of enthusiastic writers spread throughout the country that believes in authenticity.',
    userRoles: [
      {
        role: {
          slug: 'super_admin',
          name: 'Super Administrator',
          rolePermissions: [{ permission: { action: '*' } }],
        },
      },
    ],
  },
  {
    id: 'author_2',
    email: 'mishra2698@gmail.com',
    name: 'Ashish Mishra',
    avatarUrl: 'https://secure.gravatar.com/avatar/ade1b58669d8755e4ea03a5c00fd749b?s=96',
    isActive: true,
    bio: 'Ashish Mishra is a committed attorney navigating legal intricacies by day, and a proficient blogger crafting perceptive narratives by night.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'author_3',
    email: 'bharadwajmishra@yahoo.co.in',
    name: 'Bharadwaj Mishra',
    avatarUrl: 'https://secure.gravatar.com/avatar/619bbf34ac1052165b807d00a7a5ac7c?s=96',
    isActive: true,
    bio: 'Bharadwaj Mishra, 1975 Odisha born, creative writer, poet, and essayist.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'author_5',
    email: 'tiasankita@gmail.com',
    name: 'Ankita Mishra',
    avatarUrl: 'https://secure.gravatar.com/avatar/8fc0d2a4b34a8164769c1ea599a8b845?s=96',
    isActive: true,
    bio: 'Journalist and content creator at Mediabird Magazine.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'author_7',
    email: 'techackmaster@gmail.com',
    name: 'Rajesh Rai',
    avatarUrl: 'https://secure.gravatar.com/avatar/aaace2e7b630508e206fade361d4075d?s=96',
    isActive: true,
    bio: 'Rajesh Rai is an Entrepreneur, Full-Stack Developer and Digital Marketer.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'author_145820',
    email: 'arvindy8687@gmail.com',
    name: 'Arvind Yadav',
    avatarUrl: 'https://secure.gravatar.com/avatar/2e0418108c5b6c2b553480f39bc23217?s=96',
    isActive: true,
    bio: 'Contributing writer for Media Bird Magazine.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'author_145979',
    email: 'paneridakshesh@gmail.com',
    name: 'Dakshesh Paneri',
    avatarUrl: 'https://secure.gravatar.com/avatar/1e2db1b220c4748c385b77a21bd2a861?s=96',
    isActive: true,
    bio: 'Contributing writer for Media Bird Magazine.',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'usr_editor',
    email: 'editor@headless.io',
    name: 'Marcus Vance (Lead Editor)',
    avatarUrl: null,
    isActive: true,
    passwordHash: 'pbkdf2-sha512$210000$4efeb8f79f5f40a0ab84e1fe7f8ec87f$2a87841ad4b0b205652eb08a163825ad5c21f34fd609771bfc70b456c3668eaf34b0885816754890aa78b8a6163b20c27a5f9c5c69cae54fff9914099b1a2876',
    userRoles: [
      {
        role: {
          slug: 'editor',
          name: 'Lead Editor',
          rolePermissions: [{ permission: { action: 'content.*' } }],
        },
      },
    ],
  },
  {
    id: 'usr_author',
    email: 'author@headless.io',
    name: 'Elena Rostova (Staff Author)',
    avatarUrl: null,
    isActive: true,
    passwordHash: 'pbkdf2-sha512$210000$76c578b2ab816f34b860807144cbf490$77056f046c31e3f58a57443b0b9c0c7baeb701f7b17237e99963064257ed83fcc7d5ac769a650379361c32627530c96dd740b0f8b479348bd7065027b674c667',
    userRoles: [
      {
        role: {
          slug: 'author',
          name: 'Staff Author',
          rolePermissions: [{ permission: { action: 'content.create' } }],
        },
      },
    ],
  },
  {
    id: 'usr_reviewer',
    email: 'reviewer@headless.io',
    name: 'David Kim (Fact Checker)',
    avatarUrl: null,
    isActive: true,
    passwordHash: 'pbkdf2-sha512$210000$e1d0151f33b22447c5e70e8ad135901f$c6a91cc9f1c59e7ed5cfa80cdc6616e79046c59ab1d60f763dea559ec1da42e5eacccfe65f4b3d6d2a59ba87f8bbcab829ee26ebdefed7fec9855b3bd1735a95',
    userRoles: [
      {
        role: {
          slug: 'reviewer',
          name: 'Fact Checker',
          rolePermissions: [{ permission: { action: 'content.read' } }],
        },
      },
    ],
  },
];
inMemoryStore.set('user', [...INITIAL_USERS]);

const createModelProxy = (name: string, defaultCount = 0): any => {
  if (!inMemoryStore.has(name)) {
    inMemoryStore.set(name, []);
  }

  return new Proxy(
    {} as any,
    {
      get(_target: any, prop: string) {
        if (prop === 'count') {
          return async (args?: any): Promise<number> => {
            if (name === 'contentEntry') {
              if (args?.where?.status === EntryStatus.PUBLISHED) return 611;
              if (args?.where?.status === EntryStatus.DRAFT) return 14;
              if (args?.where?.status === EntryStatus.SCHEDULED) return 4;
              return 629;
            }
            if (name === 'media') return 128;
            if (name === 'user') return 4;
            if (name === 'contentType') return 5;
            if (name === 'taxonomy') return 3;
            if (name === 'taxonomyTerm') return 24;
            return defaultCount;
          };
        }
        if (prop === 'findMany') {
          return async (args?: any): Promise<any[]> => {
            if (name === 'cropPreset') return DEFAULT_CROP_PRESETS_DATA;
            if (name === 'locale') return DEFAULT_LOCALES;
            if (name === 'apiKey') return DEFAULT_API_KEYS;
            if (name === 'taxonomy') {
              const items = inMemoryStore.get('taxonomy') || [];
              if (items.length === 0) {
                return [
                  {
                    id: 'tax_categories',
                    name: 'Categories',
                    slug: 'categories',
                    isHierarchical: true,
                    terms: [
                      { id: 'term_cat_19', name: 'Culture', slug: 'culture', _count: { entries: 267 } },
                      { id: 'term_cat_13', name: 'Leisure', slug: 'leisure', _count: { entries: 80 } },
                      { id: 'term_cat_15', name: 'Newscast', slug: 'newscast', _count: { entries: 164 } },
                      { id: 'term_cat_805', name: 'Technology', slug: 'technology', _count: { entries: 16 } },
                      { id: 'term_cat_16', name: 'Odyssey', slug: 'odyssey', _count: { entries: 59 } },
                      { id: 'term_cat_17', name: 'Rendezvous', slug: 'rendezvous', _count: { entries: 37 } },
                    ],
                  },
                ];
              }
              return items;
            }
            const items = inMemoryStore.get(name) || [];
            if (args?.where) {
              return items.filter((item: any) => {
                for (const [k, v] of Object.entries(args.where)) {
                  if (item[k] !== v) return false;
                }
                return true;
              });
            }
            return items;
          };
        }
        if (prop === 'findUnique' || prop === 'findFirst') {
          return async (args?: any): Promise<any> => {
            if (name === 'user') {
              const users = inMemoryStore.get('user') || [];
              if (args?.where?.email) {
                const found = users.find((u: any) => u.email === args.where.email);
                if (found) return found;
              }
              if (args?.where?.id) {
                const found = users.find((u: any) => u.id === args.where.id);
                if (found) return found;
              }
              return users[0] || null;
            }
            if (name === 'session') {
              const sessions = inMemoryStore.get('session') || [];
              let found = null;
              if (args?.where?.OR) {
                for (const cond of args.where.OR) {
                  if (cond.token) {
                    found = sessions.find((s: any) => s.token === cond.token || s.tokenHash === cond.token);
                    if (found) break;
                  }
                }
              } else if (args?.where?.token) {
                found = sessions.find((s: any) => s.token === args.where.token || s.tokenHash === args.where.token);
              } else if (args?.where?.id) {
                found = sessions.find((s: any) => s.id === args.where.id);
              }
              if (found) {
                const sessionCopy = { ...found };
                if (args?.include?.user) {
                  const users = inMemoryStore.get('user') || [];
                  sessionCopy.user = users.find((u: any) => u.id === found.userId) || users[0] || null;
                }
                return sessionCopy;
              }
              return null;
            }
            if (name === 'media') {
              const items = inMemoryStore.get('media') || [];
              let found = args?.where?.id ? items.find((i: any) => i.id === args.where.id) : items[0];
              if (found) {
                const copy = { ...found };
                if (args?.include?.mediaVariants) {
                  copy.mediaVariants = (inMemoryStore.get('mediaVariant') || []).filter((mv: any) => mv.mediaId === copy.id);
                }
                if (args?.include?.jobs) {
                  copy.jobs = (inMemoryStore.get('mediaProcessingJob') || []).filter((j: any) => j.mediaId === copy.id);
                }
                return copy;
              }
              return null;
            }
            if (name === 'site') {
              return {
                id: 'site_acme_portal',
                name: 'Media Bird Magazine',
                slug: args?.where?.slug || 'acme-portal',
                domain: 'mediabirdmag.com',
                url: 'http://localhost:3001',
                isDefault: true,
                locales: ['en-US', 'es-ES', 'fr-FR'],
                defaultLocale: 'en-US',
                settings: {},
                branding: {},
              };
            }
            if (name === 'contentType') {
              return {
                id: 'ct_articles',
                name: 'Articles',
                slug: 'articles',
                fields: [
                  { id: 'fld_title', name: 'Title', key: 'title', type: 'TEXT', required: true },
                  { id: 'fld_slug', name: 'Slug', key: 'slug', type: 'SLUG', required: true },
                  { id: 'fld_summary', name: 'Summary', key: 'summary', type: 'TEXT', required: false },
                  { id: 'fld_body', name: 'Body', key: 'body', type: 'RICH_TEXT', required: true },
                ],
                _count: { entries: 611 },
              };
            }
            if (name === 'taxonomy') {
              return {
                id: 'tax_categories',
                name: 'Categories',
                slug: 'categories',
                isHierarchical: true,
                terms: [
                  { id: 'term_cat_19', name: 'Culture', slug: 'culture', _count: { entries: 267 } },
                  { id: 'term_cat_13', name: 'Leisure', slug: 'leisure', _count: { entries: 80 } },
                  { id: 'term_cat_15', name: 'Newscast', slug: 'newscast', _count: { entries: 164 } },
                  { id: 'term_cat_805', name: 'Technology', slug: 'technology', _count: { entries: 16 } },
                  { id: 'term_cat_16', name: 'Odyssey', slug: 'odyssey', _count: { entries: 59 } },
                  { id: 'term_cat_17', name: 'Rendezvous', slug: 'rendezvous', _count: { entries: 37 } },
                ],
              };
            }
            if (name === 'menu') {
              return {
                id: 'menu_main',
                name: 'Main Navigation',
                slug: 'main-navigation',
                items: [
                  { id: 'm1', label: 'Home', url: '/' },
                  { id: 'm2', label: 'Technology', url: '/category/technology' },
                  { id: 'm3', label: 'Leisure', url: '/category/leisure' },
                  { id: 'm4', label: 'Business', url: '/category/business' },
                ],
              };
            }
            if (name === 'workflow') {
              return {
                id: 'wf_default',
                name: 'Standard Editorial Workflow',
                isDefault: true,
                states: [
                  { id: 'ws_draft', name: 'Draft', slug: 'draft' },
                  { id: 'ws_in_review', name: 'In Review', slug: 'in_review' },
                  { id: 'ws_approved', name: 'Approved', slug: 'approved' },
                  { id: 'ws_published', name: 'Published', slug: 'published' },
                  { id: 'ws_archived', name: 'Archived', slug: 'archived' },
                ],
              };
            }
            const items = inMemoryStore.get(name) || [];
            if (args?.where) {
              if (args.where.id) {
                return items.find((i: any) => i.id === args.where.id) || null;
              }
              if (args.where.slug) {
                return items.find((i: any) => i.slug === args.where.slug) || null;
              }
              if (args.where.email) {
                return items.find((i: any) => i.email === args.where.email) || null;
              }
              const found = items.find((item: any) => {
                for (const [k, v] of Object.entries(args.where)) {
                  if (v !== undefined && item[k] !== v) return false;
                }
                return true;
              });
              return found || null;
            }
            return items[0] || null;
          };
        }
        if (prop === 'create' || prop === 'upsert') {
          return async (args?: any): Promise<any> => {
            const data = args?.data || args?.create || {};
            const now = new Date();
            const record = {
              id: data.id || `mock_${name}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              createdAt: data.createdAt || now,
              updatedAt: data.updatedAt || now,
              ...data,
            };
            const list = inMemoryStore.get(name) || [];
            list.push(record);
            inMemoryStore.set(name, list);
            return record;
          };
        }
        if (prop === 'update') {
          return async (args?: any): Promise<any> => {
            const data = args?.data || args?.update || {};
            const list = inMemoryStore.get(name) || [];
            let record = null;
            if (args?.where?.id) {
              record = list.find((i: any) => i.id === args.where.id);
            } else if (args?.where?.email) {
              record = list.find((i: any) => i.email === args.where.email);
            }
            if (record) {
              Object.assign(record, data);
              record.updatedAt = new Date();
            } else {
              record = {
                id: args?.where?.id || `mock_${name}_${Date.now()}`,
                createdAt: new Date(),
                updatedAt: new Date(),
                ...args?.where,
                ...data,
              };
              list.push(record);
              inMemoryStore.set(name, list);
            }
            return record;
          };
        }
        if (prop === 'updateMany') {
          return async (args?: any): Promise<any> => {
            const data = args?.data || {};
            const list = inMemoryStore.get(name) || [];
            let count = 0;
            const ids = args?.where?.id?.in || (args?.where?.id ? [args.where.id] : null);
            for (const item of list) {
              if (ids && !ids.includes(item.id)) continue;
              if (args?.where?.status && item.status !== args.where.status) continue;
              Object.assign(item, data);
              item.updatedAt = new Date();
              count++;
            }
            return { count };
          };
        }
        if (prop === 'delete' || prop === 'deleteMany') {
          return async (args?: any): Promise<any> => {
            let list = inMemoryStore.get(name) || [];
            const ids = args?.where?.id?.in;
            if (ids && Array.isArray(ids)) {
              list = list.filter((i: any) => !ids.includes(i.id));
              inMemoryStore.set(name, list);
              return { count: ids.length };
            }
            if (args?.where?.id) {
              list = list.filter((i: any) => i.id !== args.where.id);
              inMemoryStore.set(name, list);
            } else if (args?.where?.userId) {
              list = list.filter((i: any) => i.userId !== args.where.userId);
              inMemoryStore.set(name, list);
            } else if (args?.where?.token) {
              list = list.filter((i: any) => i.token !== args.where.token && i.tokenHash !== args.where.token);
              inMemoryStore.set(name, list);
            }
            return { count: 1 };
          };
        }
        return async (): Promise<any> => null;
      },
    }
  );
};

import { PrismaClient as RealPrismaClient } from '@prisma/client';

export class MockPrismaClient {
  [key: string]: any;
  contentEntry: any = createModelProxy('contentEntry', 611);
  contentType: any = createModelProxy('contentType', 5);
  media: any = createModelProxy('media', 128);
  user: any = createModelProxy('user', 4);
  session: any = createModelProxy('session', 1);
  accountLockout: any = createModelProxy('accountLockout', 0);
  taxonomy: any = createModelProxy('taxonomy', 3);
  taxonomyTerm: any = createModelProxy('taxonomyTerm', 24);
  setting: any = createModelProxy('setting', 10);
  auditLog: any = createModelProxy('auditLog', 50);
  apiKey: any = createModelProxy('apiKey', 2);
  redirect: any = createModelProxy('redirect', 12);
  comment: any = createModelProxy('comment', 38);
  newsletterSubscriber: any = createModelProxy('newsletterSubscriber', 420);
  site: any = createModelProxy('site', 1);
  webhook: any = createModelProxy('webhook', 0);
  webhookDelivery: any = createModelProxy('webhookDelivery', 0);
  fashionProduct: any = createModelProxy('fashionProduct', 24);
  productVariation: any = createModelProxy('productVariation', 48);
  fashionCategory: any = createModelProxy('fashionCategory', 19);
  fashionCollection: any = createModelProxy('fashionCollection', 10);
  amazonMarketplace: any = createModelProxy('amazonMarketplace', 4);
  amazonIntegration: any = createModelProxy('amazonIntegration', 1);
  amazonSyncJob: any = createModelProxy('amazonSyncJob', 5);
  amazonSyncLog: any = createModelProxy('amazonSyncLog', 20);
  affiliateClick: any = createModelProxy('affiliateClick', 150);
  fashionUpload: any = createModelProxy('fashionUpload', 12);
  virtualTryOnJob: any = createModelProxy('virtualTryOnJob', 25);
  savedLook: any = createModelProxy('savedLook', 8);
  favouriteProduct: any = createModelProxy('favouriteProduct', 30);
  aIProviderConfiguration: any = createModelProxy('aIProviderConfiguration', 5);
  fashionAnalyticsEvent: any = createModelProxy('fashionAnalyticsEvent', 1200);
  fashionModerationRecord: any = createModelProxy('fashionModerationRecord', 2);

  $connect = async (): Promise<void> => {};
  $disconnect = async (): Promise<void> => {};
  $transaction = async (fn: any): Promise<any> => {
    if (typeof fn === 'function') return fn(this);
    if (Array.isArray(fn)) return Promise.all(fn);
    return null;
  };
  $queryRaw = async (): Promise<any[]> => [];
  $executeRaw = async (): Promise<number> => 0;
}

const globalForPrisma = globalThis as unknown as {
  prisma: any;
  realPrismaClient: RealPrismaClient | undefined;
  mockPrismaClient: MockPrismaClient | undefined;
};

export function getMockPrismaClient(): MockPrismaClient {
  if (!globalForPrisma.mockPrismaClient) {
    globalForPrisma.mockPrismaClient = new MockPrismaClient();
  }
  return globalForPrisma.mockPrismaClient;
}

export function getDatabaseClient(): any {
  if (process.env.DATABASE_URL) {
    if (!globalForPrisma.realPrismaClient) {
      try {
        globalForPrisma.realPrismaClient = new RealPrismaClient({
          log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
        });
        console.log('🔌 [Headless Database] Connected to PostgreSQL via Prisma Client');
      } catch (err) {
        console.warn('⚠️ [Headless Database] Failed to initialize real PrismaClient, using fallback store:', err);
        return getMockPrismaClient();
      }
    }
    return globalForPrisma.realPrismaClient;
  }
  return getMockPrismaClient();
}

export class PrismaClient {
  [key: string]: any;
  constructor(options?: any) {
    if (process.env.DATABASE_URL) {
      try {
        return new RealPrismaClient(options);
      } catch {
        return getMockPrismaClient();
      }
    }
    return getMockPrismaClient();
  }
}

export const prisma: any = globalForPrisma.prisma || new Proxy({}, {
  get(_target: any, prop: string | symbol) {
    if (prop === 'then') return undefined;

    const client = getDatabaseClient();

    if (typeof prop === 'string' && prop in client) {
      const val = client[prop];
      if (typeof val === 'function') {
        return val.bind(client);
      }
      return val;
    }

    if (typeof prop === 'symbol') {
      return (client as any)[prop];
    }

    const mock = getMockPrismaClient();
    if (typeof prop === 'string' && prop in mock) {
      const val = (mock as any)[prop];
      if (typeof val === 'function') {
        return val.bind(mock);
      }
      return val;
    }

    return createModelProxy(String(prop), 0);
  }
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export { RealPrismaClient };
export { Prisma } from '@prisma/client';
