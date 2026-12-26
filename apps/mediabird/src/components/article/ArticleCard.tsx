import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, User } from 'lucide-react';
import { CmsArticle } from '@/types';
import { formatShortDate, normalizeImageUrl } from '@/lib/utils';
import { getAuthorHref } from '@/lib/authors';

interface ArticleCardProps {
  article: CmsArticle;
  variant?: 'lead' | 'featured' | 'grid' | 'horizontal' | 'compact' | 'minimal' | 'ranked';
  index?: number;
  priority?: boolean;
  className?: string;
}

export function ArticleCard({
  article,
  variant = 'grid',
  index,
  priority = false,
  className = '',
}: ArticleCardProps) {
  const categoryName = article.data?.category || article.taxonomies?.[0]?.name || 'Culture';
  const categorySlug =
    article.data?.category_slug || article.taxonomies?.[0]?.slug || 'culture';
  const readTime = article.data?.read_time || 4;
  const publishedDate = formatShortDate(article.publishedAt || article.createdAt);
  const imageUrl = normalizeImageUrl(article.data?.featured_image);
  const imageAlt = article.data?.featured_image_alt || article.title;
  const summary = article.data?.summary || '';
  const authorName = article.data?.byline || article.author?.name || 'Team Mediabird Magazine';
  const authorHref = getAuthorHref(authorName);

  // 1. LEAD HERO VARIANT
  if (variant === 'lead') {
    return (
      <article
        className={`group relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white dark:bg-[#0e1626] border border-stone-200/80 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-2xs dark:shadow-none hover:shadow-md dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 transition-all duration-300 ${className}`}
      >
        <div className="lg:col-span-7 relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-stone-100 dark:bg-slate-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans text-2xl">
              Media Bird
            </div>
          )}
          <div className="absolute top-4 left-4 z-10">
            <Link
              href={`/category/${categorySlug}`}
              className="inline-block px-3 py-1 bg-editorial-crimson text-white font-sans text-xs uppercase tracking-wider font-bold rounded shadow-sm hover:bg-red-800 transition-colors"
            >
              {categoryName}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 lg:p-8 flex flex-col justify-center space-y-4">
          <div className="flex items-center space-x-3 text-xs font-sans text-stone-500 dark:text-slate-400">
            <span>{publishedDate}</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{readTime} min read</span>
            </span>
          </div>

          <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 dark:text-white leading-tight group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors">
            <Link href={`/${article.slug}`}>
              {article.title}
            </Link>
          </h2>

          {summary && (
            <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
              {summary}
            </p>
          )}

          <div className="pt-2 flex items-center justify-between border-t border-stone-100 dark:border-slate-800/80">
            <Link
              href={authorHref}
              className="flex items-center space-x-2 text-xs font-sans font-medium text-stone-700 dark:text-slate-300 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-editorial-crimson dark:text-red-400" />
              <span className="hover:underline underline-offset-4">{authorName}</span>
            </Link>
            <Link
              href={`/${article.slug}`}
              className="font-sans text-xs uppercase font-bold tracking-wider text-editorial-crimson dark:text-red-400 hover:underline underline-offset-4"
            >
              Read Full Story →
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // 2. FEATURED SECONDARY VARIANT
  if (variant === 'featured') {
    return (
      <article className={`group flex flex-col bg-white dark:bg-[#0e1626] border border-stone-200/80 dark:border-slate-800/80 rounded-xl overflow-hidden shadow-2xs dark:shadow-none hover:shadow-md dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 transition-all duration-300 ${className}`}>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-slate-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans">
              Media Bird
            </div>
          )}
          <div className="absolute top-3 left-3 z-10">
            <Link
              href={`/category/${categorySlug}`}
              className="inline-block px-2.5 py-0.5 bg-editorial-crimson text-white font-sans text-[11px] uppercase tracking-wider font-bold rounded shadow-sm hover:bg-red-800 transition-colors"
            >
              {categoryName}
            </Link>
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-500 dark:text-slate-400">
              <span>{publishedDate}</span>
              <span>•</span>
              <span>{readTime} min read</span>
            </div>

            <h3 className="font-sans text-[20px] font-bold text-stone-900 dark:text-white leading-snug group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2">
              <Link href={`/${article.slug}`}>
                {article.title}
              </Link>
            </h3>

            {summary && (
              <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {summary}
              </p>
            )}
          </div>

          <div className="pt-2 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-sans text-stone-500 dark:text-slate-400">
            <Link
              href={authorHref}
              className="hover:text-editorial-crimson dark:hover:text-red-400 hover:underline underline-offset-2 transition-colors truncate max-w-[70%]"
            >
              {authorName}
            </Link>
            <Link href={`/${article.slug}`} className="text-editorial-crimson dark:text-red-400 font-semibold hover:underline">Read →</Link>
          </div>
        </div>
      </article>
    );
  }

  // 3. HORIZONTAL / COMPACT LIST VARIANT
  if (variant === 'horizontal' || variant === 'compact') {
    return (
      <article className={`group flex items-start space-x-4 py-4 border-b border-stone-100 dark:border-slate-800/80 last:border-0 ${className}`}>
        <div className="relative w-24 sm:w-32 aspect-[4/3] flex-shrink-0 rounded-lg overflow-hidden bg-stone-100 dark:bg-slate-900">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              sizes="(max-width: 640px) 120px, 160px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans text-xs">
              MB
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-500 dark:text-slate-400">
            <Link
              href={`/category/${categorySlug}`}
              className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider hover:underline"
            >
              {categoryName}
            </Link>
            <span>•</span>
            <span>{publishedDate}</span>
          </div>

          <h4 className={`font-sans ${variant === 'compact' ? 'text-[14px]' : 'text-[20px]'} font-bold text-stone-900 dark:text-slate-100 leading-snug group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2`}>
            <Link href={`/${article.slug}`}>
              {article.title}
            </Link>
          </h4>

          {variant === 'horizontal' && summary && (
            <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed hidden sm:block">
              {summary}
            </p>
          )}
        </div>
      </article>
    );
  }

  // 4. RANKED EDITORIAL VARIANT (Numbered 01, 02, 03... for Editor's Picks / Top Lists)
  if (variant === 'ranked') {
    const rankNum = typeof index === 'number' ? String(index + 1).padStart(2, '0') : '';
    return (
      <article className={`group flex items-start space-x-4 py-3.5 border-b border-stone-200/70 dark:border-slate-800/80 last:border-0 ${className}`}>
        {rankNum && (
          <span className="font-sans font-black text-2xl sm:text-3xl text-editorial-crimson/80 dark:text-red-400/90 group-hover:text-editorial-crimson dark:group-hover:text-red-400 leading-none pt-0.5 select-none shrink-0 w-8 tracking-tighter">
            {rankNum}
          </span>
        )}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-500 dark:text-slate-400">
            <Link
              href={`/category/${categorySlug}`}
              className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider hover:underline"
            >
              {categoryName}
            </Link>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3 text-stone-400 dark:text-slate-500" />
              <span>{readTime} min read</span>
            </span>
          </div>

          <h4 className="font-sans text-[18px] sm:text-[20px] font-bold text-stone-900 dark:text-slate-100 leading-snug group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2">
            <Link href={`/${article.slug}`}>
              {article.title}
            </Link>
          </h4>

          <div className="flex items-center space-x-2 text-[10px] font-sans text-stone-400 dark:text-slate-500 pt-0.5">
            <span>{publishedDate}</span>
            <span>•</span>
            <Link
              href={authorHref}
              className="truncate hover:text-editorial-crimson dark:hover:text-red-400 hover:underline underline-offset-2 transition-colors"
            >
              {authorName}
            </Link>
          </div>
        </div>
      </article>
    );
  }

  // 5. MINIMAL TEXT-ONLY VARIANT
  if (variant === 'minimal') {
    return (
      <article className={`group py-3 border-b border-stone-100 dark:border-slate-800/80 last:border-0 space-y-1 ${className}`}>
        <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-500 dark:text-slate-400">
          <Link
            href={`/category/${categorySlug}`}
            className="text-editorial-crimson dark:text-red-400 uppercase font-bold tracking-wider hover:underline"
          >
            {categoryName}
          </Link>
          <span>•</span>
          <span>{publishedDate}</span>
        </div>
        <h4 className="font-sans text-[18px] sm:text-[20px] font-bold text-stone-900 dark:text-slate-100 group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
          <Link href={`/${article.slug}`}>
            {article.title}
          </Link>
        </h4>
      </article>
    );
  }

  // 6. DEFAULT GRID VARIANT (Standard 3-column / 4-column card)
  return (
    <article className={`group flex flex-col bg-white dark:bg-[#0e1626] border border-stone-200/80 dark:border-slate-800/80 rounded-lg overflow-hidden shadow-sm dark:shadow-none hover:shadow-md dark:hover:shadow-slate-900/50 hover:border-stone-300 dark:hover:border-slate-700 transition-all ${className}`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100 dark:bg-slate-900">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-slate-800 text-stone-400 dark:text-slate-500 font-sans">
            Media Bird
          </div>
        )}
        <div className="absolute top-3 left-3 z-10">
          <Link
            href={`/category/${categorySlug}`}
            className="inline-block px-2 py-0.5 bg-stone-900/90 dark:bg-slate-800/90 text-white font-sans text-[10px] uppercase tracking-wider font-bold rounded shadow-sm hover:bg-editorial-crimson dark:hover:bg-editorial-crimson transition-colors"
          >
            {categoryName}
          </Link>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 text-[11px] font-sans text-stone-500 dark:text-slate-400">
            <span>{publishedDate}</span>
            <span>•</span>
            <span>{readTime} min read</span>
          </div>

          <h3 className="font-sans text-[20px] font-bold text-stone-900 dark:text-white leading-snug group-hover:text-editorial-crimson dark:group-hover:text-red-400 transition-colors line-clamp-2">
            <Link href={`/${article.slug}`}>
              {article.title}
            </Link>
          </h3>

          {summary && (
            <p className="font-sans text-[16px] text-stone-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
              {summary}
            </p>
          )}
        </div>

        <div className="pt-2 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] font-sans text-stone-500 dark:text-slate-400">
          <Link
            href={authorHref}
            className="hover:text-editorial-crimson dark:hover:text-red-400 hover:underline underline-offset-2 transition-colors truncate max-w-[70%]"
          >
            {authorName}
          </Link>
          <Link href={`/${article.slug}`} className="text-editorial-crimson dark:text-red-400 font-semibold hover:underline">Read →</Link>
        </div>
      </div>
    </article>
  );
}
