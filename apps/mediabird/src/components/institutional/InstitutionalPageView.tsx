'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Scale,
  AlertCircle,
  MessageSquare,
  FileText,
  ChevronRight,
  Home as HomeIcon,
  Clock,
  Calendar,
  Mail,
  Copy,
  Check,
  Printer,
  ArrowUp,
  CheckCircle2,
  Info,
  Lock,
  ShieldAlert,
  Sparkles,
  AlignLeft,
  Share2,
} from 'lucide-react';
import { CmsPage } from '@/types';
import { BlockRenderer } from '@/components/article/BlockRenderer';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface InstitutionalPageViewProps {
  page: CmsPage;
}

interface PolicyMeta {
  badge: string;
  badgeSub: string;
  icon: React.ComponentType<{ className?: string }>;
  subtitle: string;
  readTime: string;
  version: string;
  effectiveDate: string;
  governingLaw: string;
  highlights: Array<{ title: string; desc: string }>;
}

const POLICY_METAS: Record<string, PolicyMeta> = {
  'privacy-policy': {
    badge: 'Data Protection & Privacy',
    badgeSub: 'GDPR & CCPA Compliant',
    icon: ShieldCheck,
    subtitle:
      'How Media Bird Magazine collects, processes, stores, and protects your personal data in accordance with international privacy and security standards.',
    readTime: '6 min read',
    version: 'Version 2.4 (Current)',
    effectiveDate: 'August 2026',
    governingLaw: 'Information Technology Act (India) & International Privacy Directives',
    highlights: [
      {
        title: 'Zero Data Brokering',
        desc: 'We never sell, rent, or monetize your personal data or browsing activity to third-party data brokers.',
      },
      {
        title: 'Consent & Transparency',
        desc: 'Clear notification before cookies, telemetry, or analytics identifiers are placed or processed.',
      },
      {
        title: 'GDPR & CCPA Rights',
        desc: 'Unconditional rights to access, review, port, rectify, or request permanent deletion of your information.',
      },
      {
        title: 'Protection of Minors',
        desc: 'Strict non-collection policies for children under 13 with immediate parental removal support.',
      },
    ],
  },
  'terms-of-use': {
    badge: 'Terms of Service',
    badgeSub: 'Binding User Agreement',
    icon: Scale,
    subtitle:
      'The comprehensive legal terms, intellectual property protections, usage rules, and liability disclaimers governing your access to Media Bird Magazine.',
    readTime: '12 min read',
    version: 'Version 1.0 (Official Notice)',
    effectiveDate: 'August 2026',
    governingLaw: 'Courts of New Delhi, India',
    highlights: [
      {
        title: 'Authorized Personal Access',
        desc: 'Non-exclusive, personal reading license for editorial consumption, research, and non-commercial study.',
      },
      {
        title: 'Intellectual Property Rights',
        desc: 'All original journalism, photography, layouts, and trademarks are proprietary assets of Media Bird Magazine.',
      },
      {
        title: 'DMCA Takedown Process',
        desc: 'Expedited copyright compliance procedures with designated agent contact and counter-notice mechanisms.',
      },
      {
        title: 'Limitation of Liability',
        desc: 'Standard digital publishing disclaimers regarding uptime, external links, and third-party advertising services.',
      },
    ],
  },
  disclaimer: {
    badge: 'Editorial Disclaimer',
    badgeSub: 'Official Disclosure',
    icon: AlertCircle,
    subtitle:
      'Important notices regarding general informational purposes, third-party outbound links, independent reader verification, and our error correction policy.',
    readTime: '4 min read',
    version: 'Verified Current (2026)',
    effectiveDate: 'August 2026',
    governingLaw: 'National Media Norms & Press Council of India Principles',
    highlights: [
      {
        title: 'Good Faith Reporting',
        desc: 'All essays and reports are published in good faith for cultural, educational, and leisure intelligence.',
      },
      {
        title: 'Contextual External Links',
        desc: 'Hyperlinks to external websites are provided for background context; we do not control third-party content.',
      },
      {
        title: 'Independent Due Diligence',
        desc: 'Articles do not constitute certified legal, medical, or investment advice. Readers are encouraged to verify.',
      },
      {
        title: 'Rapid Correction Desk',
        desc: 'We uphold strict editorial accountability and promptly review and correct verified factual oversights.',
      },
    ],
  },
  'comment-policy': {
    badge: 'Community Standards',
    badgeSub: 'Disqus Moderation Guidelines',
    icon: MessageSquare,
    subtitle:
      'Our code of conduct for civil, constructive, and respectful discussions across all Media Bird Magazine article comment sections.',
    readTime: '5 min read',
    version: 'Community Edition 2.0',
    effectiveDate: 'August 2026',
    governingLaw: 'Universal Civility Standards & Platform Terms',
    highlights: [
      {
        title: 'Civility Above All',
        desc: 'Debate ideas fiercely, but treat fellow commenters and authors with mutual courtesy and human respect.',
      },
      {
        title: 'Zero Tolerance for Hate',
        desc: 'Slurs, dehumanizing language, harassment, defamatory attacks, and bigotry result in immediate permanent bans.',
      },
      {
        title: 'No Commercial Spam',
        desc: 'Self-promotion, affiliate links, unsolicited advertising, and repetitive promotional bot messages are removed.',
      },
      {
        title: 'Value-First Contributions',
        desc: 'Write in clear English, avoid copy-pasting entire external articles, and share thoughtful perspectives.',
      },
    ],
  },
};

const DEFAULT_META: PolicyMeta = {
  badge: 'Official Policy Notice',
  badgeSub: 'Editorial Standards',
  icon: FileText,
  subtitle:
    'Official documentation and publication policies governing content, privacy, and engagement on Media Bird Magazine.',
  readTime: '5 min read',
  version: 'Current Edition',
  effectiveDate: 'August 2026',
  governingLaw: 'Media Bird Magazine Editorial Charter',
  highlights: [
    {
      title: 'Slow Journalism Commitment',
      desc: 'Dedicated to thorough fact-checking, deep intellectual rigor, and editorial honesty.',
    },
    {
      title: 'Transparency & Integrity',
      desc: 'Clear separation between verified news reporting, analysis, and sponsored collaborations.',
    },
    {
      title: 'Reader-First Experience',
      desc: 'Adhering to strict web standards, privacy compliance, and clean accessible typography.',
    },
    {
      title: 'Direct Editorial Contact',
      desc: 'Accessible newsroom desks for inquiries, rights clearance, and feedback.',
    },
  ],
};

const POLICY_NAV_LINKS = [
  { slug: 'privacy-policy', label: 'Privacy Policy', icon: ShieldCheck },
  { slug: 'terms-of-use', label: 'Terms of Use', icon: Scale },
  { slug: 'disclaimer', label: 'Disclaimer', icon: AlertCircle },
  { slug: 'comment-policy', label: 'Comment Policy', icon: MessageSquare },
  { slug: 'about', label: 'About Us', icon: Info },
  { slug: 'contact', label: 'Contact Us', icon: Mail },
];

export function InstitutionalPageView({ page }: InstitutionalPageViewProps) {
  const meta = POLICY_METAS[page.slug] || DEFAULT_META;
  const PolicyIcon = meta.icon;

  const [tocItems, setTocItems] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  // 1. Scan and parse document headings for Table of Contents
  useEffect(() => {
    const headings = Array.from(
      document.querySelectorAll('.institutional-prose h2, .institutional-prose h3')
    );

    const parsed: TocItem[] = headings
      .map((h, index) => {
        const text = h.textContent?.trim() || '';
        if (!text) return null;

        let id = h.id;
        if (!id) {
          const childWithId = h.querySelector('[id]');
          if (childWithId && childWithId.id) {
            id = childWithId.id;
            h.id = id;
          } else {
            id = `sec-${index}-${text
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, '')
              .substring(0, 32)}`;
            h.id = id;
          }
        }

        return {
          id,
          text,
          level: h.tagName.toLowerCase() === 'h3' ? 3 : 2,
        };
      })
      .filter((item): item is TocItem => item !== null);

    setTocItems(parsed);
    if (parsed.length > 0 && !activeId) {
      setActiveId(parsed[0].id);
    }

    // Scroll progress & IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.1 }
    );

    headings.forEach((h) => observer.observe(h));

    const handleScroll = () => {
      const el = document.querySelector('.institutional-prose');
      if (el) {
        const rect = el.getBoundingClientRect();
        const total = rect.height;
        const current = -rect.top;
        if (total > 0) {
          const p = Math.min(100, Math.max(0, Math.round((current / (total - window.innerHeight * 0.4)) * 100)));
          setProgress(p);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [page.content]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('mediabirdmag@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-stone-50/60 dark:bg-[#070b14] text-stone-900 dark:text-slate-100 py-6 sm:py-10 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. HERO HEADER CARD */}
        <header className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 lg:p-10 mb-8 sm:mb-10 shadow-sm dark:shadow-xl relative overflow-hidden backdrop-blur-sm transition-colors duration-200">
          {/* Subtle ambient gradient lights */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-40 bg-indigo-500/5 dark:bg-indigo-950/20 rounded-full blur-3xl pointer-events-none" />

          {/* Breadcrumbs */}
          <nav
            className="flex items-center space-x-2 text-xs font-sans text-stone-500 dark:text-slate-400 mb-6 flex-wrap gap-y-1 relative z-10"
            aria-label="Breadcrumb"
          >
            <Link
              href="/"
              className="flex items-center space-x-1.5 text-stone-500 hover:text-stone-900 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-400" />
              <span>Home</span>
            </Link>
            <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
            <span className="text-stone-500 dark:text-slate-400 uppercase font-semibold tracking-wider text-[11px]">
              Institutional & Legal
            </span>
            <ChevronRight className="w-3 h-3 text-stone-300 dark:text-slate-600 shrink-0" />
            <span className="text-editorial-crimson dark:text-red-400 font-semibold line-clamp-1">
              {page.title}
            </span>
          </nav>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5 relative z-10">
            <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-editorial-crimson/10 dark:bg-editorial-crimson/20 border border-editorial-crimson/25 dark:border-editorial-crimson/30 text-xs font-sans font-bold text-editorial-crimson dark:text-red-300 shadow-xs">
              <PolicyIcon className="w-3.5 h-3.5" />
              <span>{meta.badge}</span>
            </span>

            <span className="inline-flex items-center px-3 py-1 rounded-full bg-stone-100/90 dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700/60 text-xs font-sans font-semibold text-stone-600 dark:text-slate-300 shadow-xs">
              {meta.badgeSub}
            </span>

            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-xs font-sans font-semibold text-emerald-800 dark:text-emerald-300 shadow-xs">
              <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{meta.version}</span>
            </span>
          </div>

          {/* Title */}
          <h1 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-white leading-[1.18] mb-4 relative z-10">
            {page.title}
          </h1>

          {/* Subtitle */}
          <p className="font-sans text-base sm:text-lg text-stone-600 dark:text-slate-300 leading-relaxed max-w-4xl mb-7 relative z-10">
            {meta.subtitle}
          </p>

          {/* Metadata & Actions Bar */}
          <div className="bg-stone-50/90 dark:bg-[#131c30]/90 border border-stone-200/80 dark:border-slate-700/60 rounded-2xl p-4 sm:px-6 sm:py-4 flex flex-wrap items-center justify-between gap-4 relative z-10 shadow-xs dark:shadow-inner transition-colors">
            {/* Left Indicators */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-sans text-stone-500 dark:text-slate-400">
              <div className="flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-stone-400 dark:text-slate-400" />
                <span>Effective: <strong>{meta.effectiveDate}</strong></span>
              </div>
              <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
              <div className="flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-stone-400 dark:text-slate-400" />
                <span>{meta.readTime}</span>
              </div>
              <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
              <div className="flex items-center space-x-1.5 text-stone-600 dark:text-slate-300">
                <Lock className="w-3.5 h-3.5 text-editorial-crimson" />
                <span>Official Publication Record</span>
              </div>
            </div>

            {/* Right Quick Actions */}
            <div className="flex items-center space-x-2.5">
              <button
                onClick={handleCopyLink}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson text-xs font-sans font-medium transition-colors shadow-xs"
                title="Copy shareable link"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copied' : 'Share'}</span>
              </button>

              <button
                onClick={handlePrint}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson text-xs font-sans font-medium transition-colors shadow-xs"
                title="Print this document"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </header>

        {/* 2. POLICY HUB NAVIGATION PILL BAR */}
        <section className="mb-8" aria-label="Policy Navigation Hub">
          <div className="bg-white/80 dark:bg-[#0e1626]/80 border border-stone-200/80 dark:border-slate-800/80 rounded-2xl p-2.5 shadow-xs backdrop-blur-sm">
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5">
              <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500 px-2 shrink-0">
                Legal Hub:
              </span>
              {POLICY_NAV_LINKS.map((link) => {
                const isActive = page.slug === link.slug;
                const LinkIconComponent = link.icon;
                return (
                  <Link
                    key={link.slug}
                    href={`/${link.slug}`}
                    className={`inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-sans font-semibold transition-all shrink-0 ${
                      isActive
                        ? 'bg-editorial-crimson text-white shadow-sm dark:bg-editorial-crimson'
                        : 'text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800/80 border border-transparent hover:border-stone-200 dark:hover:border-slate-700/60'
                    }`}
                  >
                    <LinkIconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-stone-400 dark:text-slate-400'}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. 2-COLUMN MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] gap-8 xl:gap-10 w-full items-start">
          {/* 3.1 LEFT COLUMN: STICKY TOC, KEY HIGHLIGHTS, QUICK CONTACT */}
          <aside className="space-y-6 lg:sticky lg:top-24 z-20 w-full">
            {/* Table of Contents Card */}
            <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm dark:shadow-lg space-y-4 transition-colors">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 dark:border-slate-800/80">
                <div className="flex items-center space-x-2">
                  <span className="w-1.5 h-4 bg-editorial-crimson rounded-full shrink-0" />
                  <h3 className="font-sans text-xs uppercase tracking-wider font-extrabold text-stone-800 dark:text-slate-200">
                    On This Page
                  </h3>
                </div>
                <span className="text-[11px] font-mono font-bold text-editorial-crimson dark:text-red-400">
                  {progress}% read
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-stone-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                <div
                  className="bg-editorial-crimson h-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Headings List */}
              <nav className="max-h-[380px] overflow-y-auto pr-1 space-y-1 text-xs font-sans scrollbar-thin">
                {tocItems.length === 0 ? (
                  <p className="text-stone-400 dark:text-slate-500 py-2 italic text-xs">
                    Overview & Full Text
                  </p>
                ) : (
                  tocItems.map((item, idx) => {
                    const isActive = activeId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block py-1.5 px-2.5 rounded-lg transition-colors leading-snug ${
                          item.level === 3 ? 'pl-5 text-[11px]' : 'font-medium'
                        } ${
                          isActive
                            ? 'bg-editorial-crimson/10 dark:bg-editorial-crimson/20 text-editorial-crimson dark:text-red-300 font-bold border-l-2 border-editorial-crimson'
                            : 'text-stone-600 dark:text-slate-400 hover:text-stone-900 dark:hover:text-white hover:bg-stone-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="line-clamp-2">
                          {item.level === 2 && `${idx + 1}. `}
                          {item.text}
                        </span>
                      </a>
                    );
                  })
                )}
              </nav>

              <button
                onClick={scrollToTop}
                className="w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl border border-stone-200 dark:border-slate-800 bg-stone-50/70 dark:bg-slate-900/60 hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-600 dark:text-slate-300 text-xs font-sans font-medium transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Back to Top</span>
              </button>
            </div>

            {/* Quick Contact Desk Mini-Card */}
            <div className="bg-stone-50/90 dark:bg-[#131c30]/90 border border-stone-200/80 dark:border-slate-700/60 rounded-2xl p-5 shadow-xs transition-colors space-y-3">
              <div className="flex items-center space-x-2 text-editorial-crimson dark:text-red-400 font-bold text-xs uppercase tracking-wider">
                <Mail className="w-3.5 h-3.5" />
                <span>Legal & Compliance Desk</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                Direct questions, takedown notices, or privacy access requests to our designated officers:
              </p>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700/80">
                <span className="font-mono text-xs text-stone-800 dark:text-slate-200 truncate select-all">
                  mediabirdmag@gmail.com
                </span>
                <button
                  onClick={handleCopyEmail}
                  className="p-1 rounded-md text-stone-500 hover:text-editorial-crimson hover:bg-stone-100 dark:hover:bg-slate-700 transition-colors shrink-0 ml-2"
                  title="Copy email address"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </aside>

          {/* 3.2 RIGHT COLUMN: EXECUTIVE SUMMARY, CONTENT CARD, FOOTER INQUIRIES */}
          <main className="min-w-0 w-full space-y-8">
            {/* Executive Highlights Card */}
            <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm dark:shadow-xl relative overflow-hidden backdrop-blur-sm transition-colors">
              <div className="flex items-center space-x-2.5 pb-4 mb-5 border-b border-stone-200/80 dark:border-slate-800/80">
                <span className="w-8 h-8 rounded-xl bg-editorial-crimson/10 dark:bg-editorial-crimson/20 text-editorial-crimson dark:text-red-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-sans text-base sm:text-lg font-bold text-stone-900 dark:text-white">
                    Executive Summary & Key Principles
                  </h2>
                  <p className="font-sans text-xs text-stone-500 dark:text-slate-400">
                    A plain-language summary of core tenets outlined in this official publication notice.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {meta.highlights.map((item, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-stone-50/80 dark:bg-slate-900/60 border border-stone-200/70 dark:border-slate-800/60 flex items-start space-x-3 transition-colors"
                  >
                    <div className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                      ✓
                    </div>
                    <div>
                      <h4 className="font-sans text-sm font-bold text-stone-900 dark:text-white leading-tight mb-1">
                        {item.title}
                      </h4>
                      <p className="font-sans text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Policy Content Body */}
            <article className="bg-white dark:bg-[#0e1626]/90 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm dark:shadow-xl backdrop-blur-sm transition-colors duration-200">
              <div className="institutional-prose font-sans leading-relaxed text-[17px] sm:text-[18px] text-stone-800 dark:text-slate-200 space-y-6
                [&>p]:text-[17px] sm:[&>p]:text-[18px] [&>p]:leading-[1.8] [&>p]:mb-5 [&>p]:text-stone-700 dark:[&>p]:text-slate-300
                [&>h1]:font-sans [&>h1]:text-2xl [&>h1]:sm:text-3xl [&>h1]:font-extrabold [&>h1]:text-stone-900 dark:[&>h1]:text-white [&>h1]:mt-8 [&>h1]:mb-4 [&>h1]:leading-tight
                [&>h2]:font-sans [&>h2]:text-[22px] sm:[&>h2]:text-[25px] [&>h2]:font-extrabold [&>h2]:text-stone-900 dark:[&>h2]:text-white [&>h2]:mt-10 [&>h2]:mb-4 [&>h2]:pt-6 [&>h2]:border-t [&>h2]:border-stone-100 dark:[&>h2]:border-slate-800/80 [&>h2]:leading-snug
                [&>h3]:font-sans [&>h3]:text-[18px] sm:[&>h3]:text-[20px] [&>h3]:font-bold [&>h3]:text-stone-900 dark:[&>h3]:text-white [&>h3]:mt-7 [&>h3]:mb-3 [&>h3]:leading-snug
                [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ul]:my-5 [&>ul]:text-[17px] sm:[&>ul]:text-[18px] [&>ul]:text-stone-700 dark:[&>ul]:text-slate-300 [&>ul]:leading-[1.75]
                [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>ol]:my-5 [&>ol]:text-[17px] sm:[&>ol]:text-[18px] [&>ol]:text-stone-700 dark:[&>ol]:text-slate-300 [&>ol]:leading-[1.75]
                [&>blockquote]:border-l-4 [&>blockquote]:border-editorial-crimson [&>blockquote]:pl-5 [&>blockquote]:italic [&>blockquote]:text-stone-800 dark:[&>blockquote]:text-slate-200 [&>blockquote]:bg-stone-50 dark:[&>blockquote]:bg-slate-900/50 [&>blockquote]:py-3 [&>blockquote]:rounded-r-lg [&>blockquote]:my-6
                [&>a]:text-editorial-crimson dark:[&>a]:text-red-400 [&>a]:underline [&>a]:underline-offset-2 hover:[&>a]:text-red-800 dark:hover:[&>a]:text-red-300
              ">
                <BlockRenderer
                  blocks={[{ id: 'inst_p', type: 'html', data: { html: page.content } }]}
                />
              </div>

              {/* Bottom Official Seal & Verification Stamp */}
              <div className="mt-12 pt-8 border-t border-stone-200/90 dark:border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs font-sans text-stone-500 dark:text-slate-400">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Verified Legal Notice • Document ID: <code className="font-mono text-stone-700 dark:text-slate-300">{page.id}</code></span>
                </div>
                <div>
                  <span>Jurisdiction: <strong>{meta.governingLaw}</strong></span>
                </div>
              </div>
            </article>

            {/* Official Legal & Compliance Footer Banner */}
            <div className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm dark:shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center space-x-2 text-xs font-sans font-bold uppercase tracking-wider text-editorial-crimson dark:text-red-400">
                  <ShieldAlert className="w-4 h-4" />
                  <span>Compliance & Rights Clearance</span>
                </div>
                <h3 className="font-sans text-xl sm:text-2xl font-bold text-stone-900 dark:text-white">
                  Questions or Notices Regarding This Policy?
                </h3>
                <p className="font-sans text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  Our compliance team reviews all inquiries, privacy requests, and legal notices. Typical response time is within 48 business hours.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="mailto:mediabirdmag@gmail.com"
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl bg-editorial-crimson hover:bg-red-700 text-white font-sans text-sm font-semibold transition-colors shadow-sm"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Compliance Desk</span>
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-2 px-5 py-3 rounded-2xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-slate-800 text-stone-700 dark:text-slate-200 hover:border-editorial-crimson hover:text-editorial-crimson text-sm font-sans font-semibold transition-colors"
                >
                  <span>Contact Page</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
