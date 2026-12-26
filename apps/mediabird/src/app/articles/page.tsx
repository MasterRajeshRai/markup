import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Search,
  BookOpen,
  Filter,
  Sparkles,
  Home as HomeIcon,
} from 'lucide-react';
import { getArticles, getCategories } from '@/lib/cms';
import { ArticleCard } from '@/components/article/ArticleCard';
import { ArticleArchiveRow } from '@/components/article/ArticleArchiveRow';
import { SinglePostSidebar } from '@/components/article/SinglePostSidebar';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface ArticlesPageProps {
  searchParams: Promise<{
    page?: string;
    category?: string;
    q?: string;
  }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({
  searchParams,
}: ArticlesPageProps): Promise<Metadata> {
  const { category, q } = await searchParams;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';

  const title = q
    ? `Search: "${q}" — Articles & Stories | Media Bird Magazine`
    : category
    ? `${category.charAt(0).toUpperCase() + category.slice(1)} Articles — Media Bird Magazine`
    : 'Articles & Editorial Journal — Media Bird Magazine';

  const description =
    'Browse all investigative reports, cultural essays, technology forecasts, and reflective features published by Media Bird Magazine.';

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/articles`,
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/articles`,
    },
  };
}

export default async function ArticlesArchivePage({
  searchParams,
}: ArticlesPageProps) {
  const { page: pageParam, category: categoryParam, q: searchParam } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageParam || '1', 10));
  const activeCategory = categoryParam || '';
  const searchQuery = searchParam || '';
  const limit = 12;

  const { data: articles, meta } = await getArticles({
    category: activeCategory || undefined,
    search: searchQuery || undefined,
    page: currentPage,
    limit,
    sortBy: 'publishedAt',
    sortOrder: 'desc',
  });

  const categories = await getCategories();

  // Fetch popular/trending articles for the single-post sidebar
  const { data: popularArticles } = await getArticles({
    category: activeCategory || undefined,
    limit: 6,
    sortBy: 'publishedAt',
    sortOrder: 'desc',
  });

  const isFiltered = Boolean(activeCategory || searchQuery);
  // On page 1 (unfiltered): 1 lead + 3 grid cards = 4 grid stories, remaining = list stories
  // When filtered or on page 2+: first 3 = grid stories, remaining = list stories
  const gridCount = currentPage === 1 && !isFiltered ? Math.min(4, articles.length) : Math.min(3, articles.length);
  const leadStory = currentPage === 1 && !isFiltered && articles.length > 0 ? articles[0] : null;
  const secondaryGridStories = leadStory ? articles.slice(1, gridCount) : articles.slice(0, gridCount);
  const listStories = articles.slice(gridCount);

  // Filter out the primary lead story from sidebar recommendations to prevent duplicates
  const sidebarArticles = (popularArticles || [])
    .filter((a) => a.id !== leadStory?.id)
    .slice(0, 5);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* 1. Breadcrumbs */}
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
        <span className="text-editorial-crimson dark:text-red-400 font-semibold uppercase tracking-wider">
          Articles &amp; Journal
        </span>
        {activeCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600" />
            <span className="font-semibold capitalize text-stone-700 dark:text-stone-300">
              {activeCategory}
            </span>
          </>
        )}
      </nav>

      {/* 2. Header Masthead */}
      <header className="pb-8 mb-8 sm:mb-10 border-b border-stone-200/90 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-2.5">
          <div className="flex items-center space-x-2.5">
            <span className="px-2.5 py-0.5 bg-editorial-crimson text-white text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] rounded shadow-2xs">
              The Archive
            </span>
            <span className="text-xs font-sans font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider">
              {meta.total} Published Stories
            </span>
          </div>
        </div>

        <h1 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-stone-900 dark:text-white mb-3 leading-tight">
          {searchQuery
            ? `Search: "${searchQuery}"`
            : activeCategory
            ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Stories`
            : 'All Articles & Editorial Journal'}
        </h1>

        <p className="font-sans text-base sm:text-lg text-stone-600 dark:text-slate-400 max-w-3xl leading-relaxed mb-6">
          Explore comprehensive long-form investigative journalism, reflective essays, culture,
          future horizons, and thought-provoking analysis from Media Bird Magazine.
        </p>

        {/* 3. Filter & Category Bar */}
        <div className="pt-5 border-t border-stone-200/70 dark:border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Category Chips */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none select-none">
            <Link
              href="/articles"
              className={`px-3 py-1 rounded-full text-xs font-sans font-semibold shrink-0 transition-colors ${
                !activeCategory
                  ? 'bg-editorial-crimson text-white shadow-xs'
                  : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700'
              }`}
            >
              All Topics
            </Link>
            {EDITORIAL_CATEGORIES.map((cat) => {
              const isSelected = activeCategory.toLowerCase() === cat.slug.toLowerCase();
              return (
                <Link
                  key={cat.slug}
                  href={`/articles?category=${cat.slug}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ''}`}
                  className={`px-3 py-1 rounded-full text-xs font-sans font-semibold shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-editorial-crimson text-white shadow-xs'
                      : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          {/* Search Box */}
          <form action="/articles" method="GET" className="relative min-w-[240px] sm:w-72">
            {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Filter stories..."
              className="w-full pl-9 pr-4 py-1.5 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-full text-xs font-sans focus:outline-hidden focus:border-editorial-crimson text-stone-800 dark:text-slate-200 placeholder:text-stone-400"
            />
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          </form>
        </div>
      </header>

      {/* 4. SECTION 1: CURATED & LEAD STORIES (GRID VIEW) */}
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

            {/* Page 1 Unfiltered: Lead Story + 3 Secondary Grid Cards */}
            {currentPage === 1 && !isFiltered && leadStory ? (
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
              /* Filtered or Page 2+: 3-Card Balanced Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {secondaryGridStories.map((story) => (
                  <ArticleCard key={story.id} article={story} variant="grid" />
                ))}
              </div>
            )}
          </section>

          {/* 5. SECTION 2: AD PLACEMENT BETWEEN GRID SECTION AND LIST SECTION */}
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
                label="Advertisement • Archive Grid-List Break"
              />
            </div>
          </section>

          {/* 6. SECTION 3: CHRONOLOGICAL ARCHIVE (LIST VIEW + SAME SINGLE-POST SIDEBAR) */}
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

            {/* 2-Column Grid: Main List Stream + 320px Single Post Sidebar */}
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

              {/* Right Column: Same Sidebar as Single Post (Trending + Sticky 300x600 Ad) */}
              <SinglePostSidebar
                title={activeCategory ? `More in ${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}` : 'Editor’s Recommendations'}
                articles={sidebarArticles}
              />
            </div>
          </section>
        </>
      ) : (
        <div className="text-center py-20 px-4 rounded-3xl border border-dashed border-stone-300 dark:border-slate-800 bg-stone-50/50 dark:bg-slate-900/30">
          <BookOpen className="w-12 h-12 mx-auto text-stone-400 dark:text-slate-600 mb-4" />
          <h3 className="font-sans text-xl font-bold text-stone-900 dark:text-white mb-2">
            No Stories Found
          </h3>
          <p className="font-sans text-sm text-stone-500 dark:text-slate-400 max-w-md mx-auto mb-6">
            We couldn&apos;t find any articles matching your search criteria. Try modifying your search keywords
            or selecting a different category.
          </p>
          <Link
            href="/articles"
            className="inline-flex items-center px-4 py-2 bg-stone-900 dark:bg-white text-white dark:text-stone-900 rounded-full text-xs font-bold hover:bg-editorial-crimson transition-colors"
          >
            View All Published Stories
          </Link>
        </div>
      )}

      {/* 7. Pagination Navigation */}
      {meta.totalPages > 1 && (
        <nav
          className="pt-8 border-t border-stone-200/90 dark:border-slate-800 flex items-center justify-between"
          aria-label="Pagination"
        >
          {meta.hasPrevPage ? (
            <Link
              href={`/articles?page=${currentPage - 1}${activeCategory ? `&category=${activeCategory}` : ''}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ''}`}
              className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-200 bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="text-xs font-sans font-semibold text-stone-500 dark:text-slate-400">
            Page {currentPage} of {meta.totalPages} ({meta.total} articles)
          </div>

          {meta.hasNextPage ? (
            <Link
              href={`/articles?page=${currentPage + 1}${activeCategory ? `&category=${activeCategory}` : ''}${searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ''}`}
              className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-200 bg-stone-100 dark:bg-slate-800 hover:bg-stone-200 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}
    </div>
  );
}
