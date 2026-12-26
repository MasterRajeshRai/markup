import React from 'react';
import Link from 'next/link';
import {
  getArticles,
  getCategories,
  getEditorsPicks,
} from '@/lib/cms';
import { EDITORIAL_CATEGORIES } from '@/data/categories';
import { EditorialHero } from '@/components/home/EditorialHero';
import { EditorsCornerstone } from '@/components/home/EditorsCornerstone';
import { CategorySection } from '@/components/home/CategorySection';
import { HomeStickySidebar } from '@/components/home/HomeStickySidebar';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// The 6 core magazine editorial sections to display on the homepage
const CORE_HOMEPAGE_SECTIONS = [
  { slug: 'culture', layout: 'culture' },
  { slug: 'leisure', layout: 'leisure' },
  { slug: 'newscast', layout: 'newscast' },
  { slug: 'technology', layout: 'technology' },
  { slug: 'odyssey', layout: 'odyssey' },
  { slug: 'rendezvous', layout: 'rendezvous' },
];

export default async function HomePage() {
  // Fetch initial collections in parallel
  const [
    { data: top5Articles },
    cornerstoneArticles,
    { data: trendingArticles },
    categories,
  ] = await Promise.all([
    getArticles({ limit: 5 }),
    getEditorsPicks(10),
    getArticles({ limit: 5 }),
    getCategories(),
  ]);

  // Fetch Category Stories in parallel for all core categories
  const categoryEntries = await Promise.all(
    CORE_HOMEPAGE_SECTIONS.map(async ({ slug, layout }) => {
      const { data: catStories, meta } = await getArticles({
        category: slug,
        limit: 5,
      });

      const catMeta =
        categories.find((c) => c.slug?.toLowerCase() === slug.toLowerCase()) ||
        EDITORIAL_CATEGORIES.find((c) => c.slug?.toLowerCase() === slug.toLowerCase()) || {
          id: `term_cat_${slug}`,
          name: slug.charAt(0).toUpperCase() + slug.slice(1),
          slug,
          count: catStories.length,
        };

      return {
        slug,
        layout,
        category: catMeta,
        articles: catStories,
        total: meta?.total || catStories.length,
      };
    })
  );

  const categoryStoriesMap: Record<
    string,
    { category: any; articles: any[]; total: number; layout: string }
  > = {};
  for (const entry of categoryEntries) {
    categoryStoriesMap[entry.slug] = entry;
  }

  return (
    <div className="w-full">
      {/* 1. EDITORIAL HERO SLIDER (Top 5 Latest Posts) - Full Width */}
      <EditorialHero sliderArticles={top5Articles} />

      {/* 2. PREMIUM BILLBOARD AD PLACEMENT (970 × 250 px) - Below Hero Section */}
      <section
        className="ad-slot-wrapper w-full py-3 sm:py-4 bg-stone-50/40 dark:bg-[#0b111e] border-b border-stone-200/70 dark:border-slate-800/80 transition-colors"
        aria-label="Billboard Advertisement"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
          <AdUnit
            placementKey="home_lead_after"
            slotId={ADSENSE_CONFIG.slots.homeLeadAfter}
            width={970}
            height={250}
            className="my-0 w-full flex flex-col items-center"
            label="Advertisement • 970 × 250 Billboard"
          />
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        {/* 3. EDITOR'S CORNERSTONE (Trending Now 4-Card Widescreen Carousel) */}
        <EditorsCornerstone articles={cornerstoneArticles} />

        {/* 4. MAIN EDITORIAL CONTENT GRID WITH TRIM STICKY ADSENSE SIDEBAR (320px / 330px Right Sidebar) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_330px] gap-7 lg:gap-8 my-8 sm:my-10">
          {/* 4.1 THE 6 REDESIGNED CATEGORY SECTIONS (Culture, Leisure, Newscast, Technology, Odyssey, Rendezvous) */}
          <div className="min-w-0 w-full space-y-16 self-start">
            {CORE_HOMEPAGE_SECTIONS.map(({ slug, layout }) => {
              const entry = categoryStoriesMap[slug];
              if (!entry || !entry.articles || entry.articles.length === 0) return null;
              return (
                <CategorySection
                  key={slug}
                  category={entry.category}
                  articles={entry.articles}
                  totalArticles={entry.total}
                  layout={layout}
                />
              );
            })}
          </div>

          {/* 4.2 STICKY SIDEBAR FOR GOOGLE ADSENSE & EDITORIAL WIDGETS */}
          <div className="w-full h-full relative">
            <HomeStickySidebar trendingArticles={trendingArticles} />
          </div>
        </div>
      </div>
    </div>
  );
}
