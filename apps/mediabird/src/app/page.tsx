import React from 'react';
import Link from 'next/link';
import {
  getArticles,
  getCategories,
  getEditorsPicks,
} from '@/lib/cms';
import { EditorialHero } from '@/components/home/EditorialHero';
import { EditorsCornerstone } from '@/components/home/EditorsCornerstone';
import { CategorySection } from '@/components/home/CategorySection';
import { HomeStickySidebar } from '@/components/home/HomeStickySidebar';
import { AdUnit } from '@/components/monetization/AdUnit';
import { ADSENSE_CONFIG } from '@/lib/monetization';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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
    categories.map(async (cat) => {
      const { data: catStories, meta } = await getArticles({
        category: cat.slug,
        limit: 5,
      });
      return {
        slug: cat.slug,
        articles: catStories,
        total: meta?.total || catStories.length,
      };
    })
  );

  const categoryStoriesMap: Record<
    string,
    { articles: any[]; total: number }
  > = {};
  for (const entry of categoryEntries) {
    categoryStoriesMap[entry.slug] = {
      articles: entry.articles,
      total: entry.total,
    };
  }

  return (
    <div className="w-full">
      {/* 1. EDITORIAL HERO SLIDER (Top 5 Latest Posts) - Full Width */}
      <EditorialHero sliderArticles={top5Articles} />

      {/* 2. PREMIUM BILLBOARD AD PLACEMENT (970 × 250 px) - Below Hero Section */}
      <section
        className="w-full py-3 sm:py-4 bg-stone-50/40 dark:bg-[#0b111e] border-b border-stone-200/70 dark:border-slate-800/80 transition-colors"
        aria-label="Billboard Advertisement"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
          <AdUnit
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

        {/* 4. MAIN EDITORIAL CONTENT GRID WITH TRIM STICKY ADSENSE SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] xl:grid-cols-[1fr_350px] gap-8 lg:gap-10 my-10">
          {/* 4.1 THE 5 REDESIGNED CATEGORY SECTIONS (Culture, Leisure, Newscast, Odyssey, Rendezvous) */}
          <div className="min-w-0 w-full space-y-16 self-start">
            {/* 4.1.1 Culture */}
            {categoryStoriesMap['culture'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'culture')!}
                articles={categoryStoriesMap['culture'].articles}
                totalArticles={categoryStoriesMap['culture'].total}
                layout="culture"
              />
            )}

            {/* 4.1.2 Leisure */}
            {categoryStoriesMap['leisure'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'leisure')!}
                articles={categoryStoriesMap['leisure'].articles}
                totalArticles={categoryStoriesMap['leisure'].total}
                layout="leisure"
              />
            )}

            {/* 4.1.3 Newscast */}
            {categoryStoriesMap['newscast'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'newscast')!}
                articles={categoryStoriesMap['newscast'].articles}
                totalArticles={categoryStoriesMap['newscast'].total}
                layout="newscast"
              />
            )}

            {/* 4.1.4 Technology */}
            {categoryStoriesMap['technology'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'technology') || { id: 'term_cat_805', name: 'Technology', slug: 'technology', description: 'Smartphones, AI & Breakthrough Computing', count: 64 }}
                articles={categoryStoriesMap['technology'].articles}
                totalArticles={categoryStoriesMap['technology'].total}
                layout="technology"
              />
            )}

            {/* 4.1.5 Odyssey */}
            {categoryStoriesMap['odyssey'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'odyssey')!}
                articles={categoryStoriesMap['odyssey'].articles}
                totalArticles={categoryStoriesMap['odyssey'].total}
                layout="odyssey"
              />
            )}

            {/* 4.1.6 Rendezvous */}
            {categoryStoriesMap['rendezvous'] && (
              <CategorySection
                category={categories.find((c) => c.slug === 'rendezvous')!}
                articles={categoryStoriesMap['rendezvous'].articles}
                totalArticles={categoryStoriesMap['rendezvous'].total}
                layout="rendezvous"
              />
            )}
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
