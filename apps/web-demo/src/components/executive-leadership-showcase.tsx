'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Trophy, Scale, GraduationCap, User,
  TrendingUp, Shield, ShieldCheck, Building2, Handshake,
  ArrowRight
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-6 sm:space-y-7 select-none">
      {/* ── Ambient Background Elements (Website Brand Colors: #00296b, #003f88, #4cc9f0) ── */}
      {/* Floating Soft Indigo Orb at Top-Left with Gentle Pulse Animation */}
      <div
        className="absolute -top-3 left-2 sm:left-8 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#003f88]/25 animate-pulse pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Right Organic Brand Bloom */}
      <div
        className="absolute -top-20 right-0 w-72 sm:w-80 h-72 sm:h-80 rounded-full bg-gradient-to-br from-[#003f88]/10 via-[#4cc9f0]/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Bottom Left Organic Brand Bloom */}
      <div
        className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-gradient-to-tr from-[#00296b]/10 via-[#E8EFF7]/50 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER (THEME COLORS & TYPOGRAPHY) ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2 z-10">
        {/* Top Centered Pill with Flanking Brand Gradient Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-r from-transparent via-[#003f88]/30 to-[#003f88]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-purple-800/60 transition-all duration-300 hover:border-[#003f88]/40">
            <Users className="h-3.5 w-3.5 text-[#00296b]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-l from-transparent via-[#003f88]/30 to-[#003f88]/50" />
        </div>

        {/* Two-Line High-Impact Headline in Theme Colors */}
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.15] font-display">
          <span className="text-[#00296b] dark:text-white">Expertise That Inspires</span> <br />
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold">
            Confidence That Lasts.
          </span>
        </h2>

        {/* Subtitle Text */}
        <p className="text-gray-600 dark:text-purple-200/80 text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>

        {/* Theme Gradient Accent Bar under Subtitle */}
        <div className="w-12 h-1 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. DUAL EXECUTIVE CARDS (ANIMATED & THEMED) ── */}
      <div className="relative grid lg:grid-cols-2 gap-5 xl:gap-6 items-stretch z-10">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative rounded-[1.75rem] bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-purple-900/40 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 shadow-[0_12px_36px_rgba(58,12,163,0.06)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] hover:-translate-y-1.5 transition-all duration-500 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          {/* Top subtle brand highlight line with cyan shimmer on hover */}
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

          {/* Left Column: Portrait Arch Container + Animated Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#E8EFF7] via-purple-50/70 to-white dark:from-[#1a1d24] dark:via-[#1a1d24] dark:to-[#15171c] border border-[#003f88]/15 dark:border-purple-800/40 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#003f88]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image with Smooth Hover Zoom Animation */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  priority
                  sizes="(max-width: 768px) 240px, 280px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-8 text-white dark:text-[#15171c] fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-8 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,28 C50,42 140,5 200,22"
                    fill="none"
                    stroke="#003f88"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern with Interactive Hover Transition */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#003f88]/25 group-hover:bg-[#003f88]/50 transition-colors duration-300"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] self-start border border-[#003f88]/25 dark:border-purple-800/60 shadow-2xs">
                <Trophy className="h-3 w-3 text-[#00296b]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              {/* Partner Name (Single Line) */}
              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#00296b] dark:text-white font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors duration-300">
                CA Deepesh Varshney
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-semibold text-[#003f88] dark:text-[#4cc9f0] flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#003f88] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Interactive Micro-Animations */}
            <div className="space-y-2 pt-0.5">
              {[
                { icon: Scale, text: 'Statutory & Tax Audit (Sec 44AB)' },
                { icon: TrendingUp, text: 'Internal Financial Controls (IFC)' },
                { icon: Shield, text: 'Ind AS Transition & GAAP Reporting' },
                { icon: ShieldCheck, text: 'Section 148 Faceless Scrutiny Defense' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="group/item flex items-center gap-2.5 transition-transform duration-200 hover:translate-x-1"
                >
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#E8EFF7] dark:bg-purple-950/60 border border-[#003f88]/20 dark:border-purple-800/50 text-[#00296b] dark:text-[#4cc9f0] group-hover/item:bg-[#00296b] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#00296b] dark:text-purple-100 text-xs sm:text-[12.5px] font-medium leading-tight group-hover/item:text-[#00296b] dark:group-hover/item:text-[#4cc9f0] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button with Brand Gradient & Arrow Slide Animation */}
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-[0_4px_14px_rgba(58,12,163,0.22)] hover:shadow-[0_6px_20px_rgba(58,12,163,0.35)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="group relative rounded-[1.75rem] bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-purple-900/40 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 shadow-[0_12px_36px_rgba(58,12,163,0.06)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] hover:-translate-y-1.5 transition-all duration-500 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          {/* Top subtle brand highlight line with cyan shimmer on hover */}
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

          {/* Left Column: Portrait Arch Container + Animated Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#E8EFF7] via-purple-50/70 to-white dark:from-[#1a1d24] dark:via-[#1a1d24] dark:to-[#15171c] border border-[#003f88]/15 dark:border-purple-800/40 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#003f88]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image with Smooth Hover Zoom Animation */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  priority
                  sizes="(max-width: 768px) 240px, 280px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-8 text-white dark:text-[#15171c] fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-8 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,28 C50,42 140,5 200,22"
                    fill="none"
                    stroke="#003f88"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern with Interactive Hover Transition */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#003f88]/25 group-hover:bg-[#003f88]/50 transition-colors duration-300"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] self-start border border-[#003f88]/25 dark:border-purple-800/60 shadow-2xs">
                <Scale className="h-3 w-3 text-[#00296b]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              {/* Partner Name (Single Line) */}
              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#00296b] dark:text-white font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors duration-300">
                CS Kavita Parmar
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-semibold text-[#003f88] dark:text-[#4cc9f0] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#003f88] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Interactive Micro-Animations */}
            <div className="space-y-2 pt-0.5">
              {[
                { icon: Building2, text: 'IPO Due Diligence & SEBI DRHP' },
                { icon: ShieldCheck, text: 'M&A SPICe+ Fast-Track Setup' },
                { icon: Users, text: 'Central PSU Secretariat Governance' },
                { icon: Handshake, text: 'M&A, Amalgamations & Board Protocols' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="group/item flex items-center gap-2.5 transition-transform duration-200 hover:translate-x-1"
                >
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#E8EFF7] dark:bg-purple-950/60 border border-[#003f88]/20 dark:border-purple-800/50 text-[#00296b] dark:text-[#4cc9f0] group-hover/item:bg-[#00296b] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#00296b] dark:text-purple-100 text-xs sm:text-[12.5px] font-medium leading-tight group-hover/item:text-[#00296b] dark:group-hover/item:text-[#4cc9f0] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button with Brand Gradient & Arrow Slide Animation */}
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-[0_4px_14px_rgba(58,12,163,0.22)] hover:shadow-[0_6px_20px_rgba(58,12,163,0.35)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
