import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Zap,
  ShoppingBag,
  Camera,
  Layers,
  Wand2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { fashionStore } from '@/lib/fashion';
import { FashionProduct } from '@/lib/fashion/types';
import { FashionDressCard } from '@/components/fashion/FashionDressCard';
import { BeforeAfterSlider } from '@/components/fashion/BeforeAfterSlider';

export default async function FashionHomePage() {
  const productsRes = await fashionStore.getProducts({ isPublished: true, limit: 8 });
  const products: FashionProduct[] = Array.isArray(productsRes) ? productsRes : (productsRes as any).data || [];
  const categories = await fashionStore.getCategories();
  const collections = await fashionStore.getCollections(true);

  // Top trending dresses
  const featuredDresses = products.slice(0, 8);

  return (
    <div className="pb-24">
      {/* Editorial Fashion Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white pt-16 pb-24 border-b border-stone-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-900/20 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-sans font-bold tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                <span>Next-Gen Fashion Technology</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.08]">
                Find Your Look. <br />
                <span className="bg-gradient-to-r from-rose-400 via-amber-200 to-rose-300 bg-clip-text text-transparent">
                  Try It Before You Buy.
                </span>
              </h1>

              <p className="font-sans text-base sm:text-lg text-stone-300 max-w-2xl leading-relaxed">
                Step into the future of luxury shopping. Upload your photograph, fit dresses from our
                synchronized Amazon catalogue onto your silhouette in seconds using true AI neural warping,
                and purchase directly through Amazon Associates.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/fashion/try-on"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-sans text-sm font-bold shadow-lg shadow-rose-950/40 transition-all flex items-center space-x-2.5"
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Launch Virtual Try-On Studio</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/fashion/dresses"
                  className="px-6 py-3.5 rounded-xl bg-stone-800/80 hover:bg-stone-700/80 text-stone-200 hover:text-white border border-stone-700 font-sans text-sm font-bold transition-all flex items-center space-x-2"
                >
                  <ShoppingBag className="w-4 h-4 text-stone-400" />
                  <span>Browse Dress Catalogue</span>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-stone-800 grid grid-cols-3 gap-4 text-xs font-sans text-stone-400">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Privacy First (Zero Storage)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Neural Body Fit</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Official Amazon Creators</span>
                </div>
              </div>
            </div>

            {/* Interactive Hero Try-On Demo */}
            <div className="lg:col-span-5">
              <div className="p-3 sm:p-4 rounded-2xl bg-stone-800/40 border border-stone-700/80 backdrop-blur-md shadow-2xl">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-stone-700/60 text-xs font-sans">
                  <div className="flex items-center space-x-2 text-rose-400 font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Interactive AI Fitting Demo</span>
                  </div>
                  <span className="text-stone-400">Drag center slider</span>
                </div>

                <div className="rounded-xl overflow-hidden shadow-inner aspect-[3/4] relative">
                  <BeforeAfterSlider
                    beforeImage="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80"
                    afterImage="https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80"
                    beforeLabel="Original Photograph"
                    afterLabel="AI Fitted: Emerald Evening Gown"
                    initialPosition={50}
                  />
                </div>

                <div className="mt-3 text-center">
                  <Link
                    href="/fashion/try-on"
                    className="inline-flex items-center space-x-1.5 text-xs font-sans font-semibold text-amber-300 hover:text-amber-200 transition-colors"
                  >
                    <span>Try your own photo in the studio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Explorer Strip */}
      <section className="py-12 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs uppercase tracking-widest font-sans font-bold text-rose-600 dark:text-rose-400">
                Explore Styles
              </span>
              <h2 className="font-serif text-2xl font-bold text-stone-900 dark:text-white mt-1">
                Shop By Category
              </h2>
            </div>
            <Link
              href="/fashion/dresses"
              className="text-xs font-sans font-bold text-stone-600 dark:text-stone-400 hover:text-rose-600 flex items-center space-x-1"
            >
              <span>View All 19 Categories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat.id}
                href={`/fashion/dresses?category=${cat.slug}`}
                className="group p-4 rounded-xl border border-stone-200 dark:border-stone-800 hover:border-rose-500/50 bg-stone-50 dark:bg-stone-950/40 hover:bg-white dark:hover:bg-stone-900 transition-all text-center"
              >
                <div className="w-10 h-10 mx-auto rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="font-sans font-bold text-sm text-stone-800 dark:text-stone-200 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  {cat.productCount} curated dresses
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Dresses Showcase */}
      <section className="py-16 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-xs font-sans font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curated Catalogue</span>
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-white">
              Trending Dresses Ready For Try-On
            </h2>
            <p className="font-sans text-sm text-stone-600 dark:text-stone-400 mt-1">
              Click “Try On” on any dress to preview it immediately on your silhouette.
            </p>
          </div>

          <Link
            href="/fashion/dresses"
            className="inline-flex items-center space-x-2 text-sm font-sans font-bold text-rose-600 dark:text-rose-400 hover:underline"
          >
            <span>Explore All Dresses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredDresses.map((dress: FashionProduct) => (
            <FashionDressCard key={dress.id} dress={dress} />
          ))}
        </div>
      </section>

      {/* Curated Themed Lookbooks */}
      <section className="py-16 bg-stone-100 dark:bg-stone-900/60 border-y border-stone-200 dark:border-stone-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs uppercase tracking-widest font-sans font-bold text-rose-600 dark:text-rose-400">
                Editorial Edits
              </span>
              <h2 className="font-serif text-3xl font-bold text-stone-900 dark:text-white mt-1">
                Curated Lookbooks
              </h2>
            </div>
            <Link
              href="/fashion/collections"
              className="text-xs font-sans font-bold text-stone-600 dark:text-stone-400 hover:text-rose-600 flex items-center space-x-1"
            >
              <span>View All Lookbooks</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {collections.slice(0, 3).map((col) => (
              <Link
                key={col.id}
                href={`/fashion/collections/${col.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-stone-800 block shadow-md hover:shadow-xl transition-all"
              >
                {(col.coverImageUrl || col.heroImage) && (
                  <Image
                    src={col.coverImageUrl || col.heroImage!}
                    alt={col.name || col.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-90"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-6 flex flex-col justify-end text-white">
                  <span className="text-[11px] font-sans uppercase font-bold tracking-widest text-amber-300 mb-1">
                    {col.productCount || col.productIds?.length || 8} Outfits
                  </span>
                  <h3 className="font-serif text-2xl font-bold group-hover:text-amber-200 transition-colors">
                    {col.name || col.title}
                  </h3>
                  <p className="font-sans text-xs text-stone-300 mt-2 line-clamp-2">
                    {col.description}
                  </p>
                  <div className="mt-4 inline-flex items-center space-x-1.5 text-xs font-sans font-bold text-white group-hover:translate-x-1 transition-transform">
                    <span>Explore Lookbook</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs uppercase tracking-widest font-sans font-bold text-rose-600 dark:text-rose-400">
            Frictionless Fitting
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 dark:text-white mt-2">
            How AI Virtual Try-On Works
          </h2>
          <p className="font-sans text-stone-600 dark:text-stone-400 text-sm mt-3">
            Real neural garment transfer maps clothing textures, folds, and drape directly to your
            body contours.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold text-lg font-mono">
              01
            </div>
            <h3 className="font-sans font-bold text-base text-stone-900 dark:text-white">
              Upload Your Photograph
            </h3>
            <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Upload a clear standing or seated photograph. Metadata and EXIF tags are wiped instantly for
              complete personal privacy.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-lg font-mono">
              02
            </div>
            <h3 className="font-sans font-bold text-base text-stone-900 dark:text-white">
              Choose Any Designer Dress
            </h3>
            <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Pick from thousands of evening gowns, summer sundresses, and party outfits synchronized in
              real time via Amazon Creators API.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg font-mono">
              03
            </div>
            <h3 className="font-sans font-bold text-base text-stone-900 dark:text-white">
              Real Neural AI Fitting
            </h3>
            <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Our AI engine segments your pose, computes lighting, and photorealistically wraps the fabric
              around your proportions.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg font-mono">
              04
            </div>
            <h3 className="font-sans font-bold text-base text-stone-900 dark:text-white">
              Shop With Confidence
            </h3>
            <p className="font-sans text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
              Satisfied with the drape? Click through to Amazon to buy the exact size and colour with
              Amazon Prime delivery.
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/fashion/try-on"
            className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-sans text-sm font-bold shadow-lg shadow-rose-950/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch Virtual Try-On Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Official Amazon Associates Compliance Statement */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="p-6 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-300 dark:border-stone-800 text-stone-600 dark:text-stone-400 text-xs font-sans space-y-2">
          <div className="flex items-center space-x-2 text-stone-900 dark:text-white font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Amazon Associates &amp; Creators API Compliance Disclosure</span>
          </div>
          <p className="leading-relaxed">
            Media Bird is a participant in the Amazon Associates Program, an affiliate advertising program
            designed to provide a means for sites to earn advertising fees by advertising and linking to
            Amazon.in and international Amazon marketplaces. When you click through our affiliate links and make
            a purchase, we may earn an affiliate commission at no extra cost to you.
          </p>
          <p className="text-[11px] text-stone-500 leading-relaxed">
            Product prices and availability are accurate as of the date/time indicated and are subject to change.
            Any price and availability information displayed on Amazon at the time of purchase will apply to the
            purchase of this product. Official product images and data are fetched via authorized Amazon Creators
            API endpoints. We do not download or store Amazon image assets permanently.
          </p>
        </div>
      </section>
    </div>
  );
}
