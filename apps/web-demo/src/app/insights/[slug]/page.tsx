import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Clock,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  Tag,
} from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { BlockRenderer } from '@/components/block-renderer';
import {
  InsightSidebar,
  ReadingProgressBar,
  ShareActions,
  type TocItem,
} from '@/components/insight-sidebar';
import { InsightCoverPlaceholder } from '@/components/insight-cover-placeholder';

export const dynamic = 'force-dynamic';

interface InsightPageProps {
  params: Promise<{ slug: string }>;
}

function getAuthorAvatar(byline: string) {
  const lower = (byline || '').toLowerCase();
  if (lower.includes('deepesh')) return '/team/ca-deepesh-varshney.jpg';
  if (lower.includes('kavita')) return '/team/cs-kavita-parmar.jpg';
  if (lower.includes('himanshu')) return '/team/ca-himanshu-gupta.jpg';
  if (lower.includes('vikas')) return '/team/ca-vikas-mittal.jpg';
  return null;
}

function slugifyHeading(text: string, fallbackIndex: number) {
  const base = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return base || `section-${fallbackIndex}`;
}

export async function generateMetadata({ params }: InsightPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await cmsClient.getArticle(slug);
  if (!article) return { title: 'Insight Not Found' };

  return {
    title: `${article.title} | Deevars Insights`,
    description: article.summary,
    alternates: { canonical: `https://deevars.com/insights/${article.slug}` },
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `https://deevars.com/insights/${article.slug}`,
      type: 'article',
      publishedTime: article.publishedAt,
      authors: [article.byline],
    },
  };
}

export default async function InsightDetailPage({ params }: InsightPageProps) {
  const { slug } = await params;
  const article = await cmsClient.getArticle(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await cmsClient.getArticles();
  const relatedArticles = allArticles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const authorAvatar = getAuthorAvatar(article.byline);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: article.byline,
      jobTitle: article.authorRole,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Deepesh Varshney & Co., Chartered Accountants',
      url: 'https://deevars.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://deevars.com/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://deevars.com/insights/${article.slug}`,
    },
  };

  const rawBlocks = Array.isArray(article.blocks) ? article.blocks : [];
  // Skip redundant leading hero block inside the article body since the page header renders it
  const blocks = rawBlocks.filter((b: any, idx: number) => !(idx === 0 && b?.type === 'hero'));

  const usedIds = new Set<string>();
  const headingAnchorMap = new Map<number, string>();
  const tocItems: TocItem[] = [];

  blocks.forEach((b: any, idx: number) => {
    if (b?.type === 'heading' && (b?.data?.level || 2) === 2 && b?.data?.text) {
      let id = slugifyHeading(b.data.text, idx + 1);
      if (usedIds.has(id)) id = `${id}-${idx + 1}`;
      usedIds.add(id);
      headingAnchorMap.set(idx, id);
      tocItems.push({ id, label: b.data.text });
    }
  });

  tocItems.push({ id: 'statutory-notice', label: 'Statutory Notice' });

  const publishedDateLabel = new Date(article.publishedAt).toLocaleDateString('en-IN', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="bg-white dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] min-h-screen transition-colors duration-300">
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* ── 1. CLEAN FULL-WIDTH EDITORIAL HEADER ── */}
      <header className="relative bg-[#F6F8FC] dark:bg-[#111318] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[34rem] h-[34rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-10 sm:pb-12 relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Breadcrumbs
              tone="light"
              items={[
                { label: 'Insights', url: '/insights' },
                { label: article.title },
              ]}
            />
            <Link
              href="/insights"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#003f88] dark:text-blue-200 hover:text-[#00296b] dark:hover:text-white transition-colors print:hidden"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Insights</span>
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-5">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] px-3 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[#003f88] dark:text-slate-200 border border-[#00296b]/12 dark:border-white/12">
                  {article.category || 'Tax Advisory'}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                  {publishedDateLabel}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-mono inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200" />
                  {article.readTime || 5} min read
                </span>
              </div>

              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] font-semibold tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                {article.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                {article.summary}
              </p>

              {/* Author Line */}
              <div className="pt-2 flex items-center gap-3.5">
                {authorAvatar ? (
                  <div className="relative h-11 w-11 rounded-full overflow-hidden border border-[#00296b]/15 dark:border-white/20 shrink-0">
                    <Image
                      src={authorAvatar}
                      alt={article.byline}
                      fill
                      className="object-cover object-top"
                      sizes="44px"
                    />
                  </div>
                ) : (
                  <div className="h-11 w-11 rounded-full bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center font-bold text-xs font-display shrink-0">
                    {article.byline.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="leading-tight">
                  <span className="font-bold text-[#00296b] dark:text-white block text-sm font-display">
                    {article.byline}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 text-xs">{article.authorRole}</span>
                </div>
              </div>
            </div>

            {/* Right Header Quick-Share Bar */}
            <div className="lg:col-span-4 lg:flex lg:flex-col lg:items-end gap-2 print:hidden">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400 mb-2 lg:mb-0">
                Share This Briefing
              </p>
              <ShareActions title={article.title} slug={article.slug} variant="row" />
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. OPEN EDITORIAL 8 / 4 READING LAYOUT (SINGLE HAIRLINE DIVIDER) ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 xl:gap-14 items-start">
          {/* LEFT 8 COLS: Pure Editorial Prose */}
          <div className="lg:col-span-8 space-y-10 min-w-0">
            {/* Featured Cover Image Placeholder */}
            <InsightCoverPlaceholder
              category={article.category}
              slug={article.slug}
              title={article.title}
              coverImage={article.coverImage}
              variant="hero"
              className="aspect-[16/9] w-full rounded-2xl sm:rounded-3xl border border-[#00296b]/12 dark:border-white/10 shadow-[0_14px_40px_rgba(0,41,107,0.08)] dark:shadow-none"
            />

            <article className="text-slate-700 dark:text-slate-300 leading-[1.82] text-[15.5px] sm:text-base max-w-[68ch] [&>*:first-child]:mt-0">
              {blocks.map((block: any, idx: number) => (
                <BlockRenderer
                  key={block.id || idx}
                  block={block}
                  anchorId={headingAnchorMap.get(idx)}
                />
              ))}
            </article>

            {/* Topic Tags */}
            {article.taxonomies && article.taxonomies.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mr-1">
                  <Tag className="h-3 w-3" />
                  Topics:
                </span>
                {article.taxonomies.map((tax) => (
                  <span
                    key={tax.id}
                    className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#F6F8FC] dark:bg-white/[0.06] text-[#00296b] dark:text-slate-200 border border-[#00296b]/10 dark:border-white/10"
                  >
                    {tax.name}
                  </span>
                ))}
              </div>
            )}

            {/* End-of-Article Share Bar */}
            <ShareActions title={article.title} slug={article.slug} variant="footer" />

            {/* Clean Author Strip */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                {authorAvatar ? (
                  <div className="relative h-14 w-14 rounded-full overflow-hidden border border-[#00296b]/15 dark:border-white/20 shrink-0">
                    <Image
                      src={authorAvatar}
                      alt={article.byline}
                      fill
                      className="object-cover object-top"
                      sizes="56px"
                    />
                  </div>
                ) : (
                  <div className="h-14 w-14 rounded-full bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] flex items-center justify-center font-bold text-sm font-display shrink-0">
                    {article.byline.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#003f88] dark:text-blue-200">
                    Author
                  </p>
                  <p className="text-base font-bold font-display text-[#00296b] dark:text-white">
                    {article.byline}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {article.authorRole} · Deepesh Varshney &amp; Co., Chartered Accountants
                  </p>
                </div>
              </div>
              <Link
                href="/about"
                className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#003f88] dark:text-blue-200 hover:text-[#00296b] dark:hover:text-white transition-colors"
              >
                <span>Practice Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Statutory Notice */}
            <div
              id="statutory-notice"
              className="scroll-mt-28 p-5 sm:p-6 rounded-2xl bg-[#F6F8FC] dark:bg-[#15171c] border-l-[3px] border-[#00296b] dark:border-blue-300 text-xs text-slate-600 dark:text-slate-400 leading-relaxed space-y-1.5"
            >
              <div className="flex items-center gap-2 text-[#00296b] dark:text-white font-bold text-xs uppercase tracking-[0.12em]">
                <ShieldCheck className="h-4 w-4 text-[#003f88] dark:text-blue-200" />
                <span>Statutory Notice &amp; Disclaimer</span>
              </div>
              <p>
                The views and interpretations expressed in this insight are intended strictly for educational and informational purposes under the Chartered Accountants Act 1949 and do not constitute formal legal or tax counsel. Readers must evaluate their specific circumstances with a qualified Chartered Accountant before acting on these principles.
              </p>
            </div>
          </div>

          {/* RIGHT 4 COLS: Open Sticky Sidebar */}
          <InsightSidebar
            tocItems={tocItems}
            title={article.title}
            slug={article.slug}
          />
        </div>
      </main>

      {/* ── 3. FULL-WIDTH RELATED INSIGHTS BAND ── */}
      {relatedArticles.length > 0 && (
        <section className="bg-[#F6F8FC] dark:bg-[#111318] border-t border-[#00296b]/10 dark:border-white/10 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
                  Continue Reading
                </p>
                <h2 className="font-bold text-2xl sm:text-3xl text-[#00296b] dark:text-white font-display tracking-tight">
                  Related Practice Insights
                </h2>
              </div>
              <Link
                href="/insights"
                className="shrink-0 text-xs font-bold text-[#003f88] dark:text-blue-200 hover:text-[#00296b] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <span>View All Insights</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/insights/${rel.slug}`}
                  className="group rounded-2xl overflow-hidden bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25 flex flex-col justify-between hover:-translate-y-0.5 transition-all duration-300"
                >
                  <InsightCoverPlaceholder
                    category={rel.category}
                    slug={rel.slug}
                    title={rel.title}
                    coverImage={rel.coverImage}
                    variant="card"
                    className="aspect-[16/9] w-full border-b border-[#00296b]/8 dark:border-white/8"
                  />
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
                        <span className="text-[#00509d] dark:text-blue-200">{rel.category}</span>
                        <span className="font-mono text-slate-400 dark:text-slate-500 font-medium">
                          {rel.readTime || 5} min
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-[#00296b] dark:text-white line-clamp-2 leading-snug font-display">
                        {rel.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {rel.summary}
                      </p>
                    </div>
                    <div className="pt-3.5 border-t border-[#00296b]/8 dark:border-white/8 text-xs text-[#00296b] dark:text-white flex items-center justify-between font-bold">
                      <span>Read Insight</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
