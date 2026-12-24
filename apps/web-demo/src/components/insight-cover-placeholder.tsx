import React from 'react';
import Image from 'next/image';
import {
  Calculator,
  Receipt,
  ShieldCheck,
  Rocket,
  Building2,
  BookOpen,
  ImageIcon,
} from 'lucide-react';

function getCategoryVisual(category: string, slug = '') {
  const key = `${category} ${slug}`.toLowerCase();
  if (key.includes('gst') || key.includes('indirect')) {
    return {
      icon: Receipt,
      gradient:
        'bg-[radial-gradient(ellipse_at_top_right,#00509d_0%,#003f88_34%,#00296b_66%,#040e23_100%)]',
    };
  }
  if (key.includes('audit') || key.includes('assurance')) {
    return {
      icon: ShieldCheck,
      gradient:
        'bg-[radial-gradient(ellipse_at_top_left,#00509d_0%,#00296b_42%,#051129_78%,#040e23_100%)]',
    };
  }
  if (key.includes('startup') || key.includes('dpiit')) {
    return {
      icon: Rocket,
      gradient:
        'bg-[radial-gradient(ellipse_at_bottom_right,#00509d_0%,#003f88_32%,#00296b_65%,#040e23_100%)]',
    };
  }
  if (key.includes('corporate') || key.includes('roc') || key.includes('governance')) {
    return {
      icon: Building2,
      gradient:
        'bg-[radial-gradient(ellipse_at_bottom_left,#00509d_0%,#003f88_30%,#00296b_62%,#040e23_100%)]',
    };
  }
  if (key.includes('income') || key.includes('tax')) {
    return {
      icon: Calculator,
      gradient:
        'bg-[radial-gradient(ellipse_at_top,#00509d_0%,#003f88_28%,#00296b_60%,#040e23_100%)]',
    };
  }
  return {
    icon: BookOpen,
    gradient:
      'bg-[radial-gradient(ellipse_at_center,#00509d_0%,#003f88_30%,#00296b_62%,#040e23_100%)]',
  };
}

export function InsightCoverPlaceholder({
  category = 'Tax Advisory',
  slug = '',
  title = '',
  coverImage,
  variant = 'card',
  className = '',
  badgeText,
}: {
  category?: string;
  slug?: string;
  title?: string;
  coverImage?: string | null;
  variant?: 'hero' | 'featured' | 'card' | 'thumb';
  className?: string;
  badgeText?: string;
}) {
  if (coverImage) {
    return (
      <div className={`relative overflow-hidden bg-[#040e23] ${className}`}>
        <Image
          src={coverImage}
          alt={title || category}
          fill
          sizes={
            variant === 'hero'
              ? '(min-width: 1024px) 66vw, 100vw'
              : variant === 'featured'
                ? '(min-width: 1024px) 42vw, 100vw'
                : variant === 'thumb'
                  ? '140px'
                  : '(min-width: 1024px) 33vw, 100vw'
          }
          className="object-cover"
          priority={variant === 'hero' || variant === 'featured'}
        />
      </div>
    );
  }

  const { icon: CategoryIcon, gradient } = getCategoryVisual(category, slug);

  const isHero = variant === 'hero';
  const isFeatured = variant === 'featured';
  const isThumb = variant === 'thumb';

  return (
    <div
      className={`relative overflow-hidden bg-[#040e23] text-white select-none flex items-center justify-center ${className}`}
      role="img"
      aria-label={`${title || category} cover image placeholder`}
    >
      {/* Navy Radial Gradient */}
      <div className={`absolute inset-0 ${gradient} opacity-95`} aria-hidden="true" />

      {/* Architectural Grid Texture */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)',
          backgroundSize: isHero ? '44px 44px' : '28px 28px',
        }}
        aria-hidden="true"
      />

      {/* Concentric Ring Geometry */}
      <div
        className={`absolute rounded-full border border-white/[0.08] ${
          isHero ? 'h-96 w-96' : isFeatured ? 'h-72 w-72' : isThumb ? 'h-24 w-24' : 'h-44 w-44'
        }`}
        aria-hidden="true"
      />
      {!isThumb && (
        <div
          className={`absolute rounded-full border border-white/[0.05] ${
            isHero ? 'h-[32rem] w-[32rem]' : isFeatured ? 'h-[24rem] w-[24rem]' : 'h-64 w-64'
          }`}
          aria-hidden="true"
        />
      )}

      {/* Subtle Dashed Inner Frame */}
      <div
        className={`absolute border border-dashed border-white/[0.16] rounded-xl pointer-events-none ${
          isHero ? 'inset-5 sm:inset-7' : isFeatured ? 'inset-4 sm:inset-5' : isThumb ? 'inset-2' : 'inset-3'
        }`}
        aria-hidden="true"
      />

      {/* Optional Top-Left Badge */}
      {badgeText && !isThumb && (
        <span className="absolute top-5 left-5 z-10 px-3 py-1 rounded-full bg-white/12 border border-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-[0.16em] text-blue-100">
          {badgeText}
        </span>
      )}

      {/* Center Editorial Emblem + Placeholder Label */}
      <div className={`relative z-10 flex flex-col items-center text-center ${isThumb ? 'px-2 gap-1.5' : 'px-6 gap-2.5 sm:gap-3'}`}>
        <div
          className={`rounded-2xl bg-white/[0.08] border border-white/18 backdrop-blur-sm flex items-center justify-center text-blue-100 shadow-lg ${
            isHero ? 'h-16 w-16' : isFeatured ? 'h-14 w-14' : isThumb ? 'h-10 w-10 rounded-xl' : 'h-11 w-11'
          }`}
        >
          <CategoryIcon className={isHero ? 'h-7 w-7' : isFeatured ? 'h-6 w-6' : isThumb ? 'h-4 w-4' : 'h-5 w-5'} />
        </div>

        {isThumb ? (
          <span className="text-[8.5px] font-mono uppercase tracking-[0.12em] text-blue-100/75">
            16:9
          </span>
        ) : (
          <div className="space-y-1">
            <p
              className={`font-bold uppercase tracking-[0.18em] text-blue-100/90 ${
                isHero ? 'text-[11px]' : 'text-[9.5px]'
              }`}
            >
              {category}
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.07] border border-white/12 text-[10px] font-mono text-blue-100/75">
              <ImageIcon className="h-3 w-3 shrink-0 opacity-80" />
              <span>{isHero ? 'Cover Image Placeholder · 16:9 (1200×675)' : 'Cover Image · 16:9'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Corner Brand Mark */}
      {(isHero || isFeatured) && (
        <span className="absolute bottom-5 right-6 z-10 text-[10px] font-mono uppercase tracking-[0.18em] text-white/45">
          Deevars Insights
        </span>
      )}
    </div>
  );
}
