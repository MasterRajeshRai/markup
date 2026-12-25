'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Clock,
  Calendar,
  ArrowRight,
  Newspaper,
} from 'lucide-react';
import { ArticleItem } from '@/lib/cms-client';
import { InsightCoverPlaceholder } from '@/components/insight-cover-placeholder';

interface HomeBlogSectionProps {
  articles: ArticleItem[];
}

export function getArticleFeaturedImage(slug: string, category: string): string {
  const s = (slug || '').toLowerCase();
  const c = (category || '').toLowerCase();

  if (s.includes('tax-regime') || s.includes('income-tax') || c.includes('income tax')) {
    return '/services/income-tax-advisory.jpg';
  }
  if (s.includes('gst') || s.includes('itc') || c.includes('gst')) {
    return '/services/gst-compliance.jpg';
  }
  if (s.includes('audit') || c.includes('audit')) {
    return '/services/audit-assurance.jpg';
  }
  if (s.includes('startup') || s.includes('dpiit') || c.includes('startup')) {
    return '/services/startup-sme-support.jpg';
  }
  if (s.includes('corporate') || s.includes('governance') || c.includes('corporate')) {
    return '/services/company-incorporation.jpg';
  }
  return '/images/consultation.jpg';
}

function getAuthorAvatar(byline: string): string {
  const lower = (byline || '').toLowerCase();
  if (lower.includes('deepesh')) return '/team/ca-deepesh-varshney.jpg';
  if (lower.includes('kavita')) return '/team/cs-kavita-parmar.jpg';
  if (lower.includes('himanshu')) return '/team/ca-himanshu-gupta.jpg';
  if (lower.includes('vikas')) return '/team/ca-vikas-mittal.jpg';
  return '/team/ca-deepesh-varshney.jpg';
}

function formatDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent Update';
  }
}

export function HomeBlogSection({ articles }: HomeBlogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filtered = articles.filter((art) => {
    if (selectedCategory === 'all') return true;
    const cat = (art.category || '').toLowerCase();
    return cat.includes(selectedCategory);
  });

  const featuredArticle = filtered[0] || articles[0];
  const companionArticles = filtered.slice(1, 5);

  const heroAvatar = getAuthorAvatar(featuredArticle.byline);

  return (
    <div className="relative w-full max-w-7xl mx-auto min-w-0 space-y-8 sm:space-y-11 select-none">
      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#00296b]/10 dark:border-white/10 pb-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.06] text-[#003f88] dark:text-blue-200 border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold tracking-[0.14em] uppercase">
            <Newspaper className="h-3.5 w-3.5" />
            <span>Insights &amp; Regulatory Updates</span>
          </div>

          <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] text-[#00296b] dark:text-white font-display leading-[1.24]">
            Tax Insights &amp; Regulatory Guides{' '}
            <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1 block sm:inline">
              Direct from Partners.
            </em>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Practical statutory analysis, mathematical regime comparisons, and procedural checklists authored by CA Deepesh Varshney and CS Kavita Parmar.
          </p>
        </div>

        <Link
          href="/insights"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] text-xs font-bold transition-all shadow-sm hover:-translate-y-0.5 shrink-0 self-start md:self-auto group"
        >
          <span>Browse All Insights ({articles.length})</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Category Filter Pills — swipeable single row on mobile */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 z-10 relative w-full min-w-0 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1 hidden sm:inline">Topics:</span>
        {[
          { key: 'all', label: 'All Articles' },
          { key: 'income', label: 'Income Tax' },
          { key: 'gst', label: 'GST & Indirect Tax' },
          { key: 'audit', label: 'Statutory Audit' },
          { key: 'startup', label: 'Startup & Corporate' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setSelectedCategory(tab.key)}
            className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === tab.key
                ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] shadow-sm'
                : 'bg-white dark:bg-[#15171c] text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Asymmetric Editorial Showcase — flex-col on mobile avoids grid min-width blowout */}
      <div className="relative z-10 flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch w-full min-w-0">
        {/* Featured Article (7 cols) */}
        <div className="lg:col-span-7 flex flex-col h-full w-full min-w-0">
          <Link
            href={`/insights/${featuredArticle.slug}`}
            className="group relative h-full w-full min-w-0 rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25 shadow-[0_12px_36px_rgba(0,41,107,0.08)] dark:shadow-none hover:shadow-[0_24px_55px_rgba(0,41,107,0.14)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col flex-1"
          >
            <div className="relative aspect-[16/9] lg:aspect-auto lg:flex-1 min-h-[200px] sm:min-h-[260px] w-full overflow-hidden">
              <InsightCoverPlaceholder
                category={featuredArticle.category}
                slug={featuredArticle.slug}
                title={featuredArticle.title}
                coverImage={featuredArticle.coverImage}
                variant="featured"
                badgeText="Featured Analysis"
                className="w-full h-full min-h-[200px] sm:min-h-[260px]"
              />
            </div>

            <div className="p-5 sm:p-7 shrink-0 flex flex-col justify-between space-y-4 min-w-0">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    {formatDate(featuredArticle.publishedAt)}
                  </span>
                  <span className="opacity-40">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                    {featuredArticle.readTime || 6} min read
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white group-hover:text-[#00509d] dark:group-hover:text-blue-200 transition-colors leading-snug font-display">
                  {featuredArticle.title}
                </h3>

                <p className="text-xs sm:text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border border-[#00296b]/20 dark:border-white/20 shrink-0">
                    <Image
                      src={heroAvatar}
                      alt={featuredArticle.byline}
                      fill
                      className="object-cover object-top"
                      sizes="40px"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-[#00296b] dark:text-white leading-tight truncate">
                      {featuredArticle.byline}
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight block truncate">
                      {featuredArticle.authorRole}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-blue-200 group-hover:translate-x-1 transition-all shrink-0">
                  <span>Read Analysis</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Companion Articles List (5 cols — horizontal swipe carousel on mobile) */}
        <div className="lg:col-span-5 flex flex-col gap-4 h-full w-full min-w-0">
          <div className="flex flex-row lg:flex-col w-full min-w-0 overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3.5 pb-1 lg:pb-0 lg:gap-4 lg:overflow-visible lg:flex-1">
          {companionArticles.slice(0, 3).map((art) => {
            const artAvatar = getAuthorAvatar(art.byline);

            return (
              <Link
                key={art.id}
                href={`/insights/${art.slug}`}
                className="snap-start shrink-0 w-[82%] max-w-[300px] lg:w-full lg:max-w-none group relative lg:flex-1 rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25 p-4 sm:p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col sm:flex-row gap-4 items-stretch overflow-hidden"
              >
                <div className="relative aspect-[16/10] sm:aspect-auto sm:w-32 sm:self-stretch rounded-xl overflow-hidden shrink-0 min-h-[112px]">
                  <InsightCoverPlaceholder
                    category={art.category}
                    slug={art.slug}
                    title={art.title}
                    coverImage={art.coverImage}
                    variant="thumb"
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 flex flex-col justify-between space-y-2 min-w-0">
                  <div className="space-y-1">
                    <div className="hidden sm:flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-[#003f88] dark:text-blue-200 text-[10px]">
                        {art.category}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 font-mono text-[10.5px]">
                        {art.readTime || 5} min read
                      </span>
                    </div>

                    <h4 className="font-bold text-sm sm:text-[14.5px] text-[#00296b] dark:text-white group-hover:text-[#00509d] dark:group-hover:text-blue-200 transition-colors leading-snug line-clamp-2 font-display">
                      {art.title}
                    </h4>

                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {art.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#00296b]/8 dark:border-white/8 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 truncate">
                      <div className="relative h-5 w-5 rounded-full overflow-hidden shrink-0">
                        <Image
                          src={artAvatar}
                          alt={art.byline}
                          fill
                          className="object-cover object-top"
                          sizes="20px"
                        />
                      </div>
                      <span className="truncate">{art.byline.split(',')[0]}</span>
                    </div>

                    <span className="text-[#00296b] dark:text-blue-200 group-hover:translate-x-1 transition-transform font-bold text-xs shrink-0 flex items-center gap-0.5">
                      <span>Read</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
          </div>
          <p className="lg:hidden -mt-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Swipe to read more insights →
          </p>

          <div className="shrink-0 w-full min-w-0 rounded-2xl bg-[#F6F8FC] dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#003f88] dark:text-blue-200 uppercase tracking-[0.14em] block">
                Statutory Notices &amp; Advisory
              </span>
              <p className="text-xs font-bold text-[#00296b] dark:text-white">
                Need custom advice on tax regime selection or audit prep?
              </p>
            </div>
            <Link
              href="/contact"
              className="px-3.5 py-2 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] text-xs font-bold shrink-0 shadow-sm transition-all"
            >
              Consult Partners
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
