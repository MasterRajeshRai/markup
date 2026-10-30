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
    <div className="bg-[#FAFAF6] text-[#023C6C] min-h-screen">
      {/* Hero Header */}
      <section className="bg-[#F5F3EC] relative overflow-hidden border-b border-gray-200">
        <div className="absolute inset-0 dot-grid opacity-40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative pt-4 pb-14 sm:pb-16 space-y-6">
          <Breadcrumbs tone="light" items={[{ label: 'Insights & Updates' }]} />

          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-[#EDF7EA] text-[#023C6C] border border-[#66AC4C]/40">
              <BookOpen className="h-3.5 w-3.5 text-[#66AC4C]" />
              <span>Statutory & Practice Analysis</span>
            </div>

            <h1 className="heading-xl">
              Insights, Circulars &{' '}
              <span className="text-[#66AC4C]">Compliance Guides</span>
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
                className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-7 flex flex-col justify-between group hover:border-[#66AC4C] hover:shadow-xl transition-all duration-300 relative overflow-hidden"
              >
                {/* Decorative top accent line on hover */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#023C6C] to-[#66AC4C] opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="space-y-4">
                  {/* Category & Read Time */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase px-3 py-1 rounded-full bg-[#EDF7EA] text-[#023C6C] border border-[#66AC4C]/30">
                      {art.category || 'Tax Advisory'}
                    </span>
                    <span className="text-xs text-gray-500 font-mono flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#66AC4C]" />
                      <span>{art.readTime || 5} min read</span>
                    </span>
                  </div>

                  {/* Article Title */}
                  <h2 className="text-lg sm:text-xl font-bold text-[#023C6C] group-hover:text-[#66AC4C] transition-colors leading-snug line-clamp-2">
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
                      {art.taxonomies.map((t) => (
                        <span
                          key={t.id}
                          className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 border border-gray-200"
                        >
                          #{t.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Meta & Author Info */}
                <div className="pt-6 mt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-2.5">
                    {avatar ? (
                      <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-[#66AC4C]/40 shrink-0">
                        <Image
                          src={avatar}
                          alt={art.byline}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      </div>
                    ) : (
                      <div className="h-9 w-9 rounded-full bg-[#EDF7EA] border border-[#66AC4C]/40 flex items-center justify-center font-bold text-xs text-[#023C6C] shrink-0">
                        {art.byline.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="leading-tight">
                      <span className="text-[#023C6C] font-semibold block">{art.byline}</span>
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
        <div className="p-6 rounded-2xl bg-[#F5F3EC] border border-[#66AC4C]/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-[#66AC4C] shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600 leading-relaxed max-w-2xl">
              <strong className="text-[#023C6C]">ICAI Professional Compliance Note: </strong>
              The articles published on this platform are compiled strictly for academic, informational, and statutory awareness purposes. They do not constitute formal legal or tax opinions.
            </p>
          </div>
          <Link
            href="/contact"
            className="btn-green !text-xs !px-5 !py-2.5 whitespace-nowrap shrink-0"
          >
            Submit an Enquiry <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
