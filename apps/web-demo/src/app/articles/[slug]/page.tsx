import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Clock, Calendar, User, ArrowLeft, ArrowRight, ShieldCheck, Share2 } from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { BlockRenderer } from '@/components/block-renderer';

export const dynamic = 'force-dynamic';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await cmsClient.getArticle(slug);
  if (!article) return { title: 'Insight Not Found' };

  return {
    title: `${article.title} | Deevars Insights`,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `https://deevars.com/articles/${article.slug}`,
      type: 'article',
      publishedTime: article.publishedAt,
      authors: [article.byline],
    },
  };
}

export default async function ArticleDetailPage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await cmsClient.getArticle(slug);

  if (!article) {
    notFound();
  }

  const allArticles = await cmsClient.getArticles();
  const relatedArticles = allArticles.filter((a) => a.slug !== article.slug).slice(0, 2);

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
      name: 'Deevars & Co., Chartered Accountants',
      url: 'https://deevars.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://deevars.com/logo.png',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://deevars.com/articles/${article.slug}`,
    },
  };

  const blocks = Array.isArray(article.blocks) ? article.blocks : [];

  return (
    <div className="py-10 px-4 sm:px-6 max-w-4xl mx-auto space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <Breadcrumbs
        items={[
          { label: 'Insights', url: '/articles' },
          { label: article.title },
        ]}
      />

      {/* Article Header & Metadata */}
      <header className="space-y-4 border-b border-slate-800 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
            {article.category || 'Tax Advisory'}
          </span>
          <span className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>{article.readTime || 5} min read</span>
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-[1.2]">
          {article.title}
        </h1>

        <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-serif italic border-l-2 border-amber-400/60 pl-4 py-1">
          {article.summary}
        </p>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center font-bold text-xs text-amber-400">
              {article.byline.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <span className="font-bold text-white block text-sm">{article.byline}</span>
              <span className="text-slate-400 text-xs">{article.authorRole}</span>
            </div>
          </div>

          <div className="font-mono text-xs text-slate-400">
            Published:{' '}
            {new Date(article.publishedAt).toLocaleDateString('en-IN', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        </div>
      </header>

      {/* Structured Content Blocks */}
      <article className="prose prose-invert max-w-none text-slate-300 space-y-6">
        {blocks.map((block: any, idx: number) => (
          <BlockRenderer key={block.id || idx} block={block} />
        ))}
      </article>

      {/* Professional Advisory Disclaimer */}
      <div className="p-5 rounded-2xl bg-[#0b132b]/80 border border-slate-800 text-xs text-slate-400 leading-relaxed">
        <span className="font-bold text-slate-300">Statutory Notice: </span>
        The views and interpretations expressed in this article are intended strictly for educational and informational purposes under the Chartered Accountants Act 1949 and do not constitute formal legal or tax counsel. Readers must evaluate their specific circumstances with a qualified Chartered Accountant before acting on these principles.
      </div>

      {/* Author Card & CTA */}
      <div className="p-8 rounded-3xl bg-gradient-to-br from-[#1c2541] to-[#0b132b] border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-base text-white">Have Questions on This Topic?</h3>
          <p className="text-xs text-slate-300 max-w-md">
            Connect with Deevars to discuss how these regulatory provisions apply to your personal tax profile or corporate entity.
          </p>
        </div>
        <Link
          href="/contact"
          className="px-6 py-3 rounded-xl font-bold text-xs text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 transition-all shrink-0"
        >
          Book a Practice Discussion
        </Link>
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="space-y-4 pt-6 border-t border-slate-800">
          <h3 className="font-bold text-lg text-white">Related Practice Insights</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {relatedArticles.map((rel) => (
              <Link
                key={rel.id}
                href={`/articles/${rel.slug}`}
                className="deevars-card p-5 rounded-2xl flex flex-col justify-between group block"
              >
                <div className="space-y-2">
                  <span className="text-[10px] font-semibold uppercase text-amber-400 font-mono">
                    {rel.category}
                  </span>
                  <h4 className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors line-clamp-2">
                    {rel.title}
                  </h4>
                </div>
                <div className="pt-3 text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
                  <span>Read Full Article</span>
                  <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
