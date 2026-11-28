import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  ChevronRight,
  Home as HomeIcon,
  Mail,
  Sparkles,
  Clock,
  ShieldCheck,
  Users2,
  PenTool,
  ArrowRight,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { ContactFormDesk } from '@/components/contact/ContactFormDesk';

export const metadata: Metadata = {
  title: 'Contact Us — Media Bird Magazine',
  description:
    'Get in touch with the editors, newsroom, and publishers at Media Bird Magazine. Send story tips, editorial feedback, or general inquiries.',
  alternates: {
    canonical: 'https://www.mediabirdmag.com/contact/',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.mediabirdmag.com/contact/',
    title: 'Contact Us — Media Bird Magazine',
    description:
      'Get in touch with the editors and publishers at Media Bird Magazine. Send story tips, editorial feedback, or general inquiries.',
    images: [
      {
        url: '/images/mediabird-logo.png',
        width: 600,
        height: 600,
        alt: 'Media Bird Magazine Contact Newsroom',
      },
    ],
  },
};

export default function ContactPage() {
  const contactDesks = [
    {
      title: 'Editorial & Story Tips',
      email: 'mediabirdmag@gmail.com',
      desc: 'For investigative story leads, whistleblowers, cultural commentary, and newsroom pitches.',
      badge: 'Newsroom',
      color: 'text-editorial-crimson dark:text-red-400 bg-editorial-crimson/10',
    },
    {
      title: 'General Inquiries',
      email: 'hello@mediabirdmag.com',
      desc: 'For general readership questions, feedback, subscription queries, or technical support.',
      badge: 'Help Desk',
      color: 'text-[#052c54] dark:text-sky-400 bg-[#052c54]/10 dark:bg-sky-950/40',
    },
    {
      title: 'Advertising & Partnerships',
      email: 'mediabirdmag@gmail.com',
      desc: 'For sponsored essays, custom editorial series, brand collaborations, and media kits.',
      badge: 'Commercial',
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10',
    },
  ];

  const faqs = [
    {
      q: 'How long does it take to receive a response?',
      a: 'We review incoming correspondence daily and typically respond within 24 to 48 business hours. For urgent breaking news tips, our editorial desk monitors leads round the clock.',
    },
    {
      q: 'How do I submit a confidential story tip or whistleblower leak?',
      a: 'You can email our investigative desk directly at mediabirdmag@gmail.com with “[CONFIDENTIAL TIP]” in the subject line. We strictly honor journalistic source confidentiality.',
    },
    {
      q: 'Can I submit a guest post through this form?',
      a: 'For guest submissions, we recommend reviewing our dedicated Write for Us page at /guest-post, where you can inspect formatting requirements, word count rules, and submit a formatted pitch.',
    },
    {
      q: 'How do I request a correction or clarify a factual claim?',
      a: 'We take factual accuracy with utmost seriousness. Select “Corrections & Fact-Checking” in the contact form, link to the article URL, and provide verified primary source citations.',
    },
  ];

  return (
    <div className="min-h-screen bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-slate-100 py-8 sm:py-12 transition-colors duration-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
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
          <span className="text-editorial-crimson dark:text-red-400 font-semibold">Contact Us</span>
        </nav>

        {/* 2. 2-COLUMN LAYOUT: SCROLLABLE LEFT CONTENT + STICKY RIGHT FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 w-full">
          {/* 2.1 LEFT COLUMN: SCROLLABLE EDITORIAL CONTENT (7 COLS) */}
          <div className="lg:col-span-7 xl:col-span-7 space-y-8 sm:space-y-10 min-w-0">
            {/* Hero / Header */}
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
                <Sparkles className="w-3.5 h-3.5 text-editorial-crimson shrink-0" />
                <span>WE&apos;RE HERE TO HELP</span>
              </div>

              <h1 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-stone-900 dark:text-white leading-[1.16]">
                Get In Touch With{' '}
                <span className="text-editorial-crimson dark:text-red-400 underline decoration-editorial-crimson/40 decoration-wavy underline-offset-4">
                  MediaBird Magazine
                </span>
              </h1>

              <p className="text-stone-600 dark:text-slate-300 font-sans text-base sm:text-lg leading-relaxed">
                Fill out the contact form or reach our specialized desks directly. Whether you have an investigative
                lead, editorial inquiry, partnership proposal, or letter to the editor — we are here to listen and engage.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-sans text-stone-500 dark:text-slate-400">
                <div className="flex items-center space-x-1.5">
                  <Clock className="w-4 h-4 text-editorial-crimson shrink-0" />
                  <span>Response in &lt; 48 business hours</span>
                </div>
                <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
                <div className="flex items-center space-x-1.5">
                  <Lock className="w-4 h-4 text-editorial-crimson shrink-0" />
                  <span>Strict Source Confidentiality</span>
                </div>
                <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">•</span>
                <div className="flex items-center space-x-1.5">
                  <Users2 className="w-4 h-4 text-editorial-crimson shrink-0" />
                  <span>Direct Human Newsroom</span>
                </div>
              </div>
            </div>

            {/* Direct Desks Directory */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-sans font-extrabold uppercase tracking-widest text-stone-500 dark:text-slate-400">
                  Direct Inquiries Directory
                </h2>
                <span className="text-xs font-sans text-stone-400">3 Specialized Desks</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {contactDesks.map((desk) => (
                  <div
                    key={desk.title}
                    className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-3 hover:border-editorial-crimson/40 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${desk.color}`}>
                          {desk.badge}
                        </span>
                      </div>
                      <h3 className="font-sans text-sm font-bold text-stone-900 dark:text-white leading-snug">
                        {desk.title}
                      </h3>
                      <p className="font-sans text-[11px] text-stone-600 dark:text-slate-400 leading-relaxed">
                        {desk.desc}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-100 dark:border-slate-800/80">
                      <a
                        href={`mailto:${desk.email}`}
                        className="inline-flex items-center space-x-1 text-xs font-sans font-bold text-editorial-crimson dark:text-red-400 hover:underline break-all"
                      >
                        <Mail className="w-3 h-3 shrink-0" />
                        <span>{desk.email}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Guest Writing Bridge Card */}
            <div className="bg-gradient-to-br from-[#052c54] to-[#0a192f] text-white rounded-3xl p-6 sm:p-7 shadow-md flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                  <PenTool className="w-4 h-4 text-sky-300" />
                </div>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-white">Interested in Writing for Us?</h3>
                <p className="font-sans text-xs sm:text-sm text-sky-100/80 leading-relaxed">
                  We welcome thoughtful guest essays, cultural reviews, and analytical reporting across our 5 verticals.
                  Review our contribution rules, formatting specifications, and submit your pitch directly.
                </p>
              </div>
              <div>
                <Link
                  href="/guest-post"
                  className="px-5 py-2.5 bg-white text-[#052c54] hover:bg-stone-100 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-1.5"
                >
                  <span>Write for Us Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Official Social Newsrooms & Source Privacy */}
            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
              <div className="space-y-3">
                <h3 className="font-sans text-base font-bold text-stone-900 dark:text-white">
                  Official Social Newsrooms
                </h3>
                <p className="font-sans text-xs text-stone-500 dark:text-slate-400 leading-relaxed">
                  Connect with our editorial channels for breaking stories, cultural dispatch alerts, and newsroom updates:
                </p>
                <div className="grid grid-cols-3 gap-2.5 text-center font-sans text-xs font-bold">
                  <a
                    href="https://www.facebook.com/mediabirdmag"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-800 dark:text-slate-200 transition-colors"
                  >
                    Facebook
                  </a>
                  <a
                    href="https://x.com/mediabirdmag"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-800 dark:text-slate-200 transition-colors"
                  >
                    X / Twitter
                  </a>
                  <a
                    href="https://www.instagram.com/mediabirdmag"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-stone-50 dark:bg-slate-800/60 hover:bg-stone-100 dark:hover:bg-slate-800 text-stone-800 dark:text-slate-200 transition-colors"
                  >
                    Instagram
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-100 dark:border-slate-800/80 flex items-center space-x-2 text-xs font-sans text-stone-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-editorial-crimson dark:text-red-400 shrink-0" />
                <span>We rigorously defend journalistic source confidentiality and whistleblower anonymity.</span>
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Common Inquiries</span>
                </div>
                <h2 className="font-sans text-xl sm:text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {faqs.map((faq) => (
                  <div
                    key={faq.q}
                    className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-5 space-y-2 shadow-xs"
                  >
                    <h3 className="font-sans text-sm font-bold text-stone-900 dark:text-white">
                      {faq.q}
                    </h3>
                    <p className="font-sans text-xs text-stone-600 dark:text-slate-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 2.2 RIGHT COLUMN: STICKY CONTACT FORM (5 COLS) */}
          <aside className="lg:col-span-5 xl:col-span-5 w-full">
            <div className="lg:sticky lg:top-24 z-20">
              <ContactFormDesk />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}