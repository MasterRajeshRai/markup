import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, Calendar, User, ArrowLeft, ArrowRight, ShieldCheck, Share2, BookOpen } from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { BlockRenderer } from '@/components/block-renderer';

export const dynamic = 'force-dynamic';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

function getAuthorAvatar(byline: string) {
  const lower = byline.toLowerCase();
  if (lower.includes('deepesh')) return '/team/ca-deepesh-varshney.jpg';
  if (lower.includes('kavita')) return '/team/cs-kavita-parmar.jpg';
  if (lower.includes('himanshu')) return '/team/ca-himanshu-gupta.jpg';
  if (lower.includes('vikas')) return '/team/ca-vikas-mittal.jpg';
  return null;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await cmsClient.getArticle(slug);
  if (!article) return { title: 'Insight Not Found' };

  return {
    title: `${article.title} | Deevars Insights`,
    description: article.summary,
    alternates: { canonical: `https://deevars.com/articles/${article.slug}` },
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
      '@id': `https://deevars.com/articles/${article.slug}`,
    },
  };

  const blocks = Array.isArray(article.blocks) ? article.blocks : [];

  return (
    <div className="bg-[#F8F9FE] text-[#00296b] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Hero Header */}
      <section className="bg-white border-b border-purple-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-10 space-y-6">
          <Breadcrumbs
            tone="light"
            items={[
              { label: 'Insights', url: '/articles' },
              { label: article.title },
            ]}
          />

          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-[#E8EFF7] text-[#00296b] border border-[#003f88]/30">
                {article.category || 'Tax Advisory'}
              </span>
              <span className="text-xs text-gray-500 font-mono flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#003f88]" />
                <span>{article.readTime || 5} min read</span>
              </span>
            </div>

            <h1 className="heading-xl leading-[1.25] font-display">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg text-gray-700 leading-relaxed font-serif italic border-l-4 border-[#00296b] pl-4 py-1 bg-purple-50/50 rounded-r-xl">
              {article.summary}
            </p>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-purple-100">
              <div className="flex items-center gap-3">
                {authorAvatar ? (
                  <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-[#00296b] shrink-0 shadow-sm">
                    <Image
                      src={authorAvatar}
                      alt={article.byline}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                ) : (
                  <div className="h-12 w-12 rounded-full bg-[#E8EFF7] border-2 border-[#003f88]/40 flex items-center justify-center font-bold text-sm text-[#00296b] shrink-0">
                    {article.byline.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="font-bold text-[#00296b] block text-sm font-display">{article.byline}</span>
                  <span className="text-gray-500 text-xs">{article.authorRole}</span>
                </div>
              </div>

              <div className="font-mono text-xs text-gray-500 bg-[#F8F9FE] px-3.5 py-1 rounded-full border border-purple-100">
                Published:{' '}
                {new Date(article.publishedAt).toLocaleDateString('en-IN', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Reading Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        {/* Structured Content Blocks */}
        <article className="space-y-6 text-gray-700 leading-relaxed text-base">
          {blocks.map((block: any, idx: number) => (
            <BlockRenderer key={block.id || idx} block={block} />
          ))}
        </article>

        {/* Professional Advisory Disclaimer */}
        <div className="p-6 rounded-2xl bg-white border border-purple-100 shadow-sm text-xs text-gray-600 leading-relaxed space-y-2">
          <div className="flex items-center gap-2 text-[#00296b] font-bold text-sm">
            <ShieldCheck className="h-4 w-4 text-[#00296b]" />
            <span>Statutory Notice &amp; Professional Disclaimer</span>
          </div>
          <p>
            The views and interpretations expressed in this article are intended strictly for educational and informational purposes under the Chartered Accountants Act 1949 and do not constitute formal legal or tax counsel. Readers must evaluate their specific circumstances with a qualified Chartered Accountant before acting on these principles.
          </p>
        </div>

        {/* Author Card & CTA */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-[#00296b] via-[#240046] to-[#00296b] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[#003f88]/25 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-2 text-center sm:text-left relative z-10">
            <h3 className="font-black text-lg sm:text-xl text-white font-display">Have Questions on This Topic?</h3>
            <p className="text-xs sm:text-sm text-purple-200/80 max-w-md leading-relaxed">
              Connect with CA Deepesh Varshney and our practice team to discuss how these regulatory provisions apply to your personal tax profile or corporate entity.
            </p>
          </div>
          <Link
            href="/contact"
            className="btn-primary !px-7 !py-3.5 !text-sm whitespace-nowrap shrink-0 relative z-10"
          >
            Book a Practice Discussion
          </Link>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="space-y-6 pt-8 border-t border-purple-100">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xl text-[#00296b] font-display">Related Practice Insights</h3>
              <Link href="/articles" className="text-xs font-bold text-[#00296b] hover:text-[#003f88] flex items-center gap-1">
                View All Insights <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/articles/${rel.slug}`}
                  className="bg-white border border-purple-100 rounded-2xl p-6 flex flex-col justify-between group hover:border-[#003f88]/50 hover:shadow-md transition-all"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase text-[#00296b] font-mono px-2 py-0.5 rounded bg-[#E8EFF7]">
                      {rel.category}
                    </span>
                    <h4 className="font-bold text-base text-[#00296b] group-hover:text-[#00296b] transition-colors line-clamp-2 leading-snug font-display">
                      {rel.title}
                    </h4>
                  </div>
                  <div className="pt-4 mt-3 border-t border-purple-50 text-xs text-[#00296b] flex items-center gap-1 font-bold group-hover:text-[#003f88]">
                    <span>Read Full Article</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
