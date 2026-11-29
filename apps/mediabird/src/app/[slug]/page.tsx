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
import { formatShortDate, formatDate, calculateReadingTime } from '@/lib/utils';
import { BlockRenderer } from '@/components/article/BlockRenderer';
import { InstitutionalPageView } from '@/components/institutional/InstitutionalPageView';
import { ArticleOutline } from '@/components/article/ArticleOutline';
import { ExecutiveSummary } from '@/components/article/ExecutiveSummary';
import { ArticleDiscussionSection } from '@/components/article/ArticleDiscussionSection';
import { RelatedArticlesCarousel } from '@/components/article/RelatedArticlesCarousel';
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

  // Check institutional page first
  const page = await getPageBySlug(slug);
  if (page) {
    return {
      title: page.seo?.metaTitle || `${page.title} — Media Bird Magazine`,
      description: page.seo?.description || `Read ${page.title} on Media Bird Magazine.`,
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

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';
  const ogImage = article.data?.featured_image || 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png';
  const description = article.data?.summary || article.seo?.description || article.title;

  return {
    title: `${article.title} — Media Bird Magazine`,
    description,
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

  // 1. INSTITUTIONAL PAGE RENDER (About, Contact, Write for Us, Policies)
  const institutionalPage = await getPageBySlug(slug);
  if (institutionalPage) {
    return <InstitutionalPageView page={institutionalPage} />;
  }

  // 2. ARTICLE DETAIL RENDER (MATCHING ATTACHED SCREENSHOT & 1440PX WIDTH)
  const article = await getArticleBySlug(slug, previewToken);
  if (!article) {
    notFound();
  }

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
    image: [article.data?.featured_image || 'https://www.mediabirdmag.com/wp-content/uploads/2024/04/cropped-500x500-NEW-LOGO-1-192x192.png'],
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
      <article className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
        />

        {/* 1. TOP HEADER HERO CARD (MINIMAL & ULTRA-COMPACT EDITORIAL MASTHEAD) */}
        <header className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/80 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 lg:py-5 lg:px-6 mb-5 sm:mb-6 shadow-2xs dark:shadow-sm relative overflow-hidden backdrop-blur-sm transition-colors duration-200">
          {/* Subtle atmospheric ambient glow */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

          {/* 1.1 Top Row: Breadcrumbs & Badges in Single Compact Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 sm:mb-3 relative z-10">
            {/* Breadcrumb Navigation */}
            <nav
              className="flex items-center space-x-1 sm:space-x-1.5 text-[11px] sm:text-xs font-sans text-stone-500 dark:text-slate-400 min-w-0 flex-wrap"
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
                className="text-stone-500 hover:text-editorial-crimson dark:text-slate-400 dark:hover:text-red-400 transition-colors uppercase font-semibold tracking-wider text-[10px] sm:text-[11px] shrink-0"
              >
                {categoryName}
              </Link>
              <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
              <span className="text-stone-700 dark:text-slate-300 font-medium truncate max-w-[200px] sm:max-w-xs md:max-w-md">
                {article.title}
              </span>
            </nav>

            {/* Topic & Format Badges */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Link
                href={`/category/${categorySlug}`}
                className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-stone-100 dark:bg-slate-800/90 border border-stone-200/80 dark:border-slate-700/80 text-[10.5px] font-sans font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
              >
                <Hash className="w-2.5 h-2.5 text-editorial-crimson" />
                <span>{categoryName}</span>
              </Link>

              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-100/70 dark:bg-slate-800/50 border border-stone-200/70 dark:border-slate-700/50 text-[10.5px] font-sans font-medium text-stone-600 dark:text-slate-300">
                {readTime > 6 ? 'Deep Dive Analysis' : 'Step-by-Step Guide'}
              </span>
            </div>
          </div>

          {/* 1.2 Headline (H1) & Lead Excerpt (Aligned in unified width) */}
          <div className="w-full relative z-10 space-y-1.5 sm:space-y-2 mb-3.5 sm:mb-4">
            <h1 className="font-sans text-xl sm:text-2xl lg:text-[28px] xl:text-[32px] font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.22] m-0">
              {article.title}
            </h1>

            {article.data?.summary && (
              <p className="font-sans text-sm sm:text-[15px] text-stone-600 dark:text-slate-300 leading-normal m-0 text-pretty">
                {article.data.summary}
              </p>
            )}
          </div>

          {/* 1.3 Horizontal Meta Box (Author Avatar, Name, Role, Date, Read Time, Comments) */}
          <div className="bg-stone-50/70 dark:bg-[#131c30]/60 border border-stone-200/60 dark:border-slate-800/80 rounded-lg p-2.5 sm:px-3.5 sm:py-2 flex flex-wrap items-center justify-between gap-2.5 relative z-10 transition-colors">
            {/* Left: Author Profile */}
            <div className="flex items-center space-x-2.5">
              {article.author?.avatarUrl ? (
                <div className="relative w-8 h-8 rounded-full overflow-hidden border border-editorial-crimson/30 dark:border-editorial-crimson/40 shrink-0">
                  <Image
                    src={article.author.avatarUrl}
                    alt={authorName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                  {authorInitials}
                </div>
              )}
              <div>
                <h4 className="font-sans font-bold text-stone-900 dark:text-white text-xs leading-tight">
                  {authorName}
                </h4>
                <p className="font-sans text-[10.5px] text-stone-500 dark:text-slate-400 leading-tight">
                  {authorRole}
                </p>
              </div>
            </div>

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
                className="flex items-center space-x-1 hover:text-stone-900 dark:hover:text-white transition-colors"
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
                    src={article.data.featured_image}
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
              <div className="my-10 p-4 rounded-2xl bg-stone-50/80 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 shadow-xs dark:shadow-md transition-colors">
                <AdUnit
                  slotId={ADSENSE_CONFIG.slots.articleInContent2}
                  minHeight="280px"
                  label="Advertisement"
                />
              </div>

              {/* Author Bio Card */}
              <div className="mt-12 p-6 bg-stone-50 dark:bg-[#090e18] border border-stone-200/80 dark:border-slate-800/80 rounded-2xl flex items-start space-x-4 shadow-xs transition-colors">
                {article.author?.avatarUrl ? (
                  <div className="relative w-12 h-12 rounded-full overflow-hidden border border-editorial-crimson/30 dark:border-editorial-crimson/40 shadow-xs shrink-0">
                    <Image
                      src={article.author.avatarUrl}
                      alt={authorName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border border-editorial-crimson/30 dark:border-editorial-crimson/40 font-sans font-bold text-xl flex items-center justify-center shrink-0 select-none">
                    {authorInitials.charAt(0)}
                  </div>
                )}
                <div className="space-y-1">
                  <h4 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                    {authorName}
                  </h4>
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
          <aside className="order-2 xl:order-3 w-full space-y-6">
            {/* Card: MORE LIKE THIS */}
            {relatedArticles.length > 0 && (
              <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-4 sm:p-4.5 shadow-sm dark:shadow-lg space-y-3.5 transition-colors">
                <div className="flex items-center space-x-2.5 pb-2.5 border-b border-stone-200/80 dark:border-slate-800/80">
                  <span className="w-1.5 h-4 bg-editorial-crimson rounded-full shrink-0" />
                  <h3 className="font-sans text-xs uppercase tracking-wider font-extrabold text-stone-800 dark:text-slate-300">
                    More Like This
                  </h3>
                </div>

                <div className="divide-y divide-stone-200/80 dark:divide-slate-800/80">
                  {relatedArticles.map((art) => (
                    <article key={art.id} className="py-2.5 first:pt-1 last:pb-1 group">
                      <div className="flex items-center space-x-2 text-[10px] font-sans text-stone-400 dark:text-slate-500 mb-1">
                        <span className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider">
                          {art.data?.category || categoryName}
                        </span>
                        <span>•</span>
                        <span>{art.data?.read_time || 4} min read</span>
                      </div>
                      <h4 className="font-sans text-sm font-bold text-stone-800 dark:text-slate-200 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                        <Link href={`/${art.slug}`}>{art.title}</Link>
                      </h4>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* Sticky 300 × 600 px Half-Page AdSense Billboard */}
            <div className="sticky top-24 z-20 space-y-4">
              <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-2.5 sm:p-3 shadow-sm dark:shadow-lg text-center transition-colors flex flex-col items-center justify-center">
                <AdUnit
                  slotId={ADSENSE_CONFIG.slots.articleSidebar}
                  width={300}
                  height={600}
                  className="my-0 w-full"
                  label="Advertisement • 300 × 600 Half-Page"
                />
              </div>
            </div>
          </aside>
        </div>

        {/* 3. FULL-WIDTH RELATED POSTS CAROUSEL (COMBINED UNDER ALL 3 COLUMNS) */}
        <RelatedArticlesCarousel
          articles={carouselArticles}
          currentCategory={categoryName}
        />

        {/* 4. AUTO LOAD NEXT POST & DYNAMIC AD UNITS */}
        <AutoLoadNextArticle
          currentSlug={article.slug}
          categorySlug={categorySlug}
          categoryName={categoryName}
          siteUrl={siteUrl}
        />
      </article>
    </div>
  );
}
