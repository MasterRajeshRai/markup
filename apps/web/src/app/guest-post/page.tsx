import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight,
  Home as HomeIcon,
  ArrowRight,
  Mail,
  Sparkles,
  CheckCircle2,
  FileCheck,
  ShieldCheck,
  Layers,
  Link2,
  Image as ImageIcon,
  PenTool,
  Clock,
  Compass,
  BookOpen,
  Coffee,
  Globe2,
  Rocket,
  Users2,
  ExternalLink,
} from 'lucide-react';
import { GuestPostPitchDesk } from '@/components/guest-post/GuestPostPitchDesk';

export const metadata: Metadata = {
  title: 'Write for Us (Guest Submissions) — Media Bird Magazine',
  description:
    'The essential rules, guidelines, and submission process for contributing guest posts, essays, and analysis to Media Bird Magazine.',
  alternates: {
    canonical: 'https://www.mediabirdmag.com/guest-post/',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.mediabirdmag.com/guest-post/',
    title: 'Write for Us (Guest Submissions) — Media Bird Magazine',
    description:
      'The essential rules, guidelines, and submission process for contributing guest articles to Media Bird Magazine.',
    images: [
      {
        url: '/images/guest-post-hero.png',
        width: 800,
        height: 835,
        alt: 'Write for Us — Media Bird Magazine',
      },
    ],
  },
};

export default function GuestPostPage() {
  const editorialRules = [
    {
      title: '100% Unique & Original',
      desc: 'Content must be unique — we don’t republish previously covered topics or syndicated pieces. Check out our latest posts to avoid duplicating ideas.',
      icon: CheckCircle2,
      accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    },
    {
      title: 'Exemplary Craftsmanship',
      desc: 'An article must be very well-written — grammatically, stylistically, and structurally polished with compelling prose that respects reader intellect.',
      icon: PenTool,
      accent: 'text-editorial-crimson dark:text-red-400 bg-editorial-crimson/10',
    },
    {
      title: 'Exclusive Publishing Rights',
      desc: 'We hold the right to remove content from MediaBird Magazine if it, or any part of it, is published on other websites. We care about an internet free of duplicate content.',
      icon: ShieldCheck,
      accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10',
    },
    {
      title: 'Substantive Reader Value',
      desc: 'Your post needs to provide real value to our readers — we respect our community and never bother them with low-quality, shallow filler.',
      icon: Sparkles,
      accent: 'text-purple-600 dark:text-purple-400 bg-purple-500/10',
    },
    {
      title: '5 Core Verticals Alignment',
      desc: 'Your post must be relevant — it should cover one or more key topics that involve: Culture, Leisure, Newscast, Odyssey, and Rendezvous.',
      icon: Layers,
      accent: 'text-[#052c54] dark:text-sky-400 bg-[#052c54]/10 dark:bg-sky-950/40',
    },
    {
      title: 'Data & Success Stories',
      desc: 'Success stories, statistical deep dives, and analytical frameworks are more than welcome. Ground your claims in primary data.',
      icon: FileCheck,
      accent: 'text-blue-600 dark:text-blue-400 bg-blue-500/10',
    },
    {
      title: 'Civil & Constructive Tone',
      desc: 'Stay positive — skip offensive topics, defamatory content, and negative attacks on competitors. Focus on nuanced discussion.',
      icon: Users2,
      accent: 'text-teal-600 dark:text-teal-400 bg-teal-500/10',
    },
    {
      title: 'Non-Promotional & Honest',
      desc: 'Don’t be too pushy and too promotional. Write for human intellectual curiosity rather than turning the piece into a sales pitch.',
      icon: BookOpen,
      accent: 'text-rose-600 dark:text-rose-400 bg-rose-500/10',
    },
  ];

  const verticals = [
    {
      slug: 'culture',
      name: 'Culture',
      tagline: 'Art, literary critique, cinema, architecture & cultural heritage',
      desc: 'Explore deep reflections on contemporary arts, film analysis, literary traditions, and historical intersections.',
      icon: Compass,
      color: 'border-amber-500/30 text-amber-600 dark:text-amber-400',
    },
    {
      slug: 'leisure',
      name: 'Leisure',
      tagline: 'Slow living, design, culinary arts, coffee & mindful wellness',
      desc: 'Celebrate deliberate pacing, craft coffee, interior aesthetics, travelogues, and thoughtful personal wellness.',
      icon: Coffee,
      color: 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
    },
    {
      slug: 'newscast',
      name: 'Newscast',
      tagline: 'Non-partisan public policy, educational reforms & societal discourse',
      desc: 'Investigate the civic developments, institutional reforms, and societal trends shaping our collective future.',
      icon: Globe2,
      color: 'border-blue-500/30 text-blue-600 dark:text-blue-400',
    },
    {
      slug: 'odyssey',
      name: 'Odyssey',
      tagline: 'Scientific frontiers, AI ethics, tech paradigm shifts & energy',
      desc: 'Examine groundbreaking scientific discovery, ethical AI dilemmas, clean energy transitions, and future horizons.',
      icon: Rocket,
      color: 'border-purple-500/30 text-purple-600 dark:text-purple-400',
    },
    {
      slug: 'rendezvous',
      name: 'Rendezvous',
      tagline: 'Profiles of changemakers, thinkers, innovators & cultural icons',
      desc: 'Intimate conversations and biographical portraits of visionaries creating impact across modern creative fields.',
      icon: Users2,
      color: 'border-editorial-crimson/30 text-editorial-crimson dark:text-red-400',
    },
  ];

  const guidelines = [
    {
      title: 'Article Length',
      highlight: 'Minimum 1,000 Words',
      desc: 'An article should cover a minimum of 1,000 words. We especially favor well-researched long-form essays between 1,200 and 2,500 words with verifiable citations.',
      badge: '1,000+ words',
    },
    {
      title: 'Headline & Title',
      highlight: 'Max 55 Characters',
      desc: 'Title shouldn’t be longer than 55 characters. Keep it clear, captivating, and accurate without relying on manipulative clickbait.',
      badge: '< 55 chars',
    },
    {
      title: 'Formatting & Layout',
      highlight: 'Structured & Scannable',
      desc: 'Content should be divided into smaller paragraphs containing proper H2 and H3 headings, sub-headings, bulleted takeaways, stats, and images.',
      badge: 'H2 / H3 tags',
    },
    {
      title: 'Outbound Links',
      highlight: 'Max 5 Links per Piece',
      desc: 'Do not overreach the limit of 5 links per article. We guarantee 1 follow and 1 nofollow backlink with keyword-appropriate anchor text to your website or partner.',
      badge: '1 Follow + 1 Nofollow',
    },
    {
      title: 'Human-First SEO',
      highlight: 'Users Over Search Bots',
      desc: 'Create content for users, not for SEO. Keywords are important to get ranked in search engines, but avoid keyword stuffing — focus on providing real value to readers.',
      badge: 'Zero Stuffing',
    },
    {
      title: 'Visual Assets',
      highlight: '~1600 × 1000 px Graphics',
      desc: 'All graphics should be attached in high-resolution .jpg or WebP format (~1600 × 1000 px). All graphics must come from a legitimate, credited source.',
      badge: 'WebP / JPG',
    },
  ];

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-slate-100 py-8 sm:py-12 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        {/* 1. BREADCRUMB */}
        <nav
          className="flex items-center space-x-2 text-xs font-sans text-stone-500 dark:text-slate-400"
          aria-label="Breadcrumb"
        >
          <Link
            href="/"
            className="flex items-center space-x-1.5 hover:text-stone-900 dark:hover:text-white transition-colors"
          >
            <HomeIcon className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-stone-300 dark:text-slate-600 shrink-0" />
          <span className="text-editorial-crimson dark:text-red-400 font-semibold">Write for Us</span>
        </nav>

        {/* 2. HERO SECTION */}
        <section className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm dark:shadow-xl relative overflow-hidden backdrop-blur-sm transition-colors">
          <div className="absolute top-0 right-0 -mr-28 -mt-28 w-96 h-96 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            {/* Left Column: Heading & Authentic Intro */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
                <Sparkles className="w-3.5 h-3.5 text-editorial-crimson shrink-0" />
                <span>WRITE FOR US — GUEST SUBMISSIONS</span>
              </div>

              <h1 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-stone-900 dark:text-white leading-[1.18]">
                The Essential Rules for Contributing to{' '}
                <span className="text-editorial-crimson dark:text-red-400 underline decoration-editorial-crimson/40 decoration-wavy underline-offset-4">
                  MediaBird Magazine
                </span>
              </h1>

              <div className="space-y-4 text-stone-600 dark:text-slate-300 font-sans text-sm sm:text-base leading-relaxed">
                <p className="text-base sm:text-lg font-medium text-stone-800 dark:text-slate-200">
                  Thank you for showing interest in writing a guest post for <strong>MediaBird Magazine</strong>. We are
                  glad you are here.
                </p>
                <p>
                  Please take some time to review this entire page as it clearly explains the guidelines, the submission
                  process, and the type of content we accept. We believe in slow, thoughtful journalism that informs and
                  inspires.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <a
                  href="#pitch-desk"
                  className="px-6 py-3 bg-editorial-crimson hover:bg-red-700 text-white text-xs font-sans font-bold uppercase tracking-wider rounded-full transition-all shadow-md hover:shadow-lg inline-flex items-center space-x-2"
                >
                  <span>Submit Your Pitch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#guidelines"
                  className="px-6 py-3 bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-200 text-xs font-sans font-bold uppercase tracking-wider rounded-full transition-colors inline-flex items-center space-x-2"
                >
                  <span>Submission Specs</span>
                </a>
                <a
                  href="mailto:hello@mediabirdmag.com"
                  className="px-4 py-3 text-xs font-sans font-semibold text-editorial-crimson dark:text-red-400 hover:underline inline-flex items-center space-x-1.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>hello@mediabirdmag.com</span>
                </a>
              </div>
            </div>

            {/* Right Column: Hero Illustration Graphic */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[340px] sm:max-w-[400px] aspect-[800/835] rounded-3xl bg-white dark:bg-[#131c30] p-4 sm:p-6 border border-stone-200/90 dark:border-slate-700/80 shadow-md dark:shadow-2xl flex items-center justify-center group hover:scale-[1.01] transition-transform duration-300 overflow-hidden">
                <Image
                  src="/images/guest-post-hero.png"
                  alt="Write for Us at Media Bird Magazine"
                  width={800}
                  height={835}
                  priority
                  className="w-full h-full object-contain drop-shadow-sm select-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. METRICS AT A GLANCE STRIP */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-editorial-crimson/10 text-editorial-crimson dark:text-red-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black font-sans text-stone-900 dark:text-white">1,000+</div>
              <div className="text-xs font-sans text-stone-500 dark:text-slate-400">Min. Word Count</div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-[#052c54]/10 text-[#052c54] dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black font-sans text-stone-900 dark:text-white">5 Verticals</div>
              <div className="text-xs font-sans text-stone-500 dark:text-slate-400">Culture to Odyssey</div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Link2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black font-sans text-stone-900 dark:text-white">1 + 1 Backlink</div>
              <div className="text-xs font-sans text-stone-500 dark:text-slate-400">Follow + Nofollow</div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-xs flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black font-sans text-stone-900 dark:text-white">48–72h</div>
              <div className="text-xs font-sans text-stone-500 dark:text-slate-400">Editorial Review</div>
            </div>
          </div>
        </section>

        {/* 4. ESSENTIAL RULES BENTO SECTION */}
        <section id="rules" className="space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
              <span className="w-1.5 h-1.5 rounded-full bg-editorial-crimson" />
              <span>Editorial Integrity &amp; Quality</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              The Essential Rules for Contributing
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
              We hold the highest editorial standards to preserve an authentic, reflective reading experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {editorialRules.map((rule) => {
              const IconComponent = rule.icon;
              return (
                <div
                  key={rule.title}
                  className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs hover:shadow-md dark:hover:shadow-slate-900/50 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className={`w-11 h-11 rounded-xl ${rule.accent} flex items-center justify-center shrink-0`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <h3 className="font-sans text-base font-bold text-stone-900 dark:text-white leading-tight">
                      {rule.title}
                    </h3>
                    <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed">{rule.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-stone-100/80 dark:bg-[#0c1220] border border-stone-200 dark:border-slate-800/80 text-center max-w-3xl mx-auto">
            <p className="font-sans text-xs sm:text-sm text-stone-700 dark:text-slate-300 font-medium">
              ✦ We hope you understand that following these rules will help keep your favourite publication valuable,
              authoritative, and reader-friendly.
            </p>
          </div>
        </section>

        {/* 5. THE 5 EDITORIAL VERTICALS */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
              <Compass className="w-3.5 h-3.5" />
              <span>Core Subject Areas</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Explore Our 5 Verticals
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400">
              Every submission must meaningfully address one or more of our five signature categories.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {verticals.map((vert) => {
              const IconComp = vert.icon;
              return (
                <div
                  key={vert.slug}
                  className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-2.5 rounded-xl border ${vert.color} bg-stone-50 dark:bg-slate-800/60`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-sans font-bold uppercase tracking-wider text-stone-400 dark:text-slate-500">
                        Vertical
                      </span>
                    </div>

                    <h3 className="font-sans text-xl font-bold text-stone-900 dark:text-white">{vert.name}</h3>
                    <p className="font-sans text-xs font-semibold text-editorial-crimson dark:text-red-400">
                      {vert.tagline}
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                      {vert.desc}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-stone-100 dark:border-slate-800/80">
                    <Link
                      href={`/category/${vert.slug}`}
                      className="text-xs font-sans font-bold text-stone-700 dark:text-slate-300 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors inline-flex items-center space-x-1"
                    >
                      <span>Read {vert.name} Stories</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* Suggest a Cross-Disciplinary Story Card */}
            <div className="bg-editorial-crimson text-white rounded-2xl p-6 shadow-md flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-sans text-xl font-bold text-white">Cross-Disciplinary Ideas?</h3>
                <p className="font-sans text-xs sm:text-sm text-red-100 leading-relaxed">
                  Have an investigative piece combining science, politics, and culture? We celebrate interdisciplinary
                  essays that defy conventional genre boundaries.
                </p>
              </div>

              <div className="pt-2">
                <a
                  href="#pitch-desk"
                  className="px-4 py-2.5 bg-white text-editorial-crimson hover:bg-stone-100 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-1.5"
                >
                  <span>Pitch Your Idea</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 6. GUIDELINES FOR SUBMITTING A POST */}
        <section id="guidelines" className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
              <FileCheck className="w-3.5 h-3.5" />
              <span>Technical &amp; Editorial Specs</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              Guidelines for Submitting a Post
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400">
              Follow these clear guidelines to prevent submission delays and editorial rejections:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guidelines.map((g) => (
              <div
                key={g.title}
                className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-sans font-bold uppercase tracking-wider text-editorial-crimson dark:text-red-400">
                      {g.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-stone-100 dark:bg-slate-800 text-stone-700 dark:text-slate-300">
                      {g.badge}
                    </span>
                  </div>
                  <h3 className="font-sans text-lg font-bold text-stone-900 dark:text-white">{g.highlight}</h3>
                  <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                    {g.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. WHERE TO SEND YOUR WELL-PREPARED ARTICLE? */}
        <section className="bg-stone-100/70 dark:bg-[#0c1220] border border-stone-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 space-y-8 transition-colors">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Where to Send Your Well-Prepared Article?
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
              When your draft satisfies all rules and guidelines, submit it directly to our editorial inbox.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-editorial-crimson/10 text-editorial-crimson dark:text-red-400 flex items-center justify-center">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="font-sans text-base font-bold text-stone-900 dark:text-white">1. Google Docs Link</h3>
              <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Send your content to <strong className="text-stone-900 dark:text-white">hello@mediabirdmag.com</strong>{' '}
                attached as a Google Docs document with comment permissions enabled.
              </p>
            </div>

            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#052c54]/10 text-[#052c54] dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center">
                <PenTool className="w-5 h-5" />
              </div>
              <h3 className="font-sans text-base font-bold text-stone-900 dark:text-white">2. Bio &amp; Profile Picture</h3>
              <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                Your submission should include a short author bio (50–100 words), high-res author photo, and links to
                your website or social media profiles.
              </p>
            </div>

            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </div>
              <h3 className="font-sans text-base font-bold text-stone-900 dark:text-white">3. Attributed Graphics</h3>
              <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                All graphics (~1600 × 1000 px) must be attached in .jpg or WebP format from legitimate, copyright-cleared
                sources with explicit source attribution.
              </p>
            </div>
          </div>

          {/* Action Banner */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200/80 dark:border-slate-800/80 pt-6">
            <div className="space-y-1">
              <div className="text-xs font-sans font-bold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                GET IN TOUCH WITH US
              </div>
              <div className="text-sm font-sans font-semibold text-stone-900 dark:text-white">
                Ready to submit? Dispatch your pitch directly to our editors.
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="mailto:hello@mediabirdmag.com?subject=Guest%20Post%20Submission%20-%20Media%20Bird%20Magazine"
                className="px-6 py-3 bg-editorial-crimson hover:bg-red-700 text-white rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg inline-flex items-center space-x-2"
              >
                <Mail className="w-4 h-4" />
                <span>SEND US AN EMAIL</span>
              </a>
              <Link
                href="/contact"
                className="px-5 py-3 bg-stone-200 dark:bg-slate-800 hover:bg-stone-300 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-200 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-2"
              >
                <span>Contact Desk</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 8. INTERACTIVE PITCH & SUBMISSION DESK + FAQ */}
        <GuestPostPitchDesk />
      </div>
    </div>
  );
}