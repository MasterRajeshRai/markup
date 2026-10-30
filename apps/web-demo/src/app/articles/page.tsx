import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, ArrowRight, BookOpen, ShieldCheck, Tag } from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tax Insights, Circulars & Regulatory Updates | Deevars',
  description:
    'Expert analysis on Indian direct taxation, GST amendments, Companies Act compliance, and startup advisory by Deepesh Varshney & Co., Chartered Accountants.',
  openGraph: {
    title: 'Tax Insights & Regulatory Updates | Deevars Chartered Accountants',
    description:
      'Authoritative statutory explainers and compliance guides for Indian taxpayers, founders, and corporate boards.',
    url: 'https://deevars.com/articles',
  },
  alternates: { canonical: 'https://deevars.com/articles' },
};

function getAuthorAvatar(byline: string) {
  const lower = byline.toLowerCase();
  if (lower.includes('deepesh')) return '/team/ca-deepesh-varshney.jpg';
  if (lower.includes('kavita')) return '/team/cs-kavita-parmar.jpg';
  if (lower.includes('himanshu')) return '/team/ca-himanshu-gupta.jpg';
  if (lower.includes('vikas')) return '/team/ca-vikas-mittal.jpg';
  return null;
}

export default async function ArticlesPage() {
  const articles = await cmsClient.getArticles();

  return (
    <div className="bg-[#F8F9FE] text-[#1e1045] min-h-screen">
      {/* Hero Header */}
      <section className="bg-white relative overflow-hidden border-b border-purple-100">
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative pt-4 pb-14 sm:pb-16 space-y-6">
          <Breadcrumbs tone="light" items={[{ label: 'Insights & Updates' }]} />

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/30">
              <BookOpen className="h-3.5 w-3.5 text-[#3f37c9]" />
              <span>Statutory &amp; Practice Analysis</span>
            </div>

            <h1 className="heading-xl font-display">
              Insights, Circulars &amp;{' '}
              <span className="text-[#3f37c9] block mt-1">Compliance Guides</span>
            </h1>

            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              Objective commentary, decision frameworks, and regulatory breakdowns authored by CA Deepesh Varshney, CS Kavita Parmar, and the Deevars practice team to guide businesses through Indian statutory developments.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {articles.map((art) => {
            const avatar = getAuthorAvatar(art.byline);
            return (
              <article
                key={art.id}
                className="bg-white border border-purple-100 rounded-3xl p-6 sm:p-7 flex flex-col justify-between group hover:border-[#3f37c9]/50 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
              >
                {/* Decorative top accent line on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="space-y-4">
                  {/* Category & Read Time */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/25">
                      {art.category || 'Tax Advisory'}
                    </span>
                    <span className="text-xs text-gray-500 font-mono flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#3f37c9]" />
                      <span>{art.readTime || 5} min read</span>
                    </span>
                  </div>

                  {/* Article Title */}
                  <h2 className="text-lg sm:text-xl font-bold text-[#1e1045] group-hover:text-[#3a0ca3] transition-colors leading-snug line-clamp-2 font-display">
                    <Link href={`/articles/${art.slug}`} className="focus:outline-none">
                      {art.title}
                    </Link>
                  </h2>

                  {/* Article Summary */}
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                    {art.summary}
                  </p>

                  {/* Taxonomy Tags */}
                  {art.taxonomies && art.taxonomies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {art.taxonomies.map((t: any) => (
                        <span
                          key={t.id}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100"
                        >
                          #{t.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Meta & Author Info */}
                <div className="pt-6 mt-6 border-t border-purple-50 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-2.5">
                    {avatar ? (
                      <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-[#3f37c9]/40 shrink-0">
                        <Image
                          src={avatar}
                          alt={art.byline}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      </div>
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-[#EDE9FE] border border-[#3f37c9]/30 flex items-center justify-center font-bold text-xs text-[#3a0ca3] shrink-0">
                        {art.byline.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="leading-tight">
                      <span className="text-[#1e1045] font-bold block">{art.byline}</span>
                      <span className="text-[10px] text-gray-500">{art.authorRole || 'Deevars Practice'}</span>
                    </div>
                  </div>

                  <span className="font-mono text-[11px] text-gray-400 shrink-0">
                    {new Date(art.publishedAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Notice & Disclaimer Box */}
        <div className="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#3a0ca3] shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">
              <strong className="text-[#1e1045]">ICAI Professional Compliance Note: </strong>
              The articles published on this platform are compiled strictly for academic, informational, and statutory awareness purposes. They do not constitute formal legal or tax opinions.
            </p>
          </div>
          <Link
            href="/contact"
            className="btn-primary !text-xs !px-5 !py-2.5 whitespace-nowrap shrink-0"
          >
            Submit an Enquiry <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
