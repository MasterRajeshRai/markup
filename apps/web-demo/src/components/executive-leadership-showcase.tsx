'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Trophy, Scale, GraduationCap, User,
  TrendingUp, Shield, ShieldCheck, Building2, Handshake,
  Landmark, ArrowRight
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-6 sm:space-y-7 select-none">
      {/* ── Ambient Background Elements ── */}
      {/* Floating Soft Violet Orb at Top-Left */}
      <div
        className="absolute -top-3 left-2 sm:left-8 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#BDB4FE]/75 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Right Organic Violet Bloom */}
      <div
        className="absolute -top-20 right-0 w-72 sm:w-80 h-72 sm:h-80 rounded-full bg-gradient-to-br from-[#DDD6FE]/60 via-[#EDE9FE]/40 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Bottom Left Organic Violet Bloom */}
      <div
        className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-gradient-to-tr from-[#DDD6FE]/50 via-[#EDE9FE]/30 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER (COMPACT & BALANCED) ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2 z-10">
        {/* Top Centered Pill with Flanking Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-r from-transparent via-purple-300 to-purple-400" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[#2e1065] shadow-xs border border-purple-200">
            <Users className="h-3.5 w-3.5 text-[#4338CA]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1px] w-12 sm:w-24 bg-gradient-to-l from-transparent via-purple-300 to-purple-400" />
        </div>

        {/* Two-Line High-Impact Headline */}
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.15] font-display">
          <span className="text-[#160d3d]">Expertise That Inspires</span> <br />
          <span className="bg-gradient-to-r from-[#5B21B6] via-[#6D28D9] to-[#7C3AED] bg-clip-text text-transparent font-extrabold">
            Confidence That Lasts.
          </span>
        </h2>

        {/* Subtitle Text */}
        <p className="text-[#475569] text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>

        {/* Purple Accent Bar under Subtitle */}
        <div className="w-10 h-0.5 sm:h-1 bg-[#4338CA] rounded-full mx-auto mt-2" />
      </div>

      {/* ── 2. DUAL EXECUTIVE CARDS (REDUCED HEIGHT & 1-LINE NAMES) ── */}
      <div className="relative grid lg:grid-cols-2 gap-5 xl:gap-6 items-stretch z-10">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative rounded-[1.75rem] bg-white border border-purple-100/90 shadow-[0_14px_38px_rgba(79,70,229,0.07)] hover:shadow-[0_20px_45px_rgba(79,70,229,0.11)] transition-all duration-300 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#F3E8FF] via-[#EDE9FE]/70 to-[#DDD6FE]/40 border border-purple-200/50 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#DDD6FE]/80 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-purple-200/60 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  priority
                  sizes="(max-width: 768px) 240px, 280px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-8 text-white fill-current"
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
                    stroke="#7C3AED"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern at Bottom Left */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#BDB4FE]/75" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#4338CA] self-start border border-[#DDD6FE]/60">
                <Trophy className="h-3 w-3 text-[#4338CA]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              {/* Partner Name (Single Line) */}
              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#160d3d] font-display tracking-tight leading-snug whitespace-nowrap">
                CA Deepesh Varshney
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-medium text-[#475569] flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#4338CA] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Soft Lavender Icon Boxes */}
            <div className="space-y-2 pt-0.5">
              {[
                { icon: Scale, text: 'Statutory & Tax Audit (Sec 44AB)' },
                { icon: TrendingUp, text: 'Internal Financial Controls (IFC)' },
                { icon: Shield, text: 'Ind AS Transition & GAAP Reporting' },
                { icon: ShieldCheck, text: 'Section 148 Faceless Scrutiny Defense' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#F5F3FF] border border-[#DDD6FE]/70 text-[#4338CA] shrink-0">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e293b] text-xs sm:text-[12.5px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs sm:text-[12.5px] font-semibold transition-all shadow-xs hover:shadow-md self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="group relative rounded-[1.75rem] bg-white border border-purple-100/90 shadow-[0_14px_38px_rgba(79,70,229,0.07)] hover:shadow-[0_20px_45px_rgba(79,70,229,0.11)] transition-all duration-300 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#F3E8FF] via-[#EDE9FE]/70 to-[#DDD6FE]/40 border border-purple-200/50 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#DDD6FE]/80 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-purple-200/60 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  priority
                  sizes="(max-width: 768px) 240px, 280px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-8 text-white fill-current"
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
                    stroke="#7C3AED"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern at Bottom Left */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#BDB4FE]/75" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#4338CA] self-start border border-[#DDD6FE]/60">
                <Scale className="h-3 w-3 text-[#4338CA]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              {/* Partner Name (Single Line) */}
              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#160d3d] font-display tracking-tight leading-snug whitespace-nowrap">
                CS Kavita Parmar
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-medium text-[#475569] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#4338CA] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Soft Lavender Icon Boxes */}
            <div className="space-y-2 pt-0.5">
              {[
                { icon: Building2, text: 'IPO Due Diligence & SEBI DRHP' },
                { icon: ShieldCheck, text: 'M&A SPICe+ Fast-Track Setup' },
                { icon: Users, text: 'Central PSU Secretariat Governance' },
                { icon: Handshake, text: 'M&A, Amalgamations & Board Protocols' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#F5F3FF] border border-[#DDD6FE]/70 text-[#4338CA] shrink-0">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e293b] text-xs sm:text-[12.5px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs sm:text-[12.5px] font-semibold transition-all shadow-xs hover:shadow-md self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. BOTTOM INSTITUTIONAL TRUST STRIP (COMPACT) ── */}
      <div className="pt-2 sm:pt-3">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-9 md:gap-11 text-xs sm:text-[13px] font-semibold text-[#160d3d]">
          {/* Pillar 1 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <ShieldCheck className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#4338CA]" />
            <span>Independent Thinking</span>
          </div>

          <span className="hidden sm:inline h-4 w-[1px] bg-purple-200" aria-hidden="true" />

          {/* Pillar 2 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <Landmark className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#4338CA]" />
            <span>Institutional Experience</span>
          </div>

          <span className="hidden sm:inline h-4 w-[1px] bg-purple-200" aria-hidden="true" />

          {/* Pillar 3 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <Handshake className="h-4 w-4 sm:h-4.5 sm:w-4.5 text-[#4338CA]" />
            <span>Partner-Led Execution</span>
          </div>
        </div>
      </div>

      {/* ── 4. BOTTOM FLOWING SOFT PURPLE WAVE RIBBON ── */}
      <div className="relative w-full pt-1 pointer-events-none" aria-hidden="true">
        <svg
          viewBox="0 0 1200 50"
          className="w-full h-6 sm:h-7 text-purple-100/80 fill-current"
          preserveAspectRatio="none"
        >
          <path d="M0,25 C300,45 600,5 900,32 C1050,45 1150,18 1200,25 L1200,50 L0,50 Z" />
        </svg>
      </div>
    </div>
  );
}
