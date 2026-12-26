import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ArrowLeft, ArrowRight, Sparkles, BookOpen, Layers, Home as HomeIcon } from 'lucide-react';
import { getArticles, getCategoryMeta, getCategories } from '@/lib/cms';
import { ArticleCard } from '@/components/article/ArticleCard';
import { ArticleArchiveRow } from '@/components/article/ArticleArchiveRow';
import { SinglePostSidebar } from '@/components/article/SinglePostSidebar';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';
import { EDITORIAL_CATEGORIES } from '@/data/categories';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryMeta(slug);

  if (!category) {
    return { title: 'Category Not Found' };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';

  return {
    title: `${category.name} Stories & Long-Form Essays`,
    description: category.description || `Browse in-depth reporting and reflective essays in ${category.name} on Media Bird Magazine.`,
    alternates: {
      canonical: `${siteUrl}/category/${category.slug}/`,
    },
    openGraph: {
      title: `${category.name} — Media Bird Magazine`,
      description: category.description,
      url: `${siteUrl}/category/${category.slug}/`,
    },
  };
}

export default async function CategoryArchivePage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryMeta(slug);

  if (!category) {
    notFound();
  }

  const { page: pageParam } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageParam || '1', 10));
  const limit = 12;

  const { data: articles, meta } = await getArticles({
    category: category.slug,
    page: currentPage,
    limit,
  });

  // Fetch trending/recommended articles for the same single-post sidebar
  const { data: popularArticles } = await getArticles({
    category: category.slug,
    limit: 6,
    sortBy: 'publishedAt',
    sortOrder: 'desc',
  });

  // On page 1: 1 Lead + 3 Secondary Grid cards = 4 grid stories, remaining = list stories
  // On page 2+: first 3 = grid stories, remaining = list stories
  const gridCount = currentPage === 1 ? Math.min(4, articles.length) : Math.min(3, articles.length);
  const leadStory = currentPage === 1 && articles.length > 0 ? articles[0] : null;
  const secondaryGridStories = currentPage === 1 ? articles.slice(1, gridCount) : articles.slice(0, gridCount);
  const listStories = articles.slice(gridCount);

  // Filter out the primary lead story from sidebar recommendations to prevent duplicates
  const sidebarArticles = (popularArticles || [])
    .filter((a) => a.id !== leadStory?.id)
    .slice(0, 5);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* 1. Breadcrumb Navigation */}
      <nav
        className="flex items-center space-x-1.5 sm:space-x-2 text-xs font-sans text-stone-500 dark:text-slate-400 mb-6"
        aria-label="Breadcrumb"
      >
        <Link
          href="/"
          className="flex items-center space-x-1 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
        >
          <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
          <span>Home</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600" />
        <Link
          href="/articles"
          className="hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
        >
          Categories
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600" />
        <span className="text-editorial-crimson dark:text-red-400 font-semibold uppercase tracking-wider">
          {category.name}
        </span>
      </nav>

      {/* 2. Category Masthead Header */}
      <header className="pb-8 mb-8 sm:mb-10 border-b border-stone-200/90 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
          <span className="px-2.5 py-0.5 bg-editorial-crimson text-white text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] rounded shadow-2xs">
            Editorial Vertical
          </span>
          <span className="text-xs font-sans font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider">
            {meta.total} Verified Stories
          </span>
        </div>

        <h1 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-stone-900 dark:text-white mb-3 leading-tight">
          {category.name}
        </h1>

        {category.description && (
          <p className="font-sans text-base sm:text-lg text-stone-600 dark:text-slate-400 max-w-3xl leading-relaxed mb-6">
            {category.description}
          </p>
        )}

        {/* Quick Category Switcher Tabs */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar select-none">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-stone-400 dark:text-slate-500 mr-1 shrink-0 hidden sm:inline">
            Explore:
          </span>
          {EDITORIAL_CATEGORIES.map((cat) => {
            const isCurrent = cat.slug.toLowerCase() === category.slug.toLowerCase();
            return (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className={`px-3 py-1 rounded-full text-xs font-sans font-semibold whitespace-nowrap transition-all ${
                  isCurrent
                    ? 'bg-editorial-crimson text-white shadow-xs'
                    : 'bg-stone-100 hover:bg-stone-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-700 dark:text-slate-300'
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      </header>

      {/* 3. SECTION 1: CURATED & LEAD STORIES (GRID VIEW) */}
      {articles.length > 0 ? (
        <>
          <section className="mb-10 sm:mb-12">
            <div className="flex items-center justify-between mb-5 sm:mb-6 pb-2.5 border-b border-stone-200/70 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-editorial-crimson" />
                <h2 className="font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-stone-900 dark:text-white flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-editorial-crimson inline mr-1" />
                  <span>Curated &amp; Featured Selection</span>
                </h2>
              </div>
              <span className="text-[11px] font-sans font-medium text-stone-400 dark:text-slate-500">
                Grid Showcase
              </span>
            </div>

            {/* Page 1: Primary Lead Story + 3 Secondary Grid Cards */}
            {currentPage === 1 && leadStory ? (
              <div className="space-y-6 sm:space-y-8">
                <ArticleCard article={leadStory} variant="lead" priority={true} />

                {secondaryGridStories.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                    {secondaryGridStories.map((story) => (
                      <ArticleCard key={story.id} article={story} variant="grid" />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Page 2+: 3-Card Balanced Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {secondaryGridStories.map((story) => (
                  <ArticleCard key={story.id} article={story} variant="grid" />
                ))}
              </div>
            )}
          </section>

          {/* 4. SECTION 2: AD PLACEMENT BETWEEN GRID SECTION AND LIST SECTION */}
          <section
            className="ad-slot-wrapper w-full my-8 sm:my-10 py-3 sm:py-4 bg-[#fcfbfa] dark:bg-[#070c18] border-y border-stone-200/70 dark:border-slate-800/80 rounded-xl transition-colors"
            aria-label="Editorial Advertisement"
          >
            <div className="max-w-[1440px] mx-auto px-2 sm:px-4 flex flex-col items-center justify-center">
              <AdUnit
                placementKey="category_in_feed"
                slotId={ADSENSE_CONFIG.slots.categoryGridListBreak}
                width={970}
                height={250}
                className="my-0 w-full flex flex-col items-center"
                label="Advertisement • Category Grid-List Break"
              />
            </div>
          </section>

          {/* 5. SECTION 3: CHRONOLOGICAL ARCHIVE (LIST VIEW + SAME SINGLE-POST SIDEBAR) */}
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5 sm:mb-6 pb-2.5 border-b border-stone-200/70 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-stone-700 dark:bg-slate-400" />
                <h2 className="font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-stone-900 dark:text-white flex items-center space-x-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-stone-500 dark:text-slate-400 inline mr-1" />
                  <span>Chronological Archive &amp; Deep Reads</span>
                </h2>
              </div>
              <span className="text-[11px] font-sans font-medium text-stone-400 dark:text-slate-500">
                List View ({listStories.length} Stories)
              </span>
            </div>

            {/* 2-Column Grid: Main List Stream (Left) + 320px Single Post Sidebar (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 items-start">
              {/* Left Column: Rich List Rows */}
              <div className="min-w-0 space-y-4 sm:space-y-5">
                {listStories.length > 0 ? (
                  listStories.map((story) => (
                    <ArticleArchiveRow key={story.id} article={story} />
                  ))
                ) : (
                  <p className="text-sm font-sans text-stone-500 dark:text-slate-400 py-6">
                    Showing all featured stories in the showcase above.
                  </p>
                )}
              </div>

              {/* Right Column: Same Sidebar as Single Post (Trending in Category + Sticky 300x600 Ad) */}
              <SinglePostSidebar
                title={`More in ${category.name}`}
                articles={sidebarArticles}
              />
            </div>
          </section>
        </>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-[#0e1626] rounded-2xl border border-stone-200 dark:border-slate-800">
          <p className="font-sans text-lg text-stone-600 dark:text-slate-400">
            No articles found in this category.
          </p>
          <Link
            href="/"
            className="inline-block mt-4 text-xs font-sans font-bold uppercase tracking-wider text-editorial-crimson dark:text-red-400 hover:underline"
          >
            ← Return to Homepage
          </Link>
        </div>
      )}

      {/* 6. Crawlable Pagination Controls */}
      {meta.totalPages > 1 && (
        <div className="mt-12 pt-8 border-t border-stone-200/90 dark:border-slate-800 flex items-center justify-between">
          <div>
            {meta.hasPrevPage ? (
              <Link
                href={`/category/${category.slug}?page=${currentPage - 1}`}
                className="inline-flex items-center space-x-1.5 px-4 py-2 border border-stone-300 dark:border-slate-700 rounded text-xs font-sans font-semibold text-stone-700 dark:text-slate-300 hover:border-editorial-crimson dark:hover:border-red-400 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Page</span>
              </Link>
            ) : (
              <span className="opacity-40 inline-flex items-center space-x-1.5 px-4 py-2 border border-stone-200 dark:border-slate-800 rounded text-xs font-sans font-semibold text-stone-400 dark:text-slate-600 cursor-not-allowed">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Page</span>
              </span>
            )}
          </div>

          <div className="text-xs font-sans text-stone-500 dark:text-slate-400 font-medium">
            Page {currentPage} of {meta.totalPages}
          </div>

          <div>
            {meta.hasNextPage ? (
              <Link
                href={`/category/${category.slug}?page=${currentPage + 1}`}
                className="inline-flex items-center space-x-1.5 px-4 py-2 bg-stone-900 dark:bg-editorial-crimson text-white rounded text-xs font-sans font-semibold hover:bg-editorial-crimson dark:hover:bg-red-700 transition-colors"
              >
                <span>Next Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span className="opacity-40 inline-flex items-center space-x-1.5 px-4 py-2 bg-stone-200 dark:bg-slate-800 rounded text-xs font-sans font-semibold text-stone-400 dark:text-slate-600 cursor-not-allowed">
                <span>Next Page</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
