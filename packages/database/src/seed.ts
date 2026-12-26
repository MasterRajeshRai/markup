import fs from 'fs';
import path from 'path';
import { PrismaClient, EntryStatus, ApiKeyRole, ApiKeyEnvironment, SettingCategory } from '@prisma/client';
import {
  hashPassword,
  hashStringSha256,
  generateApiKey,
  PERMISSIONS,
  DEFAULT_ROLES,
} from '@headless/core';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Enterprise Headless CMS database seed...');

  // 1. Seed Permissions
  console.log('  -> Seeding granular permissions...');
  for (const [key, action] of Object.entries(PERMISSIONS)) {
    const [module] = action.split('.');
    await prisma.permission.upsert({
      where: { action },
      update: {},
      create: {
        action,
        description: `Permission to execute ${action}`,
        module: module || 'general',
      },
    });
  }

  // 2. Seed Default Roles and RolePermissions
  console.log('  -> Seeding default roles & role permissions...');
  for (const roleDef of DEFAULT_ROLES) {
    const role = await prisma.role.upsert({
      where: { slug: roleDef.slug },
      update: {
        name: roleDef.name,
        description: roleDef.description,
      },
      create: {
        name: roleDef.name,
        slug: roleDef.slug,
        description: roleDef.description,
        isSystem: roleDef.isSystem,
      },
    });

    // Assign permissions to role
    for (const permAction of roleDef.permissions) {
      const perm = await prisma.permission.findUnique({ where: { action: permAction } });
      if (perm) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: perm.id,
            },
          },
          update: {},
          create: {
            roleId: role.id,
            permissionId: perm.id,
          },
        });
      }
    }
  }

  // 3. Seed Users
  console.log('  -> Seeding default administrative & editorial users...');
  const defaultPasswordHash = await hashPassword(process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMeImmediately123!');

  const usersData = [
    {
      email: 'admin@headless.io',
      name: 'Super Administrator',
      roleSlug: 'super_admin',
    },
    {
      email: 'editor@headless.io',
      name: 'Content Editor',
      roleSlug: 'editor',
    },
    {
      email: 'author@headless.io',
      name: 'Staff Author',
      roleSlug: 'author',
    },
    {
      email: 'reviewer@headless.io',
      name: 'Chief Reviewer',
      roleSlug: 'reviewer',
    },
    {
      id: 'author_team_mediabird',
      email: 'team@mediabirdmag.com',
      name: 'Team Mediabird Magazine',
      avatarUrl: 'https://media.mediabirdmag.com/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png',
      roleSlug: 'author',
    },
    {
      id: 'author_1',
      email: 'mediabirdmag@gmail.com',
      name: 'Ankita Mishra',
      avatarUrl: 'https://secure.gravatar.com/avatar/77cd1765b14dd4be47388e8199eca445402866cd25420def922d0022df749e33?s=96',
      roleSlug: 'super_admin',
    },
    {
      id: 'author_2',
      email: 'mishra2698@gmail.com',
      name: 'Ashish Mishra',
      avatarUrl: 'https://secure.gravatar.com/avatar/ade1b58669d8755e4ea03a5c00fd749b?s=96',
      roleSlug: 'author',
    },
    {
      id: 'author_3',
      email: 'bharadwajmishra@yahoo.co.in',
      name: 'Bharadwaj Mishra',
      avatarUrl: 'https://secure.gravatar.com/avatar/619bbf34ac1052165b807d00a7a5ac7c?s=96',
      roleSlug: 'author',
    },
    {
      id: 'author_5',
      email: 'tiasankita@gmail.com',
      name: 'Ankita Mishra',
      avatarUrl: 'https://secure.gravatar.com/avatar/8fc0d2a4b34a8164769c1ea599a8b845?s=96',
      roleSlug: 'author',
    },
    {
      id: 'author_7',
      email: 'techackmaster@gmail.com',
      name: 'Rajesh Rai',
      avatarUrl: 'https://secure.gravatar.com/avatar/aaace2e7b630508e206fade361d4075d?s=96',
      roleSlug: 'author',
    },
    {
      id: 'author_145820',
      email: 'arvindy8687@gmail.com',
      name: 'Arvind Yadav',
      avatarUrl: 'https://secure.gravatar.com/avatar/2e0418108c5b6c2b553480f39bc23217?s=96',
      roleSlug: 'author',
    },
    {
      id: 'author_145979',
      email: 'paneridakshesh@gmail.com',
      name: 'Dakshesh Paneri',
      avatarUrl: 'https://secure.gravatar.com/avatar/1e2db1b220c4748c385b77a21bd2a861?s=96',
      roleSlug: 'author',
    },
  ];

  const userMap = new Map<string, string>();

  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, avatarUrl: (u as any).avatarUrl },
      create: {
        ...((u as any).id ? { id: (u as any).id } : {}),
        email: u.email,
        name: u.name,
        avatarUrl: (u as any).avatarUrl || null,
        passwordHash: defaultPasswordHash,
        isActive: true,
        isEmailVerified: true,
      },
    });
    userMap.set(u.email, user.id);
    if ((u as any).id) {
      userMap.set((u as any).id, user.id);
    }

    const role = await prisma.role.findUnique({ where: { slug: u.roleSlug } });
    if (role) {
      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId: user.id,
            roleId: role.id,
          },
        },
        update: {},
        create: {
          userId: user.id,
          roleId: role.id,
        },
      });
    }
  }

  const adminUserId = userMap.get('admin@headless.io') || userMap.get('mediabirdmag@gmail.com')!;

  // Common function to setup site content types, taxonomies, workflows, crop presets
  async function setupSiteBase(site: any) {
    // Seed Locales
    const locales = [
      { code: 'en-US', name: 'English (US)', isDefault: true },
      { code: 'es-ES', name: 'Español (ES)', isDefault: false },
      { code: 'fr-FR', name: 'Français (FR)', isDefault: false },
    ];
    for (const loc of locales) {
      await prisma.locale.upsert({
        where: { siteId_code: { siteId: site.id, code: loc.code } },
        update: { name: loc.name, isDefault: loc.isDefault },
        create: { siteId: site.id, code: loc.code, name: loc.name, isDefault: loc.isDefault },
      });
    }

    // Content Types
    const pageType = await prisma.contentType.upsert({
      where: { siteId_slug: { siteId: site.id, slug: 'pages' } },
      update: { name: 'Pages', description: 'Dynamic visual landing and content pages' },
      create: {
        siteId: site.id,
        name: 'Pages',
        slug: 'pages',
        description: 'Dynamic visual landing and content pages',
        icon: 'Layout',
        isSingle: false,
        isPublishable: true,
        hasDrafts: true,
        hasRevisions: true,
        seoConfig: { defaultRobots: 'index, follow' },
      },
    });

    const pageFields = [
      { name: 'Summary Excerpt', apiId: 'excerpt', type: 'longtext', isRequired: false, order: 1 },
      { name: 'Template Style', apiId: 'template', type: 'select', isRequired: false, order: 2, options: { options: ['default', 'landing', 'full-width', 'minimal'] } },
      { name: 'Featured Banner Image', apiId: 'featured_image', type: 'media', isRequired: false, order: 3 },
    ];

    for (const f of pageFields) {
      await prisma.contentField.upsert({
        where: { contentTypeId_apiId: { contentTypeId: pageType.id, apiId: f.apiId } },
        update: f,
        create: { contentTypeId: pageType.id, ...f },
      });
    }

    const articleType = await prisma.contentType.upsert({
      where: { siteId_slug: { siteId: site.id, slug: 'articles' } },
      update: { name: 'Articles', description: 'News, blog posts, and technical articles' },
      create: {
        siteId: site.id,
        name: 'Articles',
        slug: 'articles',
        description: 'News, blog posts, and technical articles',
        icon: 'BookOpen',
        isSingle: false,
        isPublishable: true,
        hasDrafts: true,
        hasRevisions: true,
      },
    });

    const articleFields = [
      { name: 'Summary', apiId: 'summary', type: 'longtext', isRequired: true, order: 1 },
      { name: 'Author Byline', apiId: 'byline', type: 'text', isRequired: false, order: 2 },
      { name: 'Read Time (Minutes)', apiId: 'read_time', type: 'number', isRequired: false, order: 3 },
      { name: 'Is Featured Story', apiId: 'is_featured', type: 'boolean', isRequired: false, order: 4 },
      { name: 'Primary Category', apiId: 'category', type: 'text', isRequired: false, order: 5 },
    ];

    for (const f of articleFields) {
      await prisma.contentField.upsert({
        where: { contentTypeId_apiId: { contentTypeId: articleType.id, apiId: f.apiId } },
        update: f,
        create: { contentTypeId: articleType.id, ...f },
      });
    }

    const categoryTax = await prisma.taxonomy.upsert({
      where: { siteId_slug: { siteId: site.id, slug: 'categories' } },
      update: { name: 'Categories', isHierarchical: true },
      create: {
        siteId: site.id,
        name: 'Categories',
        slug: 'categories',
        description: 'Main editorial topics and classifications',
        isHierarchical: true,
        appliesTo: ['articles', 'pages'],
      },
    });

    const defaultWorkflow = await prisma.workflow.upsert({
      where: { siteId_slug: { siteId: site.id, slug: 'editorial-workflow' } },
      update: { name: 'Standard Editorial Workflow' },
      create: {
        siteId: site.id,
        name: 'Standard Editorial Workflow',
        slug: 'editorial-workflow',
        description: 'Standard 4-tier editorial workflow for high-governance publishing',
        isDefault: true,
        contentTypeIds: [pageType.id, articleType.id],
      },
    });

    const states = [
      { name: 'Draft', slug: 'draft', color: '#64748b', isInitial: true, isPublished: false, order: 1 },
      { name: 'In Review', slug: 'in_review', color: '#f59e0b', isInitial: false, isPublished: false, order: 2 },
      { name: 'Approved', slug: 'approved', color: '#3b82f6', isInitial: false, isPublished: false, order: 3 },
      { name: 'Published', slug: 'published', color: '#10b981', isInitial: false, isPublished: true, order: 4 },
      { name: 'Archived', slug: 'archived', color: '#ef4444', isInitial: false, isArchived: true, order: 5 },
    ];

    for (const st of states) {
      await prisma.workflowState.upsert({
        where: { workflowId_slug: { workflowId: defaultWorkflow.id, slug: st.slug } },
        update: st,
        create: { workflowId: defaultWorkflow.id, ...st },
      });
    }

    const defaultPresets = [
      { name: 'Thumbnail', slug: 'thumbnail', width: 300, height: 300, fit: 'cover', isDefault: true },
      { name: 'Card', slug: 'card', width: 600, height: 400, fit: 'cover', isDefault: true },
      { name: 'Post Cover', slug: 'post', width: 1200, height: 630, fit: 'cover', isDefault: true },
      { name: 'Medium', slug: 'medium', width: 1200, height: 800, fit: 'cover', isDefault: true },
      { name: 'Hero', slug: 'hero', width: 1920, height: 1080, fit: 'cover', isDefault: true },
      { name: 'Social', slug: 'social', width: 1200, height: 630, fit: 'cover', isDefault: false },
      { name: 'Square', slug: 'square', width: 800, height: 800, fit: 'cover', isDefault: false },
      { name: 'Portrait', slug: 'portrait', width: 800, height: 1200, fit: 'cover', isDefault: false },
      { name: 'Landscape', slug: 'landscape', width: 1600, height: 900, fit: 'cover', isDefault: false },
    ];

    for (const preset of defaultPresets) {
      await prisma.cropPreset.upsert({
        where: { siteId_slug: { siteId: site.id, slug: preset.slug } },
        update: preset,
        create: { siteId: site.id, ...preset },
      });
    }

    return { pageType, articleType, categoryTax };
  }

  // 4. Seed MediaBird Magazine Site (Primary Production Site)
  console.log('  -> Seeding MediaBird Magazine primary site...');
  const mediabirdSite = await prisma.site.upsert({
    where: { slug: 'mediabird' },
    update: {
      name: 'MediaBird Magazine',
      domain: 'www.mediabirdmag.com',
      defaultLocale: 'en-US',
      isDefault: true,
      branding: {
        logoText: 'MediaBird Magazine',
        primaryColor: '#e11d48',
        accentColor: '#f43f5e',
      },
      settings: {
        siteUrl: 'https://www.mediabirdmag.com',
        adminUrl: 'https://api.mediabirdmag.com/app',
        mediaUrl: 'https://media.mediabirdmag.com',
        timezone: 'Asia/Kolkata',
        dateFormat: 'MMMM D, YYYY',
      },
    },
    create: {
      name: 'MediaBird Magazine',
      slug: 'mediabird',
      domain: 'www.mediabirdmag.com',
      defaultLocale: 'en-US',
      isDefault: true,
      branding: {
        logoText: 'MediaBird Magazine',
        primaryColor: '#e11d48',
        accentColor: '#f43f5e',
      },
      settings: {
        siteUrl: 'https://www.mediabirdmag.com',
        adminUrl: 'https://api.mediabirdmag.com/app',
        mediaUrl: 'https://media.mediabirdmag.com',
        timezone: 'Asia/Kolkata',
        dateFormat: 'MMMM D, YYYY',
      },
    },
  });

  const mbModels = await setupSiteBase(mediabirdSite);

  // Seed MediaBird API Key (Production Delivery Key)
  const mbApiKeyRaw = 'cms_live_caadf19cfe32247af2e4bf793e445c135990f319b9398a99';
  const mbApiKeyHash = hashStringSha256(mbApiKeyRaw);
  await prisma.apiKey.upsert({
    where: { keyHash: mbApiKeyHash },
    update: {
      siteId: mediabirdSite.id,
      role: ApiKeyRole.READ_ONLY,
      isActive: true,
    },
    create: {
      siteId: mediabirdSite.id,
      name: 'MediaBird Production Delivery Key',
      keyPrefix: 'cms_live_caadf19c',
      keyHash: mbApiKeyHash,
      role: ApiKeyRole.READ_ONLY,
      scopes: ['content:read', 'media:read', 'navigation:read', 'taxonomies:read'],
      environment: ApiKeyEnvironment.PRODUCTION,
      createdById: adminUserId,
    },
  });

  // Seed MediaBird Settings
  const mbSettings = [
    { key: 'site_title', value: 'MediaBird Magazine', category: SettingCategory.GENERAL, isPublic: true },
    { key: 'site_tagline', value: 'Voices, Culture, and Modern Perspective', category: SettingCategory.GENERAL, isPublic: true },
    { key: 'meta_description', value: 'MediaBird Magazine delivers long-form stories, investigative pieces, and reviews.', category: SettingCategory.SEO, isPublic: true },
    { key: 'media_storage', value: 'cloudflare_r2', category: SettingCategory.MEDIA, isPublic: true },
    { key: 'r2_public_url', value: 'https://media.mediabirdmag.com', category: SettingCategory.MEDIA, isPublic: true },
  ];
  for (const s of mbSettings) {
    await prisma.setting.upsert({
      where: { siteId_key: { siteId: mediabirdSite.id, key: s.key } },
      update: { value: s.value, category: s.category, isPublic: s.isPublic },
      create: { siteId: mediabirdSite.id, key: s.key, value: s.value, category: s.category, isPublic: s.isPublic },
    });
  }

  // 5. Seed Snapshot Data for MediaBird (611 Articles + 17 Pages)
  const snapshotCandidates = [
    path.resolve(__dirname, '../../../apps/admin/src/data/articles-snapshot.json'),
    path.resolve(process.cwd(), 'apps/admin/src/data/articles-snapshot.json'),
    path.resolve(process.cwd(), 'data/articles-snapshot.json'),
  ];
  const snapshotPath = snapshotCandidates.find((p) => fs.existsSync(p));

  if (snapshotPath) {
    console.log(`  -> Loading articles snapshot from ${snapshotPath}...`);
    try {
      const bundle = JSON.parse(fs.readFileSync(snapshotPath, 'utf8'));

      // 5A. Categories
      const termMap = new Map<string, string>();
      if (Array.isArray(bundle.categories)) {
        console.log(`  -> Seeding ${bundle.categories.length} categories for MediaBird...`);
        for (const cat of bundle.categories) {
          const term = await prisma.taxonomyTerm.upsert({
            where: { taxonomyId_slug: { taxonomyId: mbModels.categoryTax.id, slug: cat.slug } },
            update: { name: cat.name },
            create: { taxonomyId: mbModels.categoryTax.id, name: cat.name, slug: cat.slug },
          });
          termMap.set(cat.slug, term.id);
        }
      }

      // 5B. Institutional Pages (17 pages)
      if (Array.isArray(bundle.pages)) {
        console.log(`  -> Importing ${bundle.pages.length} institutional pages into PostgreSQL...`);
        for (const pg of bundle.pages) {
          await prisma.contentEntry.upsert({
            where: {
              siteId_contentTypeId_slug_locale: {
                siteId: mediabirdSite.id,
                contentTypeId: mbModels.pageType.id,
                slug: pg.slug,
                locale: 'en-US',
              },
            },
            update: {
              title: pg.title,
              status: EntryStatus.PUBLISHED,
              data: { content: pg.content },
              blocks: [{ type: 'html', data: { html: pg.content } }],
              seo: { title: pg.title },
              publishedAt: pg.date ? new Date(pg.date) : new Date(),
            },
            create: {
              siteId: mediabirdSite.id,
              contentTypeId: mbModels.pageType.id,
              slug: pg.slug,
              title: pg.title,
              locale: 'en-US',
              status: EntryStatus.PUBLISHED,
              authorId: adminUserId,
              data: { content: pg.content },
              blocks: [{ type: 'html', data: { html: pg.content } }],
              seo: { title: pg.title },
              publishedAt: pg.date ? new Date(pg.date) : new Date(),
            },
          });
        }
      }

      // 5C. Articles (611 articles)
      if (Array.isArray(bundle.articles)) {
        console.log(`  -> Importing ${bundle.articles.length} articles into PostgreSQL...`);
        const chunkSize = 50;
        for (let i = 0; i < bundle.articles.length; i += chunkSize) {
          const chunk = bundle.articles.slice(i, i + chunkSize);
          for (const art of chunk) {
            const authorId = (art.authorId && userMap.has(art.authorId)) ? userMap.get(art.authorId)! : adminUserId;
            const entry = await prisma.contentEntry.upsert({
              where: {
                siteId_contentTypeId_slug_locale: {
                  siteId: mediabirdSite.id,
                  contentTypeId: mbModels.articleType.id,
                  slug: art.slug,
                  locale: art.locale || 'en-US',
                },
              },
              update: {
                title: art.title,
                status: EntryStatus.PUBLISHED,
                data: art.data || {},
                blocks: art.blocks || [],
                seo: art.seo || {},
                publishedAt: art.publishedAt ? new Date(art.publishedAt) : new Date(),
              },
              create: {
                siteId: mediabirdSite.id,
                contentTypeId: mbModels.articleType.id,
                slug: art.slug,
                title: art.title,
                locale: art.locale || 'en-US',
                status: EntryStatus.PUBLISHED,
                authorId,
                data: art.data || {},
                blocks: art.blocks || [],
                seo: art.seo || {},
                publishedAt: art.publishedAt ? new Date(art.publishedAt) : new Date(),
              },
            });

            // Connect taxonomy term if available
            if (Array.isArray(art.taxonomies) && art.taxonomies.length > 0) {
              const termSlug = art.taxonomies[0].slug;
              const termId = termMap.get(termSlug);
              if (termId) {
                await prisma.entryTaxonomyTerm.upsert({
                  where: {
                    entryId_termId: {
                      entryId: entry.id,
                      termId,
                    },
                  },
                  update: {},
                  create: {
                    entryId: entry.id,
                    termId,
                  },
                });
              }
            }
          }
          console.log(`    ✓ Progress: ${Math.min(i + chunkSize, bundle.articles.length)} / ${bundle.articles.length} articles imported...`);
        }
      }
    } catch (err: any) {
      console.warn('⚠️ Error while importing snapshot data:', err.message);
    }
  }

  // 5D. Seed Week-1 US Evergreen Drafts (77 Articles: 11 Topics x 7 Days)
  // Saved strictly as DRAFT on initial create, with `update: {}` so existing/edited/published articles are NEVER overwritten.
  const evergreenCandidates = [
    path.resolve(__dirname, './data/evergreen-week1.json'),
    path.resolve(process.cwd(), 'packages/database/src/data/evergreen-week1.json'),
    path.resolve(process.cwd(), 'apps/admin/src/data/evergreen-week1.json'),
  ];
  const evergreenPath = evergreenCandidates.find((p) => fs.existsSync(p));

  if (evergreenPath) {
    console.log(`  -> Syncing Week-1 Evergreen Drafts from ${evergreenPath}...`);
    try {
      const evBundle = JSON.parse(fs.readFileSync(evergreenPath, 'utf8'));
      const evArticles = Array.isArray(evBundle.articles) ? evBundle.articles : [];
      const teamAuthorId = userMap.get('author_team_mediabird') || adminUserId;

      for (const art of evArticles) {
        const existing = await prisma.contentEntry.findUnique({
          where: {
            siteId_contentTypeId_slug_locale: {
              siteId: mediabirdSite.id,
              contentTypeId: mbModels.articleType.id,
              slug: art.slug,
              locale: art.locale || 'en-US',
            },
          },
          select: { id: true, status: true, blocks: true },
        });

        let entry: { id: string };
        if (!existing) {
          entry = await prisma.contentEntry.create({
            data: {
              siteId: mediabirdSite.id,
              contentTypeId: mbModels.articleType.id,
              slug: art.slug,
              title: art.title,
              locale: art.locale || 'en-US',
              status: EntryStatus.DRAFT,
              authorId: teamAuthorId,
              data: art.data || {},
              blocks: art.blocks || [],
              seo: art.seo || {},
              publishedAt: null,
            },
            select: { id: true },
          });
        } else {
          // If still an untouched DRAFT with legacy single HTML block, upgrade blocks & SEO cleanly
          const isLegacySingleHtml =
            existing.status === EntryStatus.DRAFT &&
            Array.isArray(existing.blocks) &&
            existing.blocks.length <= 1 &&
            ((existing.blocks[0] as any)?.type === 'html' || existing.blocks.length === 0);

          if (isLegacySingleHtml) {
            await prisma.contentEntry.update({
              where: { id: existing.id },
              data: {
                blocks: art.blocks || [],
                seo: art.seo || {},
              },
            });
          }
          entry = { id: existing.id };
        }

        const catSlug = art.categorySlug || art.taxonomies?.[0]?.slug;
        if (catSlug) {
          const term = await prisma.taxonomyTerm.findUnique({
            where: { taxonomyId_slug: { taxonomyId: mbModels.categoryTax.id, slug: catSlug } },
            select: { id: true },
          });
          if (term?.id) {
            await prisma.entryTaxonomyTerm.upsert({
              where: {
                entryId_termId: {
                  entryId: entry.id,
                  termId: term.id,
                },
              },
              update: {},
              create: {
                entryId: entry.id,
                termId: term.id,
              },
            });
          }
        }
      }
      console.log(`    ✓ Synced ${evArticles.length} Week-1 Evergreen Drafts (update: {} preserves all existing/published articles).`);
    } catch (err: any) {
      console.warn('⚠️ Error while syncing evergreen drafts:', err.message);
    }
  }

  // 6. Seed Acme Portal (Secondary Demo / Test Site)
  console.log('  -> Seeding Acme Portal test & verification site...');
  const acmeSite = await prisma.site.upsert({
    where: { slug: 'acme-portal' },
    update: {
      name: 'Acme Digital Portal',
      domain: 'localhost:3000',
      defaultLocale: 'en-US',
      isDefault: false,
    },
    create: {
      name: 'Acme Digital Portal',
      slug: 'acme-portal',
      domain: 'localhost:3000',
      defaultLocale: 'en-US',
      isDefault: false,
      branding: {
        logoText: 'ACME CMS',
        primaryColor: '#2563eb',
        accentColor: '#10b981',
      },
      settings: {
        timezone: 'UTC',
        dateFormat: 'YYYY-MM-DD',
      },
    },
  });

  const acmeModels = await setupSiteBase(acmeSite);

  // Acme demo articles
  const demoTerms = [
    { name: 'Architecture', slug: 'architecture' },
    { name: 'Engineering', slug: 'engineering' },
    { name: 'Product Guides', slug: 'product-guides' },
    { name: 'Cloud & API', slug: 'cloud-api' },
  ];

  for (const t of demoTerms) {
    await prisma.taxonomyTerm.upsert({
      where: { taxonomyId_slug: { taxonomyId: acmeModels.categoryTax.id, slug: t.slug } },
      update: { name: t.name },
      create: { taxonomyId: acmeModels.categoryTax.id, name: t.name, slug: t.slug },
    });
  }

  const demoDeliveryKey = generateApiKey('PRODUCTION');
  await prisma.apiKey.upsert({
    where: { keyHash: demoDeliveryKey.keyHash },
    update: {},
    create: {
      siteId: acmeSite.id,
      name: 'Public Content Delivery API Key',
      keyPrefix: demoDeliveryKey.keyPrefix,
      keyHash: demoDeliveryKey.keyHash,
      role: ApiKeyRole.READ_ONLY,
      scopes: ['content:read', 'media:read', 'navigation:read', 'taxonomies:read'],
      environment: ApiKeyEnvironment.PRODUCTION,
      createdById: adminUserId,
    },
  });

  console.log('✅ Enterprise Headless CMS database successfully seeded!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
