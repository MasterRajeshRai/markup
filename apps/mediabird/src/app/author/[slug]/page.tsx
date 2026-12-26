import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ChevronRight,
  Home as HomeIcon,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Sparkles,
  FileText,
} from 'lucide-react';
import { getArticles, getAuthorArchiveData } from '@/lib/cms';
import { getAuthorInitials } from '@/lib/authors';
import { ArticleCard } from '@/components/article/ArticleCard';
import { ArticleArchiveRow } from '@/components/article/ArticleArchiveRow';
import { SinglePostSidebar } from '@/components/article/SinglePostSidebar';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

interface AuthorPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { author } = await getAuthorArchiveData(slug, 1, 1);

  if (!author) {
    return { title: 'Author Not Found' };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';
  return {
    title: `${author.name} — Author Archive`,
    description: author.bio,
    alternates: {
      canonical: `${siteUrl}/author/${author.slug}/`,
    },
    openGraph: {
      type: 'profile',
      title: `${author.name} — Media Bird Magazine`,
      description: author.bio,
      url: `${siteUrl}/author/${author.slug}/`,
      ...(author.avatarUrl ? { images: [{ url: author.avatarUrl, alt: author.name }] } : {}),
    },
  };
}

export default async function AuthorArchivePage({ params, searchParams }: AuthorPageProps) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const currentPage = Math.max(1, parseInt(pageParam || '1', 10));
  const limit = 12;

  const { author, articles, meta } = await getAuthorArchiveData(slug, currentPage, limit);

  if (!author) {
    notFound();
  }

  const { data: recentStories } = await getArticles({
    limit: 5,
    sortBy: 'publishedAt',
    sortOrder: 'desc',
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mediabirdmag.com';
  const initials = getAuthorInitials(author.name);
  const gridCount = currentPage === 1 ? Math.min(3, articles.length) : 0;
  const gridStories = articles.slice(0, gridCount);
  const listStories = articles.slice(gridCount);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: author.name,
      description: author.bio,
      url: `${siteUrl}/author/${author.slug}/`,
      ...(author.avatarUrl ? { image: author.avatarUrl } : {}),
      worksFor: {
        '@type': 'NewsMediaOrganization',
        name: 'Media Bird Magazine',
        url: siteUrl,
      },
    },
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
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
          Authors
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600" />
        <span className="text-editorial-crimson dark:text-red-400 font-semibold truncate">
          {author.name}
        </span>
      </nav>

      {/* Author Profile Header Card */}
      <header className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#0d1527] border border-stone-200/90 dark:border-slate-800/80 p-6 sm:p-8 lg:p-10 mb-10 shadow-sm dark:shadow-xl">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-editorial-crimson/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {author.avatarUrl ? (
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-editorial-crimson/30 shadow-md shrink-0 bg-stone-100 dark:bg-slate-900">
              <Image
                src={author.avatarUrl}
                alt={author.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-editorial-crimson/15 dark:bg-editorial-crimson/25 text-editorial-crimson dark:text-red-300 border-2 border-editorial-crimson/30 font-sans font-black text-2xl sm:text-3xl flex items-center justify-center shrink-0 select-none">
              {initials}
            </div>
          )}

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-editorial-crimson text-white text-[10px] font-sans font-bold uppercase tracking-widest">
                <Sparkles className="w-3 h-3" />
                {author.role}
              </span>
              <span className="text-[11px] font-sans text-stone-400 dark:text-slate-500">
                Author Archive
              </span>
            </div>

            <h1 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-stone-900 dark:text-white">
              {author.name}
            </h1>

            <p className="font-sans text-sm sm:text-base text-stone-600 dark:text-slate-300 max-w-3xl leading-relaxed">
              {author.bio}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-sans text-stone-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700 dark:text-slate-200">
                <BookOpen className="w-3.5 h-3.5 text-editorial-crimson dark:text-red-400" />
                {author.totalArticles} {author.totalArticles === 1 ? 'Story' : 'Stories'} Published
              </span>
              {author.totalReadMinutes > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-stone-400" />
                  ~{author.totalReadMinutes.toLocaleString()} min total reading
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-10">
        <div className="min-w-0 space-y-10">
          {articles.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 dark:border-slate-800 bg-white dark:bg-[#0d1527] p-12 text-center space-y-3">
              <FileText className="w-10 h-10 text-stone-300 dark:text-slate-600 mx-auto" />
              <h2 className="font-sans text-lg font-bold text-stone-900 dark:text-white">
                No published stories yet
              </h2>
              <p className="text-sm text-stone-500 dark:text-slate-400">
                {author.name} has no published stories in the archive yet.
              </p>
              <Link
                href="/articles"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-editorial-crimson text-white text-xs font-bold uppercase tracking-wider mt-2 hover:bg-red-800 transition-colors"
              >
                <span>Explore All Stories</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <>
              {/* Grid Highlight Row on Page 1 */}
              {gridStories.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gridStories.map((art) => (
                    <ArticleCard key={art.id} article={art} variant="grid" />
                  ))}
                </div>
              )}

              {/* In-Feed Ad Placement */}
              <AdUnit
                placementKey="category_in_feed"
                slotId={ADSENSE_CONFIG.slots.categoryInFeed}
                minHeight="90px"
                className="my-6"
                label="Advertisement"
              />

              {/* Archive List Rows */}
              {listStories.length > 0 && (
                <div className="space-y-5">
                  {listStories.map((art) => (
                    <ArticleArchiveRow key={art.id} article={art} />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <nav
                  className="flex items-center justify-between pt-6 border-t border-stone-200 dark:border-slate-800"
                  aria-label="Author archive pagination"
                >
                  {meta.hasPrevPage ? (
                    <Link
                      href={`/author/${author.slug}?page=${currentPage - 1}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0d1527] text-xs font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </Link>
                  ) : (
                    <span />
                  )}

                  <span className="text-xs font-sans text-stone-500 dark:text-slate-400">
                    Page <strong>{meta.page}</strong> of <strong>{meta.totalPages}</strong>
                  </span>

                  {meta.hasNextPage ? (
                    <Link
                      href={`/author/${author.slug}?page=${currentPage + 1}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-[#0d1527] text-xs font-bold text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson transition-colors"
                    >
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <span />
                  )}
                </nav>
              )}
            </>
          )}
        </div>

        {/* Sticky Sidebar */}
        <SinglePostSidebar title="Latest Stories" articles={recentStories} />
      </div>
    </div>
  );
}
