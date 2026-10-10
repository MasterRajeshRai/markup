import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Calendar, User, ArrowRight, BookOpen } from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tax Insights, Circulars & Regulatory Updates | Deevars',
  description:
    'Expert analysis on Indian direct taxation, GST amendments, Companies Act compliance, and startup tax exemptions by Deevars Chartered Accountants.',
  openGraph: {
    title: 'Tax Insights & Regulatory Updates | Deevars Chartered Accountants',
    description:
      'Authoritative statutory explainers and compliance guides for Indian taxpayers, founders, and finance directors.',
    url: 'https://deevars.com/articles',
  },
};

export default async function ArticlesPage() {
  const articles = await cmsClient.getArticles();

  return (
    <div className="py-10 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
      <Breadcrumbs items={[{ label: 'Insights & Updates' }]} />

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30">
          <BookOpen className="h-3.5 w-3.5 text-amber-400" />
          <span>Statutory & Tax Analysis</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
          Insights, Circulars & Compliance Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
          In-depth commentary, practical compliance checklists, and statutory circular breakdowns authored by our practice team.
        </p>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {articles.map((art) => (
          <article
            key={art.id}
            className="deevars-card p-8 rounded-3xl flex flex-col justify-between group hover:border-amber-500/40"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase px-2.5 py-1 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
                  {art.category || 'Tax Advisory'}
                </span>
                <span className="text-xs text-slate-500 font-mono flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{art.readTime || 5} min read</span>
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
                <Link href={`/articles/${art.slug}`}>
                  {art.title}
                </Link>
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                {art.summary}
              </p>

              {/* Taxonomy Tags */}
              {art.taxonomies && art.taxonomies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {art.taxonomies.map((t) => (
                    <span
                      key={t.id}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700/80"
                    >
                      #{t.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[10px] text-amber-400">
                  {art.byline.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <span className="text-slate-200 font-medium block leading-tight">{art.byline}</span>
                  <span className="text-[10px] text-slate-500">{art.authorRole || 'Deevars Practice'}</span>
                </div>
              </div>

              <span className="font-mono text-[11px] text-slate-500">
                {new Date(art.publishedAt).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
