import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, User, Calendar, ShieldCheck } from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';
import { BlockRenderer } from '@/components/block-renderer';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let homeEntry: any = null;
  let articles: any[] = [];

  try {
    const [homeRes, articlesRes] = await Promise.allSettled([
      cmsClient.getEntry('home'),
      cmsClient.getArticles(),
    ]);

    if (homeRes.status === 'fulfilled') {
      homeEntry = homeRes.value.data;
    }
    if (articlesRes.status === 'fulfilled') {
      articles = articlesRes.value || [];
    }
  } catch (err) {
    console.error('Failed to load home page content:', err);
  }

  const blocks = Array.isArray(homeEntry?.blocks) ? homeEntry.blocks : [];

  return (
    <div className="relative">
      {/* Schema.org WebSite JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Deevars Chartered Accountants',
            url: 'https://deevars.com',
            description:
              'Professional Chartered Accountancy firm in New Delhi providing income tax advisory, GST compliance, statutory audit, and corporate governance.',
            publisher: {
              '@type': 'Organization',
              name: 'Deevars & Co., Chartered Accountants',
            },
          }),
        }}
      />

      {/* Render CMS Dynamic Visual Blocks */}
      {blocks.map((block: any, idx: number) => (
        <React.Fragment key={block.id || idx}>
          <BlockRenderer block={block} />

          {/* Inject Dynamic Insights Section right before closing CTA/quote block */}
          {block.type === 'process' && articles.length > 0 && (
            <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-800/80">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-semibold tracking-wider uppercase text-amber-400 font-mono">
                    Statutory Updates & Thought Leadership
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                    Insights from Our Practice
                  </h2>
                  <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                    Clear, analytical commentary on Indian taxation, statutory audit compliance, and corporate regulations.
                  </p>
                </div>
                <Link
                  href="/articles"
                  className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1.5 transition-colors self-start md:self-auto"
                >
                  <span>Explore All Insights</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {articles.slice(0, 3).map((art) => (
                  <Link
                    key={art.id}
                    href={`/articles/${art.slug}`}
                    className="deevars-card p-6 rounded-2xl flex flex-col justify-between group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">
                          {art.category || 'Tax Advisory'}
                        </span>
                        <span className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{art.readTime || 5} min</span>
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors leading-snug line-clamp-2">
                        {art.title}
                      </h3>

                      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                        {art.summary}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3 text-slate-500" />
                        <span className="line-clamp-1">{art.byline}</span>
                      </span>
                      <span>
                        {new Date(art.publishedAt).toLocaleDateString('en-IN', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
