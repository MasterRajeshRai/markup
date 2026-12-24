'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Link2,
  Check,
  Printer,
  Mail,
  CalendarClock,
  Calculator,
  HelpCircle,
  ArrowRight,
  Phone,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

export interface TocItem {
  id: string;
  label: string;
}

/* Crisp monochrome brand glyphs */
function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2zm5.8 14.01c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.12.1-1.81-.11-.42-.13-.95-.31-1.64-.6-2.89-1.25-4.78-4.16-4.92-4.35-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36.19 0 .38.01.55.02.18.01.41-.07.65.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}

export function ReadingProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent print:hidden"
      aria-hidden="true"
    >
      <div
        className="h-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-blue-300 dark:to-white transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function ShareActions({
  title,
  slug,
  variant = 'row',
}: {
  title: string;
  slug: string;
  variant?: 'row' | 'footer';
}) {
  const [copied, setCopied] = useState(false);
  const canonicalUrl = `https://deevars.com/insights/${slug}`;

  const handleCopy = async () => {
    try {
      const urlToCopy = typeof window !== 'undefined' ? window.location.href : canonicalUrl;
      await navigator.clipboard.writeText(urlToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const links = [
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonicalUrl)}`,
      icon: LinkedInIcon,
      hover: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white',
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonicalUrl)}&text=${encodeURIComponent(title)}`,
      icon: XIcon,
      hover: 'hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b]',
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${canonicalUrl}`)}`,
      icon: WhatsAppIcon,
      hover: 'hover:bg-emerald-600 hover:border-emerald-600 hover:text-white',
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`Thought this briefing from Deevars might be useful:\n\n${title}\n${canonicalUrl}`)}`,
      icon: Mail,
      hover: 'hover:bg-[#003f88] hover:border-[#003f88] hover:text-white dark:hover:bg-blue-200 dark:hover:border-blue-200 dark:hover:text-[#00296b]',
    },
  ];

  const iconBtnClass =
    'h-9 w-9 rounded-full border border-[#00296b]/12 dark:border-white/15 bg-white dark:bg-[#15171c] text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all duration-200 cursor-pointer';

  if (variant === 'footer') {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6 border-y border-[#00296b]/12 dark:border-white/10 print:hidden">
        <div className="space-y-0.5">
          <p className="text-sm font-bold font-display text-[#00296b] dark:text-white">
            Share this briefing
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pass this guide along to your finance team, founders, or directors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.name}
                href={item.href}
                target={item.name === 'Email' ? undefined : '_blank'}
                rel={item.name === 'Email' ? undefined : 'noopener noreferrer'}
                aria-label={`Share on ${item.name}`}
                title={`Share on ${item.name}`}
                className={`${iconBtnClass} ${item.hover}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            );
          })}

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print article"
            title="Print article"
            className={`${iconBtnClass} hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b]`}
          >
            <Printer className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full border text-xs font-bold transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-600 border-emerald-600 text-white'
                : 'border-[#00296b]/15 dark:border-white/15 bg-[#F6F8FC] dark:bg-white/[0.06] text-[#00296b] dark:text-white hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:text-[#00296b]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" />
                <span>Copy Link</span>
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy link"
        title={copied ? 'Link copied!' : 'Copy link'}
        className={`h-9 px-3 rounded-full border inline-flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
          copied
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : 'border-[#00296b]/12 dark:border-white/15 bg-white dark:bg-[#15171c] text-[#00296b] dark:text-slate-200 hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:text-[#00296b]'
        }`}
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Link2 className="h-3.5 w-3.5" />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>

      {links.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.name}
            href={item.href}
            target={item.name === 'Email' ? undefined : '_blank'}
            rel={item.name === 'Email' ? undefined : 'noopener noreferrer'}
            aria-label={`Share on ${item.name}`}
            title={`Share on ${item.name}`}
            className={`${iconBtnClass} ${item.hover}`}
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        );
      })}

      <button
        type="button"
        onClick={() => window.print()}
        aria-label="Print article"
        title="Print article"
        className={`${iconBtnClass} hover:bg-[#00296b] hover:border-[#00296b] hover:text-white dark:hover:bg-white dark:hover:border-white dark:hover:text-[#00296b]`}
      >
        <Printer className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function InsightSidebar({
  tocItems,
  title,
  slug,
}: {
  tocItems: TocItem[];
  title: string;
  slug: string;
}) {
  const [activeId, setActiveId] = useState<string>(tocItems[0]?.id || '');

  useEffect(() => {
    if (tocItems.length === 0) return;

    const elements = tocItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tocItems]);

  const phoneHref = `tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`;

  return (
    <aside className="lg:col-span-4 lg:sticky lg:top-24 lg:border-l lg:border-[#00296b]/10 dark:lg:border-white/10 lg:pl-9 xl:pl-11 space-y-8 print:hidden">
      {/* 1. Editorial Spine Table of Contents */}
      {tocItems.length > 0 && (
        <nav aria-label="On this page" className="space-y-3.5">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
            On This Page
          </p>
          <ol className="relative border-l border-[#00296b]/12 dark:border-white/12 space-y-1">
            {tocItems.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className="relative">
                  <a
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                    className={`group flex items-start gap-2.5 pl-4 py-1.5 -ml-[1px] border-l-2 text-[13px] leading-snug transition-all ${
                      isActive
                        ? 'border-[#00296b] dark:border-white text-[#00296b] dark:text-white font-bold'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white hover:border-[#003f88]/40 dark:hover:border-white/40'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-60 pt-0.5 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="line-clamp-2">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      {/* 2. Sleek Share Strip (No Nested Box) */}
      <div className="pt-7 border-t border-[#00296b]/10 dark:border-white/10 space-y-3.5">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          Share Article
        </p>
        <ShareActions title={title} slug={slug} variant="row" />
      </div>

      {/* 3. Useful Resources (Clean Hairline List) */}
      <div className="pt-7 border-t border-[#00296b]/10 dark:border-white/10 space-y-3">
        <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
          Helpful Tools
        </p>
        <div className="divide-y divide-[#00296b]/8 dark:divide-white/8 text-[13px]">
          {[
            { href: '/compliance-calendar', label: 'Compliance Calendar', icon: CalendarClock },
            { href: '/tools', label: 'Tax Calculators & Checklists', icon: Calculator },
            { href: '/faqs', label: 'FAQs & Knowledge Base', icon: HelpCircle },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group py-2.5 flex items-center justify-between gap-2 font-semibold text-[#00296b] dark:text-slate-200 hover:text-[#00509d] dark:hover:text-white transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-200 shrink-0" />
                  <span>{item.label}</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* 4. Single Anchor Navy Consultation Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#040e23] text-white p-6 border border-white/10 space-y-4">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#00509d_0%,#003f88_30%,#00296b_60%,#040e23_100%)] opacity-95 pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-200/90">
            Partner Advisory
          </p>
          <h3 className="text-[17px] font-bold font-display !text-white leading-snug">
            Questions on how this applies to your entity?
          </h3>
          <p className="text-xs text-blue-100/80 leading-relaxed">
            Discuss your compliance scope directly with our CA &amp; CS practice team.
          </p>
        </div>

        <div className="relative z-10 space-y-2 pt-1">
          <Link
            href="/contact"
            style={{ backgroundColor: '#ffffff', color: '#00296b' }}
            className="group w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold shadow-md hover:-translate-y-0.5 transition-all"
          >
            <span>Book a Consultation</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href={phoneHref}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-white/[0.06] hover:bg-white/12 px-4 py-2 text-[11.5px] font-mono font-semibold text-white transition-colors"
          >
            <Phone className="h-3 w-3" />
            <span>{DEEVARS_FIRM_INFO.phonePrimary}</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
