import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { cmsClient } from '@/lib/cms-client';
import { BlockRenderer } from '@/components/block-renderer';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await cmsClient.getEntry(slug);
    const entry = res.data;
    if (!entry) return { title: 'Page Not Found' };

    return {
      title: `${entry.title} | Deepesh Varshney & Co.`,
      description: entry.seo?.description || entry.data?.summary || 'Deepesh Varshney & Co. Chartered Accountants',
      alternates: { canonical: `https://deevars.com/${slug}` },
      openGraph: {
        title: entry.title,
        description: entry.seo?.description || entry.data?.summary || '',
      },
    };
  } catch {
    return { title: 'Page Not Found' };
  }
}

export default async function DynamicCMSPage({ params }: PageProps) {
  const { slug } = await params;
  let page: any = null;

  try {
    const res = await cmsClient.getEntry(slug);
    page = res.data;
  } catch {
    notFound();
  }

  if (!page) notFound();

  const blocks = Array.isArray(page.blocks) ? page.blocks : [];

  return (
    <main className="bg-[#F8F9FE] text-[#00296b] min-h-screen">
      {/* Schema.org WebPage structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: page.title,
            description: page.seo?.description || page.data?.summary || '',
            datePublished: page.publishedAt || page.createdAt,
            dateModified: page.updatedAt,
          }),
        }}
      />

      {/* If page has blocks, render them */}
      {blocks.length > 0 ? (
        <div className="space-y-12 pb-24 max-w-7xl mx-auto px-4 sm:px-6 pt-6">
          <Breadcrumbs tone="light" items={[{ label: page.title }]} />
          {blocks.map((block: any, idx: number) => (
            <BlockRenderer key={block.id || idx} block={block} />
          ))}
        </div>
      ) : (
        /* Default Page Container */
        <article className="max-w-4xl mx-auto px-6 py-16 space-y-8">
          <Breadcrumbs tone="light" items={[{ label: page.title }]} />
          <div className="space-y-4 border-b border-gray-200 pb-8 text-center max-w-2xl mx-auto">
            <h1 className="heading-xl leading-tight">
              {page.title}
            </h1>
            {page.data?.summary && (
              <p className="text-base text-gray-600 leading-relaxed">{page.data.summary}</p>
            )}
          </div>

          {page.data?.content && (
            <div className="bg-white border border-gray-200 rounded-3xl p-8 sm:p-10 text-gray-700 leading-relaxed text-base whitespace-pre-wrap shadow-sm">
              {page.data.content}
            </div>
          )}
        </article>
      )}
    </main>
  );
}
