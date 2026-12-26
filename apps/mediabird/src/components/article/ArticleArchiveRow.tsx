import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, MessageSquare, ArrowRight, User } from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatShortDate, normalizeImageUrl } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';

interface ArticleArchiveRowProps {
  article: CmsArticle;
  priority?: boolean;
  className?: string;
}

export function ArticleArchiveRow({
  article,
  priority = false,
  className = '',
}: ArticleArchiveRowProps) {
  const categoryName = article.data?.category || article.taxonomies?.[0]?.name || 'Culture';
  const categorySlug = article.data?.category_slug || article.taxonomies?.[0]?.slug || 'culture';
  const readTime = article.data?.read_time || 5;
  const publishedDate = formatShortDate(article.publishedAt || article.createdAt);
  const imageUrl = normalizeImageUrl(article.data?.featured_image);
  const imageAlt = article.data?.featured_image_alt || article.title;
  const summary = article.data?.summary || '';
  const authorName = article.data?.byline || article.author?.name || 'Team Mediabird Magazine';

  return (
    <article
      className={`group relative flex flex-col sm:flex-row items-stretch gap-4 sm:gap-6 bg-white dark:bg-[#0d1527]/95 border border-stone-200/80 dark:border-slate-800/80 rounded-2xl p-4 sm:p-5 hover:border-editorial-crimson/50 dark:hover:border-red-500/40 hover:shadow-md dark:hover:shadow-slate-900/60 transition-all duration-300 ${className}`}
    >
      {/* Thumbnail Container */}
      <div className="relative w-full sm:w-60 md:w-72 lg:w-80 aspect-[16/10] shrink-0 rounded-xl overflow-hidden bg-stone-100 dark:bg-slate-900 border border-stone-100 dark:border-slate-800">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 288px, 320px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans text-sm font-semibold">
            Media Bird
          </div>
        )}

        {/* Category Pill Tag */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <Link
            href={`/category/${categorySlug}`}
            className="inline-block px-2.5 py-0.5 bg-stone-950/85 hover:bg-editorial-crimson text-white font-sans text-[10.5px] uppercase tracking-wider font-bold rounded backdrop-blur-xs transition-colors shadow-xs"
          >
            {categoryName}
          </Link>
        </div>
      </div>

      {/* Content Column */}
      <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
        <div>
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] font-sans text-stone-500 dark:text-slate-400 mb-2">
            <div className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
              <span>{publishedDate}</span>
            </div>
            <span>•</span>
            <div className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
              <span>{readTime} min read</span>
            </div>
            <span className="hidden sm:inline">•</span>
            <div className="hidden sm:flex items-center space-x-1">
              <MessageSquare className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
              <span>0 Comments</span>
            </div>
          </div>

          {/* Headline */}
          <h3 className="font-sans text-lg sm:text-xl lg:text-[22px] font-bold text-stone-900 dark:text-white group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-2 mb-2">
            <Link href={`/${article.slug}`}>
              {article.title}
            </Link>
          </h3>

          {/* Excerpt */}
          {summary && (
            <p className="font-sans text-[14.5px] sm:text-[15px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {summary}
            </p>
          )}
        </div>

        {/* Footer Meta Row */}
        <div className="pt-3 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-sans">
          <Link
            href={getAuthorHref(authorName)}
            className="flex items-center space-x-2 text-stone-700 dark:text-slate-300 hover:text-editorial-crimson dark:hover:text-red-400 font-medium transition-colors group/author"
          >
            <div className="w-5 h-5 rounded-full bg-stone-100 dark:bg-slate-800 flex items-center justify-center text-stone-500 dark:text-slate-400">
              <User className="w-3 h-3 text-editorial-crimson dark:text-red-400" />
            </div>
            <span className="text-[12px] truncate max-w-[180px] sm:max-w-none group-hover/author:underline underline-offset-2">
              {authorName}
            </span>
          </Link>

          <Link
            href={`/${article.slug}`}
            className="inline-flex items-center space-x-1 text-editorial-crimson dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-sans text-xs font-bold uppercase tracking-wider group-hover:translate-x-0.5 transition-transform"
          >
            <span>Read Story</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
