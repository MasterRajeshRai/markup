'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Clock, Calendar, ArrowRight, ArrowUpRight, BookOpen,
  Sparkles, CheckCircle2, UserCheck, Tag, ShieldCheck,
  ChevronRight, Compass, Newspaper
} from 'lucide-react';
import { ArticleItem } from '@/lib/cms-client';

interface HomeBlogSectionProps {
  articles: ArticleItem[];
}

// Maps slugs or categories to high-definition featured images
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

  // Filter articles based on selected category
  const filtered = articles.filter((art) => {
    if (selectedCategory === 'all') return true;
    const cat = (art.category || '').toLowerCase();
    return cat.includes(selectedCategory);
  });

  // Use the first filtered article as the featured hero article, rest as companion articles
  const featuredArticle = filtered[0] || articles[0];
  const companionArticles = filtered.slice(1, 5);

  const heroImage = getArticleFeaturedImage(featuredArticle.slug, featuredArticle.category);
  const heroAvatar = getAuthorAvatar(featuredArticle.byline);

  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-9 sm:space-y-11 select-none">
      {/* ── Soft Ambient Glows ── */}
      <div
        className="absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 right-10 w-96 h-96 rounded-full bg-gradient-to-tr from-[#00296b]/8 via-purple-300/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER (THEME BRAND ALIGNMENT) ── */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#00296b]/10 pb-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] border border-[#003f88]/20 dark:border-purple-800/60 text-[10.5px] font-bold tracking-wider uppercase">
            <Newspaper className="h-3.5 w-3.5 text-[#00296b]" />
            <span>THOUGHT LEADERSHIP • TAX &amp; REGULATORY INTELLIGENCE</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight text-[#00296b] dark:text-white font-display leading-[1.2]">
            Tax Insights &amp; Regulatory Guides{' '}
            <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold block sm:inline">
              Direct from Partners.
            </span>
          </h2>

          <p className="text-xs sm:text-sm text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal">
            Practical statutory analysis, mathematical regime comparisons, and procedural checklists authored by CA Deepesh Varshney and CS Kavita Parmar.
          </p>
        </div>

        <Link
          href="/articles"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] text-white text-xs font-bold transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 shrink-0 self-start md:self-auto group"
        >
          <span>Browse All Insights ({articles.length})</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* ── 2. CATEGORY PILLS FILTER BAR ── */}
      <div className="flex flex-wrap items-center gap-2 z-10 relative">
        <span className="text-xs font-bold text-gray-500 mr-1 hidden sm:inline">Topics:</span>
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
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              selectedCategory === tab.key
                ? 'bg-[#00296b] text-white shadow-xs'
                : 'bg-white dark:bg-[#15171c] text-gray-600 dark:text-purple-200 hover:text-[#00296b] dark:hover:text-white border border-purple-100 dark:border-purple-900/50 hover:border-purple-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── 3. ASYMMETRIC EDITORIAL SHOWCASE (HERO LEAD + COMPANION GRID) ── */}
      <div className="relative z-10 grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* ── A. HERO FEATURED ARTICLE (7 COLS) ── */}
        <div className="lg:col-span-7 flex flex-col">
          <Link
            href={`/articles/${featuredArticle.slug}`}
            className="group relative rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-purple-900/40 hover:border-[#003f88]/50 dark:hover:border-[#4cc9f0]/40 shadow-[0_12px_36px_rgba(0, 41, 107, 0.08)] hover:shadow-[0_24px_55px_rgba(0, 41, 107, 0.15)] hover:-translate-y-1.5 transition-all duration-400 overflow-hidden flex flex-col justify-between flex-1"
          >
            {/* Top Featured Image Banner */}
            <div className="relative aspect-[16/9] sm:aspect-[16/10] w-full overflow-hidden bg-purple-900">
              <Image
                src={heroImage}
                alt={featuredArticle.title}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover group-hover:scale-106 transition-transform duration-700 ease-out"
                priority
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#00296b] via-[#00296b]/40 to-transparent" />

              {/* Top Badges */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-[#00296b] font-bold text-[11px] uppercase tracking-wider shadow-sm">
                  <Sparkles className="h-3 w-3" />
                  <span>Featured Analysis</span>
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#00296b] font-semibold text-[11px] shadow-sm">
                  <Calendar className="h-3 w-3 text-[#003f88]" />
                  <span>{formatDate(featuredArticle.publishedAt)}</span>
                </span>
              </div>

              {/* Bottom Overlaid Metadata in Image */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold uppercase tracking-wider text-purple-200">
                    {featuredArticle.category}
                  </span>
                  <span className="text-white/60 text-xs">•</span>
                  <span className="text-xs text-purple-200 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#4cc9f0]" />
                    {featuredArticle.readTime || 6} min read
                  </span>
                </div>
              </div>
            </div>

            {/* Article Content Body */}
            <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors leading-snug font-display">
                  {featuredArticle.title}
                </h3>

                <p className="text-xs sm:text-[13.5px] text-gray-600 dark:text-purple-200/80 leading-relaxed font-normal">
                  {featuredArticle.summary}
                </p>
              </div>

              {/* Author & Read Action Footer */}
              <div className="pt-4 border-t border-purple-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden border-2 border-[#003f88]/30 shrink-0 shadow-2xs">
                    <Image
                      src={heroAvatar}
                      alt={featuredArticle.byline}
                      fill
                      className="object-cover"
                      sizes="40px"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors leading-tight">
                      {featuredArticle.byline}
                    </h4>
                    <span className="text-[11px] text-gray-500 dark:text-purple-300 leading-tight block">
                      {featuredArticle.authorRole}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] group-hover:text-[#003f88] group-hover:translate-x-1 transition-all">
                  <span>Read Analysis</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* ── B. COMPANION ARTICLES LIST (5 COLS) ── */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {companionArticles.slice(0, 3).map((art, idx) => {
            const artImage = getArticleFeaturedImage(art.slug, art.category);
            const artAvatar = getAuthorAvatar(art.byline);

            return (
              <Link
                key={art.id}
                href={`/articles/${art.slug}`}
                className="group relative rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-purple-900/40 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 p-4 sm:p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col sm:flex-row gap-4 items-stretch overflow-hidden"
              >
                {/* Thumbnail Featured Image */}
                <div className="relative aspect-[16/10] sm:aspect-square sm:w-32 rounded-xl overflow-hidden bg-purple-100 shrink-0">
                  <Image
                    src={artImage}
                    alt={art.title}
                    fill
                    sizes="(min-width: 640px) 130px, 100vw"
                    className="object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#00296b]/60 to-transparent sm:hidden" />
                  <span className="absolute top-2 left-2 text-[9.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/95 text-[#00296b] shadow-xs sm:hidden">
                    {art.category}
                  </span>
                </div>

                {/* Content Details */}
                <div className="flex-1 flex flex-col justify-between space-y-2 min-w-0">
                  <div className="space-y-1">
                    <div className="hidden sm:flex items-center justify-between text-[11px]">
                      <span className="font-bold uppercase tracking-wider text-[#00296b] dark:text-[#4cc9f0] text-[10px]">
                        {art.category}
                      </span>
                      <span className="text-gray-400 font-mono text-[10.5px]">
                        {art.readTime || 5} min read
                      </span>
                    </div>

                    <h4 className="font-bold text-sm sm:text-[14.5px] text-[#00296b] dark:text-white group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors leading-snug line-clamp-2 font-display">
                      {art.title}
                    </h4>

                    <p className="text-[11.5px] text-gray-500 dark:text-purple-300/80 line-clamp-2 leading-relaxed">
                      {art.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-purple-50 text-[11px] text-gray-500">
                    <div className="flex items-center gap-1.5 truncate">
                      <div className="relative h-5 w-5 rounded-full overflow-hidden shrink-0">
                        <Image
                          src={artAvatar}
                          alt={art.byline}
                          fill
                          className="object-cover"
                          sizes="20px"
                        />
                      </div>
                      <span className="truncate">{art.byline.split(',')[0]}</span>
                    </div>

                    <span className="text-[#00296b] dark:text-[#4cc9f0] group-hover:translate-x-1 transition-transform font-bold text-xs shrink-0 flex items-center gap-0.5">
                      <span>Read</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}

          {/* Quick Regulatory Briefing CTA Card */}
          <div className="rounded-2xl bg-gradient-to-br from-[#E8EFF7] to-purple-100/60 dark:from-[#1a1d24] dark:to-[#1a1d24] border border-[#003f88]/20 dark:border-purple-800/50 p-4 sm:p-5 flex items-center justify-between gap-3 text-left">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#00296b] dark:text-[#4cc9f0] uppercase tracking-wider block">
                STATUTORY NOTICES &amp; ADVISORY
              </span>
              <p className="text-xs font-bold text-[#00296b] dark:text-white">
                Need custom advice on tax regime selection or audit prep?
              </p>
            </div>
            <Link
              href="/contact"
              className="px-3.5 py-2 rounded-xl bg-[#00296b] hover:bg-[#003f88] text-white text-xs font-bold shrink-0 shadow-xs hover:shadow transition-all"
            >
              Consult Partners
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
