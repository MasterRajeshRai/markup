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
} from 'lucide-react';
import { getArticles, getCategories } from '@/lib/cms';
import { ArticleCard } from '@/components/article/ArticleCard';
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

  const isFiltered = Boolean(activeCategory || searchQuery);
  const leadStory = currentPage === 1 && !isFiltered && articles.length > 0 ? articles[0] : null;
  const gridStories = leadStory ? articles.slice(1) : articles;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* 1. Breadcrumbs */}
      <nav
        className="flex items-center space-x-2 text-xs font-sans text-stone-500 dark:text-slate-400 mb-6"
        aria-label="Breadcrumb"
      >
        <Link href="/" className="hover:text-editorial-crimson dark:hover:text-red-400 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-600" />
        <span className="text-editorial-crimson dark:text-red-400 font-semibold uppercase tracking-wider">
          Articles &amp; Journal
        </span>
        {activeCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-600" />
            <span className="font-semibold capitalize text-stone-700 dark:text-stone-300">
              {activeCategory}
            </span>
          </>
        )}
      </nav>

      {/* 2. Header Masthead */}
      <header className="pb-8 mb-8 border-b-2 border-stone-900 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center space-x-2.5">
            <span className="px-2.5 py-0.5 bg-editorial-crimson text-white text-[10px] sm:text-[11px] font-sans font-extrabold uppercase tracking-[0.2em] rounded">
              The Archive
            </span>
            <span className="text-xs font-sans font-bold text-stone-400 dark:text-slate-500 uppercase tracking-wider">
              {meta.total} Published Stories
            </span>
          </div>
        </div>

        <h1 className="font-sans text-3xl sm:text-5xl font-black tracking-tight text-stone-900 dark:text-white mb-3">
          {searchQuery
            ? `Search: "${searchQuery}"`
            : activeCategory
            ? `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Stories`
            : 'All Articles & Editorial Journal'}
        </h1>

        <p className="font-sans text-sm sm:text-base text-stone-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Explore comprehensive long-form investigative journalism, reflective essays, culture,
          future horizons, and thought-provoking analysis from Media Bird Magazine.
        </p>

        {/* 3. Filter & Category Bar */}
        <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-6 border-t border-stone-200 dark:border-slate-800">
          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            <Link
              href="/articles"
              className={`px-3 py-1.5 rounded-full text-xs font-sans font-semibold shrink-0 transition-colors ${
                !activeCategory
                  ? 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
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
                  className={`px-3 py-1.5 rounded-full text-xs font-sans font-semibold shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-editorial-crimson text-white'
                      : 'bg-stone-100 dark:bg-slate-800 text-stone-600 dark:text-slate-300 hover:bg-stone-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>

          {/* Search Box */}
          <form method="GET" action="/articles" className="relative shrink-0 md:w-72">
            {activeCategory && <input type="hidden" name="category" value={activeCategory} />}
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              name="q"
              defaultValue={searchQuery}
              placeholder="Filter by headline or keyword..."
              className="w-full pl-9 pr-3 py-2 text-xs font-sans rounded-full bg-stone-100 dark:bg-slate-800 text-stone-900 dark:text-white border border-stone-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-editorial-crimson"
            />
          </form>
        </div>
      </header>

      {/* 4. Active Filters Reset Banner */}
      {isFiltered && (
        <div className="mb-8 p-3 rounded-xl bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-stone-600 dark:text-slate-300 font-sans">
            <Filter className="w-3.5 h-3.5 text-editorial-crimson" />
            <span>
              Filtered by: {activeCategory && <strong className="capitalize">{activeCategory}</strong>}
              {activeCategory && searchQuery && ' + '}
              {searchQuery && <em>&ldquo;{searchQuery}&rdquo;</em>} ({meta.total} matches)
            </span>
          </div>
          <Link
            href="/articles"
            className="text-editorial-crimson dark:text-red-400 hover:underline font-semibold"
          >
            Clear Filters
          </Link>
        </div>
      )}

      {/* 5. Lead Story Hero (When Page 1 and No Active Filters) */}
      {leadStory && (
        <section className="mb-12">
          <ArticleCard article={leadStory} variant="lead" priority={true} />
        </section>
      )}

      {/* 6. Main Grid */}
      {gridStories.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
          {gridStories.map((article, idx) => (
            <ArticleCard
              key={article.id}
              article={article}
              variant="grid"
              priority={idx < 3}
            />
          ))}
        </section>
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

      {/* 7. Advertisement Unit */}
      <div className="my-16">
        <AdUnit
          slotId={ADSENSE_CONFIG.slots.categoryBottom}
          minHeight="280px"
          label="Advertisement"
        />
      </div>

      {/* 8. Pagination Navigation */}
      {meta.totalPages > 1 && (
        <nav
          className="pt-8 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between"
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
