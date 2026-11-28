import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ChevronRight,
  Home as HomeIcon,
  ArrowRight,
  Mail,
  PenTool,
  Linkedin,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us — Media Bird Magazine',
  description:
    'Media Bird Magazine is the gateway to your cognitive world. Fresh, fearless, and fundamental stories telling it slow and saying it right.',
  alternates: {
    canonical: 'https://www.mediabirdmag.com/about/',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.mediabirdmag.com/about/',
    title: 'About Us — Media Bird Magazine',
    description:
      'Media Bird Magazine is the gateway to your cognitive world. Dive deep, fly high.',
    images: [
      {
        url: '/images/mediabird-logo.png',
        width: 600,
        height: 600,
        alt: 'Media Bird Magazine Logo',
      },
    ],
  },
};

export default function AboutPage() {
  const team = [
    {
      name: 'Ankita',
      role: 'Founder, CEO',
      bio: 'Steering the editorial and strategic vision of Media Bird Magazine. Championing slow journalism, independent media, and intellectual curiosity.',
      initials: 'A',
      accentColor: 'bg-editorial-crimson text-white',
      linkedin: 'https://www.linkedin.com',
      twitter: 'https://x.com/mediabirdmag',
    },
    {
      name: 'Ashish Mishra',
      role: 'Guest Writer',
      bio: 'Focusing on investigative reporting, socio-political discourse, and policy impact across emerging national and global conversations.',
      initials: 'AM',
      accentColor: 'bg-[#052c54] text-white',
      linkedin: 'https://www.linkedin.com',
      twitter: 'https://x.com/mediabirdmag',
    },
    {
      name: 'Bhardwaj Mishra',
      role: 'Guest Writer',
      bio: 'Covering arts, cultural history, cinema, literature, and philosophical essays with a deliberate slow-journalism lens.',
      initials: 'BM',
      accentColor: 'bg-stone-700 dark:bg-slate-700 text-white',
      linkedin: 'https://www.linkedin.com',
      twitter: 'https://x.com/mediabirdmag',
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
          <span className="text-editorial-crimson dark:text-red-400 font-semibold">About Us</span>
        </nav>

        {/* 2. HERO SECTION */}
        <section className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm dark:shadow-xl relative overflow-hidden backdrop-blur-sm transition-colors">
          {/* Subtle ambient lighting */}
          <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-editorial-crimson/5 dark:bg-editorial-crimson/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
            {/* Left Column: Text & Story */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
                <Sparkles className="w-3 h-3 text-editorial-crimson shrink-0" />
                <span>DIVE DEEP, FLY HIGH.</span>
              </div>

              <h1 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-black tracking-tight text-stone-900 dark:text-white leading-[1.18]">
                MediaBird is the{' '}
                <span className="text-editorial-crimson dark:text-red-400 underline decoration-editorial-crimson/40 decoration-wavy underline-offset-4">
                  Gateway
                </span>{' '}
                to Your Cognitive World!
              </h1>

              <div className="space-y-4 text-stone-600 dark:text-slate-300 font-sans text-base sm:text-lg leading-relaxed">
                <p>
                  Hello! We’re <strong>Team Media Bird</strong>. We are trying hard to bring content on your screens,
                  across your feeds that’s unapologetically honest and equally interesting.
                </p>
                <p className="text-sm sm:text-base text-stone-600 dark:text-slate-400">
                  As an online magazine platform we are determined to provide you stories with fresh, funny, and
                  fundamental intel about what you truly care about across{' '}
                  <strong className="text-stone-800 dark:text-slate-200">
                    Culture, Leisure, Newscast, Odyssey, and Rendezvous
                  </strong>
                  .
                </p>
                <p className="text-sm sm:text-base text-stone-600 dark:text-slate-400">
                  Keep scrolling to read interesting stories and get to know us, also feel free to reach out and share your
                  opinion. Hope you have a wonderful day!
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/"
                  className="px-6 py-3 bg-editorial-crimson hover:bg-red-700 text-white text-xs font-sans font-bold uppercase tracking-wider rounded-full transition-all shadow-md hover:shadow-lg inline-flex items-center space-x-2"
                >
                  <span>Start Reading</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/contact"
                  className="px-6 py-3 bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-200 text-xs font-sans font-bold uppercase tracking-wider rounded-full transition-colors inline-flex items-center space-x-2"
                >
                  <span>Get In Touch</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Official Media Bird Emblem */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[360px] lg:h-[360px] rounded-3xl bg-white dark:bg-[#131c30] p-6 sm:p-8 border border-stone-200/90 dark:border-slate-700/80 shadow-md dark:shadow-2xl flex items-center justify-center group hover:scale-[1.02] transition-transform duration-300">
                <Image
                  src="/images/mediabird-logo.png"
                  alt="Media Bird Magazine Official Logo"
                  width={600}
                  height={600}
                  priority
                  className="w-full h-full object-contain drop-shadow-sm select-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. A TEAM OF VISIONARIES */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
              <span className="w-1.5 h-1.5 rounded-full bg-editorial-crimson" />
              <span>Editorial Leadership</span>
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              A team of visionaries
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400 leading-relaxed">
              Meet the minds curating slow, reflective journalism, cultural essays, and honest intel.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white dark:bg-[#0e1626]/95 border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md dark:hover:shadow-slate-900/50 transition-all duration-300 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  {/* Monogram Badge */}
                  <div className="flex items-center space-x-3.5">
                    <div
                      className={`w-14 h-14 rounded-2xl ${member.accentColor} flex items-center justify-center font-sans font-black text-xl shadow-xs shrink-0 select-none`}
                    >
                      {member.initials}
                    </div>
                    <div>
                      <h3 className="font-sans text-lg sm:text-xl font-bold text-stone-900 dark:text-white leading-tight">
                        {member.name}
                      </h3>
                      <p className="font-sans text-xs font-semibold text-editorial-crimson dark:text-red-400 uppercase tracking-wider mt-1">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {/* Bio */}
                  <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                    {member.bio}
                  </p>
                </div>

                {/* Social Connect */}
                <div className="pt-3 border-t border-stone-100 dark:border-slate-800/80 flex items-center space-x-3 text-xs font-sans text-stone-500 dark:text-slate-400">
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1.5 hover:text-editorial-crimson dark:hover:text-red-400 transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>Linkedin</span>
                  </a>
                  <span className="text-stone-300 dark:text-slate-700">•</span>
                  <a
                    href={member.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-1.5 hover:text-stone-900 dark:hover:text-white transition-colors"
                  >
                    <span>𝕏</span>
                    <span>X</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. GET IN TOUCH WITH US */}
        <section className="bg-stone-100/70 dark:bg-[#0c1220] border border-stone-200/80 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 space-y-8 transition-colors">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-white tracking-tight">
              Get In Touch With Us!
            </h2>
            <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
              Want to get in touch? We make it our priority to respond as soon as possible, however, please allow at least
              48h before getting back to us.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Talk to us */}
            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-editorial-crimson/10 text-editorial-crimson dark:text-red-400 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-stone-900 dark:text-white">
                  Talk to us
                </h3>
                <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                  Looking for financial inquiries, general questions, partnerships, affiliate programs or any other query?
                  Feel free to reach out to us.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-2 text-xs font-sans font-bold uppercase tracking-wider text-editorial-crimson hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                >
                  <span>Get in touch</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Guest Posting */}
            <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xs flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#052c54]/10 text-[#052c54] dark:bg-sky-950/40 dark:text-sky-400 flex items-center justify-center">
                  <PenTool className="w-5 h-5" />
                </div>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-stone-900 dark:text-white">
                  Guest Posting
                </h3>
                <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
                  Interested in writing for us as a guest writer? We welcome you to share your unique insights and ideas
                  with our audience.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/guest-post"
                  className="inline-flex items-center space-x-2 text-xs font-sans font-bold uppercase tracking-wider text-editorial-crimson hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                >
                  <span>Write For Us</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
