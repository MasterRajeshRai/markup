import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  Clock,
  Calendar,
  User,
  ChevronRight,
  Home as HomeIcon,
  Hash,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  getArticleBySlug,
  getArticles,
  getPageBySlug,
  getRelatedArticles,
} from '@/lib/cms';
import { formatShortDate, formatDate, calculateReadingTime, cleanExcerpt, normalizeImageUrl } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';
import { BlockRenderer } from '@/components/article/BlockRenderer';
import { InstitutionalPageView } from '@/components/institutional/InstitutionalPageView';
import { ArticleOutline } from '@/components/article/ArticleOutline';
import { ExecutiveSummary } from '@/components/article/ExecutiveSummary';
import { ArticleDiscussionSection } from '@/components/article/ArticleDiscussionSection';
import { RelatedArticlesCarousel } from '@/components/article/RelatedArticlesCarousel';
import { SinglePostSidebar } from '@/components/article/SinglePostSidebar';
import { AutoLoadNextArticle } from '@/components/article/AutoLoadNextArticle';
import { AdUnit } from '@/components/monetization/AdUnit';
import { AffiliateCard } from '@/components/monetization/AffiliateCard';
import { ADSENSE_CONFIG, CURATED_AFFILIATE_PRODUCTS, AFFILIATE_DISCLOSURE } from '@/lib/monetization';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ previewToken?: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateStaticParams() {
  const { data: articles } = await getArticles({ limit: 100 });
  return articles.map((art) => ({
    slug: art.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { previewToken } = await searchParams;

  // Check institutional / CMS page first
  const page = await getPageBySlug(slug, previewToken);
  if (page) {
    return {
      title: page.seo?.metaTitle || `${page.title} — Media Bird Magazine`,
      description: page.seo?.description || `Read ${page.title} on Media Bird Magazine.`,
      ...(previewToken ? { robots: { index: false, follow: false } } : {}),
      alternates: {
        canonical: page.seo?.canonical || `https://www.mediabirdmag.com/${slug}/`,
      },
    };
  }

  // Check article
  const article = await getArticleBySlug(slug, previewToken);
  if (!article) {
    return { title: 'Story Not Found' };
  }

  const isDraftPreview = Boolean(previewToken) || article.status !== 'PUBLISHED';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';
  const rawOgImage = normalizeImageUrl(article.data?.featured_image || 'https://media.mediabirdmag.com/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png');
  const ogImage = rawOgImage.startsWith('/') ? `${siteUrl}${rawOgImage}` : rawOgImage;
  const description = article.data?.summary || article.seo?.description || article.title;

  return {
    title: `${isDraftPreview ? '[Preview] ' : ''}${article.title} — Media Bird Magazine`,
    description,
    ...(isDraftPreview ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical: `${siteUrl}/${article.slug}/`,
    },
    openGraph: {
      type: 'article',
      url: `${siteUrl}/${article.slug}/`,
      title: article.title,
      description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.data?.byline || article.author?.name || 'Team Mediabird Magazine'],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: article.data?.featured_image_alt || article.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description,
      images: [ogImage],
    },
  };
}

export default async function DynamicSlugPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const { previewToken } = await searchParams;

  // 1. INSTITUTIONAL / CMS PAGE RENDER (About, Contact, Write for Us, Policies, or Draft Page Preview)
  const institutionalPage = await getPageBySlug(slug, previewToken);
  if (institutionalPage) {
    return (
      <>
        {previewToken && (
          <div className="bg-amber-500/15 border-b border-amber-500/35 text-amber-900 dark:text-amber-200 px-4 py-2.5 text-center text-xs sm:text-sm font-sans font-medium">
            <span className="inline-flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[11px] font-bold uppercase tracking-wide">
                Admin Preview
              </span>
              <span>Viewing unpublished page preview — only visible to logged-in administrators.</span>
            </span>
          </div>
        )}
        <InstitutionalPageView page={institutionalPage} />
      </>
    );
  }

  // 2. ARTICLE DETAIL RENDER (MATCHING ATTACHED SCREENSHOT & 1440PX WIDTH)
  const article = await getArticleBySlug(slug, previewToken);
  if (!article) {
    notFound();
  }

  const isDraftPreview = article.status !== 'PUBLISHED';

  const categoryName = article.data?.category || article.taxonomies?.[0]?.name || 'Culture';
  const categorySlug =
    article.data?.category_slug || article.taxonomies?.[0]?.slug || 'culture';
  const readTime = article.data?.read_time || calculateReadingTime(article.blocks[0]?.data?.html);
  const publishedDate = formatDate(article.publishedAt || article.createdAt);
  const authorName = article.data?.byline || article.author?.name || 'Team Mediabird Magazine';
  const authorRole = article.data?.author_role || `Contributing Writer • ${categoryName}`;
  const authorInitials =
    authorName
      .split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'MB';

  const relatedArticles = await getRelatedArticles(article, 5);
  const carouselArticles = await getRelatedArticles(article, 8);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';
  const cleanSummary = cleanExcerpt(article.data?.summary || article.seo?.description);
  const rawCoverImage = normalizeImageUrl(article.data?.featured_image || 'https://media.mediabirdmag.com/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png');
  const schemaImage = rawCoverImage.startsWith('/') ? `${siteUrl}${rawCoverImage}` : rawCoverImage;

  // Relevant affiliate product based on category
  const affiliateProducts = CURATED_AFFILIATE_PRODUCTS[categorySlug.toLowerCase()] || [];

  // Structured Data JSON-LD
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/${article.slug}/`,
    },
    headline: article.title,
    image: [schemaImage],
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: authorName,
      url: `${siteUrl}/about/`,
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: 'Media Bird Magazine',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.mediabirdmag.com/wp-content/uploads/2022/09/logo.png',
      },
    },
    description: article.data?.summary || article.title,
    articleSection: categoryName,
  };

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-slate-100 py-6 sm:py-10 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {isDraftPreview && (
          <div className="mb-5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-sans">
            <div className="flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-[11px] font-bold uppercase tracking-wider">
                {article.status || 'DRAFT'} PREVIEW
              </span>
              <span className="font-medium">
                Admin Preview Mode — This unpublished article is hidden from public visitors until published.
              </span>
            </div>
          </div>
        )}
        <article
          data-stream-slug={article.slug}
          data-stream-title={article.title}
          className="w-full"
        >
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
          />

        {/* 1. TOP HEADER HERO CARD (MINIMAL, COMPACT EDITORIAL MASTHEAD) */}
        <header className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/80 dark:border-slate-800/80 rounded-xl sm:rounded-2xl p-3.5 sm:p-4.5 lg:p-5 mb-5 sm:mb-6 shadow-xs relative overflow-hidden backdrop-blur-sm transition-colors duration-200">
          {/* Subtle atmospheric ambient glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

          {/* 1.1 Top Row: Breadcrumbs & Badges in Single Unified Compact Line */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 mb-2 sm:mb-2.5 pb-2 border-b border-stone-100 dark:border-slate-800/60 relative z-10">
            {/* Breadcrumb Navigation */}
            <nav
              className="flex items-center space-x-1 sm:space-x-1.5 text-[11px] sm:text-xs font-sans text-stone-500 dark:text-slate-400 min-w-0"
              aria-label="Breadcrumb"
            >
              <Link
                href="/"
                className="flex items-center space-x-1 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white transition-colors shrink-0"
              >
                <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                <span>Home</span>
              </Link>
              <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
              <Link
                href={`/category/${categorySlug}`}
                className="text-editorial-crimson dark:text-red-400 hover:underline uppercase font-bold tracking-wider text-[10.5px] sm:text-[11px] shrink-0"
              >
                {categoryName}
              </Link>
              <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0 hidden md:inline" />
              <span className="text-stone-600 dark:text-slate-300 font-medium truncate max-w-[200px] lg:max-w-md hidden md:inline">
                {article.title}
              </span>
            </nav>

            {/* Topic & Format Badges */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href={`/category/${categorySlug}`}
                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-stone-100 dark:bg-slate-800 border border-stone-200/80 dark:border-slate-700/80 text-[10px] font-sans font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson transition-colors"
              >
                <Hash className="w-2.5 h-2.5 text-editorial-crimson" />
                <span>{categoryName}</span>
              </Link>

              <span className="inline-flex items-center px-2 py-0.5 rounded bg-stone-50 dark:bg-slate-800/60 border border-stone-200/60 dark:border-slate-700/60 text-[10px] font-sans font-medium text-stone-600 dark:text-slate-300">
                {readTime > 6 ? 'Deep Dive Analysis' : 'Step-by-Step Guide'}
              </span>
            </div>
          </div>

          {/* 1.2 Headline (H1) & Lead Excerpt (Aligned in unified width and vertical rhythm) */}
          <div className="w-full relative z-10 space-y-2 mb-3 sm:mb-3.5">
            <h1 className="font-sans text-xl sm:text-2xl lg:text-[26px] xl:text-[28px] font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.24] m-0">
              {article.title}
            </h1>

            {cleanSummary && (
              <p className="font-sans text-[13.5px] sm:text-[14.5px] text-stone-600 dark:text-slate-300 leading-relaxed m-0 w-full font-normal text-pretty">
                {cleanSummary}
              </p>
            )}
          </div>

          {/* 1.3 Horizontal Author Meta Box (Minimal, Sleek Rounded Container Matching Screenshot) */}
          <div className="bg-stone-50/80 dark:bg-slate-800/40 border border-stone-200/60 dark:border-slate-800/70 rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-2.5 relative z-10 transition-colors">
            {/* Left: Author Profile */}
            <Link
              href={getAuthorHref(authorName)}
              className="flex items-center space-x-2.5 group/author"
            >
              {article.author?.avatarUrl ? (
                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-editorial-crimson/30 dark:border-editorial-crimson/40 shrink-0 group-hover/author:border-editorial-crimson transition-colors">
                  <Image
                    src={article.author.avatarUrl}
                    alt={authorName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-stone-900 dark:bg-stone-950 text-editorial-crimson dark:text-red-400 border border-editorial-crimson/30 dark:border-editorial-crimson/40 flex items-center justify-center font-bold text-xs shrink-0 select-none shadow-xs">
                  {authorInitials}
                </div>
              )}
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:space-x-2">
                <h4 className="font-sans font-bold text-stone-900 dark:text-white group-hover/author:text-editorial-crimson dark:group-hover/author:text-red-400 transition-colors text-xs leading-tight">
                  {authorName}
                </h4>
                <p className="font-sans text-[11px] text-stone-500 dark:text-slate-400 leading-tight">
                  {authorRole}
                </p>
              </div>
            </Link>

            {/* Right: Meta Indicators */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3.5 text-[11px] font-sans text-stone-500 dark:text-slate-400">
              <div className="flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                <time dateTime={article.publishedAt}>Published: {publishedDate}</time>
              </div>
              <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
              <div className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                <span>{readTime} min read</span>
              </div>
              <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
              <a
                href="#discussion"
                className="flex items-center space-x-1 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
                <span>0 Comments</span>
              </a>
            </div>
          </div>
        </header>

        {/* 2. 3-COLUMN MAIN CONTENT GRID (270px Left Sidebar, 320px Right Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[270px_minmax(0,1fr)_320px] gap-7 xl:gap-8 w-full">
          {/* 2.1 LEFT COLUMN: STICKY "ON THIS PAGE" OUTLINE & SOCIAL SHARE */}
          <aside className="hidden xl:block xl:order-1 w-full">
            <div className="sticky top-24 z-20">
              <ArticleOutline
                articleTitle={article.title}
                articleUrl={`${siteUrl}/${article.slug}`}
                commentCount={0}
              />
            </div>
          </aside>

          {/* 2.2 CENTER COLUMN: FEATURED COVER, SUMMARY, BODY, DISCUSSION */}
          <div className="order-1 xl:order-2 min-w-0 w-full">
            {/* Featured Image */}
            {article.data?.featured_image && (
              <figure className="mb-8">
                <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full rounded-2xl overflow-hidden shadow-sm dark:shadow-xl border border-stone-200/80 dark:border-slate-800/80 bg-stone-100 dark:bg-slate-900">
                  <Image
                    src={normalizeImageUrl(article.data.featured_image)}
                    alt={article.data.featured_image_alt || article.title}
                    fill
                    priority={true}
                    sizes="(max-width: 1200px) 100vw, 850px"
                    className="object-cover"
                  />
                </div>
                {article.data.featured_image_alt && (
                  <figcaption className="text-xs text-stone-500 dark:text-slate-400 text-center mt-2.5 italic font-sans">
                    {article.data.featured_image_alt}
                  </figcaption>
                )}
              </figure>
            )}

            {/* AI Executive Summary Card */}
            <ExecutiveSummary
              summary={article.data?.summary}
              title={article.title}
              category={categoryName}
            />

            {/* Article Header Top Ad Placement */}
            <AdUnit
              placementKey="article_top"
              slotId={ADSENSE_CONFIG.slots.belowNav}
              className="my-6"
              minHeight="90px"
              label="Advertisement"
            />

            {/* Long-Form Block Content Body */}
            <div className="bg-white dark:bg-[#0e1626]/60 border border-stone-200/90 dark:border-slate-800/60 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm dark:shadow-lg backdrop-blur-sm transition-colors duration-200">
              <BlockRenderer
                blocks={article.blocks}
                fallbackHtml={article.data?.content || article.data?.body || article.data?.html}
                categorySlug={categorySlug}
              />

              {/* Affiliate Recommendation Companion Card */}
              {affiliateProducts.length > 0 && (
                <div className="mt-12 pt-8 border-t border-stone-200 dark:border-slate-800/80">
                  <div className="text-xs font-sans font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400 mb-3">
                    Editorial Companion & Recommendation
                  </div>
                  <AffiliateCard product={affiliateProducts[0]} />
                </div>
              )}

              {/* In-Article Mid/Bottom AdSense Placement */}
              <AdUnit
                slotId={ADSENSE_CONFIG.slots.articleInContent2}
                placementKey="article_in_content_2"
                minHeight="250px"
                className="my-10"
                cardClassName=""
                label="Advertisement"
              />

              {/* Article Footer Bottom Ad Placement */}
              <AdUnit
                slotId={ADSENSE_CONFIG.slots.footerAbove}
                placementKey="article_bottom"
                minHeight="90px"
                className="my-6"
                label="Advertisement"
              />

              {/* Author Bio Card */}
              <div className="mt-12 p-6 bg-stone-50 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 rounded-2xl flex items-start space-x-4 shadow-xs transition-colors">
                <Link href={getAuthorHref(authorName)} className="shrink-0 group/bioavatar">
                  {article.author?.avatarUrl ? (
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-editorial-crimson/30 dark:border-editorial-crimson/40 shadow-xs group-hover/bioavatar:border-editorial-crimson transition-colors">
                      <Image
                        src={article.author.avatarUrl}
                        alt={authorName}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 font-sans font-bold text-xl flex items-center justify-center select-none">
                      {authorInitials.charAt(0)}
                    </div>
                  )}
                </Link>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                      <Link
                        href={getAuthorHref(authorName)}
                        className="hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
                      >
                        {authorName}
                      </Link>
                    </h4>
                    <Link
                      href={getAuthorHref(authorName)}
                      className="text-[11px] font-sans font-bold uppercase tracking-wider text-editorial-crimson dark:text-red-400 hover:underline underline-offset-4"
                    >
                      View all stories →
                    </Link>
                  </div>
                  <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                    {article.author?.bio ||
                      'Contributing writer for Media Bird Magazine. Covering cultural shifts, investigative journalism, and intellectual inquiry with depth and slow deliberation.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Reader Discussion Section & Modal Trigger */}
            <ArticleDiscussionSection
              articleTitle={article.title}
              articleSlug={article.slug}
            />
          </div>

          {/* 2.3 RIGHT COLUMN: "MORE LIKE THIS" & STICKY 300x600 AD */}
          <SinglePostSidebar
            title="More Like This"
            articles={relatedArticles}
            className="order-2 xl:order-3"
          />
        </div>

        {/* 3. FULL-WIDTH RELATED POSTS CAROUSEL (COMBINED UNDER ALL 3 COLUMNS) */}
        <RelatedArticlesCarousel
          articles={carouselArticles}
          currentCategory={categoryName}
        />
      </article>

      {/* 4. AUTO LOAD NEXT POST & DYNAMIC AD UNITS */}
      <AutoLoadNextArticle
        currentSlug={article.slug}
        currentTitle={article.title}
        categorySlug={categorySlug}
        categoryName={categoryName}
        siteUrl={siteUrl}
      />
    </div>
  </div>
);
}
