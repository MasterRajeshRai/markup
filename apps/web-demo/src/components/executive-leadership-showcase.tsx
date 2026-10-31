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
    <div className="relative w-full max-w-7xl mx-auto space-y-9 sm:space-y-11 select-none">
      {/* ── Ambient Background Elements (100% Match to Reference) ── */}
      {/* Floating Soft Violet Orb at Top-Left */}
      <div
        className="absolute -top-5 left-2 sm:left-8 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#BDB4FE]/75 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Right Organic Violet Bloom */}
      <div
        className="absolute -top-28 right-0 w-80 sm:w-96 h-80 sm:h-96 rounded-full bg-gradient-to-br from-[#DDD6FE]/60 via-[#EDE9FE]/40 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* Bottom Left Organic Violet Bloom */}
      <div
        className="absolute -bottom-24 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#DDD6FE]/50 via-[#EDE9FE]/30 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-3 z-10">
        {/* Top Centered Pill with Flanking Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1px] w-16 sm:w-28 bg-gradient-to-r from-transparent via-purple-300 to-purple-400" />
          <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-1.5 rounded-full bg-white/85 backdrop-blur-sm text-[#2e1065] shadow-xs border border-purple-200">
            <Users className="h-3.5 w-3.5 text-[#4338CA]" />
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1px] w-16 sm:w-28 bg-gradient-to-l from-transparent via-purple-300 to-purple-400" />
        </div>

        {/* Two-Line High-Impact Headline */}
        <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.12] font-display pt-1">
          <span className="text-[#160d3d]">Expertise That Inspires</span> <br />
          <span className="bg-gradient-to-r from-[#5B21B6] via-[#6D28D9] to-[#7C3AED] bg-clip-text text-transparent font-extrabold">
            Confidence That Lasts.
          </span>
        </h2>

        {/* Subtitle Text */}
        <p className="text-[#475569] text-xs sm:text-[13.5px] max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>

        {/* Purple Accent Bar under Subtitle */}
        <div className="w-12 h-1 bg-[#4338CA] rounded-full mx-auto mt-3.5" />
      </div>

      {/* ── 2. DUAL EXECUTIVE CARDS ── */}
      <div className="relative grid lg:grid-cols-2 gap-7 xl:gap-8 items-stretch z-10">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative rounded-[2rem] bg-white border border-purple-100 shadow-[0_20px_50px_rgba(79,70,229,0.08)] hover:shadow-[0_24px_55px_rgba(79,70,229,0.12)] transition-all duration-300 p-6 sm:p-7 flex flex-col md:flex-row gap-6 md:gap-7 items-stretch overflow-hidden">
          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[44%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-72 sm:h-80 md:h-[22rem] rounded-[24px] overflow-hidden bg-gradient-to-tr from-[#F3E8FF] via-[#EDE9FE]/70 to-[#DDD6FE]/40 border border-purple-200/50 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-gradient-to-br from-[#DDD6FE]/80 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-10 w-36 h-36 rounded-full bg-gradient-to-bl from-purple-200/60 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  priority
                  sizes="(max-width: 768px) 280px, 320px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-10 text-white fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-10 pointer-events-none"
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
            <div className="pt-3.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-2 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#BDB4FE]/75" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-4 py-1 z-20">
            <div className="space-y-2">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4338CA] self-start border border-[#DDD6FE]/60">
                <Trophy className="h-3.5 w-3.5 text-[#4338CA]" />
                <span className="text-[10.5px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              {/* Partner Name (Two Lines) */}
              <h3 className="text-2xl sm:text-[28px] font-bold text-[#160d3d] font-display tracking-tight leading-[1.15] pt-1">
                CA Deepesh <br />
                Varshney
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[13px] font-medium text-[#475569] flex items-center gap-2 pt-0.5">
                <GraduationCap className="h-4 w-4 text-[#4338CA] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Soft Lavender Icon Boxes */}
            <div className="space-y-2.5 pt-1">
              {[
                { icon: Scale, text: 'Statutory & Tax Audit (Sec 44AB)' },
                { icon: TrendingUp, text: 'Internal Financial Controls (IFC)' },
                { icon: Shield, text: 'Ind AS Transition & GAAP Reporting' },
                { icon: ShieldCheck, text: 'Section 148 Faceless Scrutiny Defense' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE]/70 text-[#4338CA] shrink-0">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e293b] text-xs sm:text-[13px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs sm:text-[13px] font-semibold transition-all shadow-sm hover:shadow-md self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="group relative rounded-[2rem] bg-white border border-purple-100 shadow-[0_20px_50px_rgba(79,70,229,0.08)] hover:shadow-[0_24px_55px_rgba(79,70,229,0.12)] transition-all duration-300 p-6 sm:p-7 flex flex-col md:flex-row gap-6 md:gap-7 items-stretch overflow-hidden">
          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[44%] shrink-0 flex flex-col justify-between">
            {/* The Arch Container with Organic Wave Backdrop */}
            <div className="relative w-full h-72 sm:h-80 md:h-[22rem] rounded-[24px] overflow-hidden bg-gradient-to-tr from-[#F3E8FF] via-[#EDE9FE]/70 to-[#DDD6FE]/40 border border-purple-200/50 flex items-end justify-center">
              {/* Organic Curved Wave Arc in Background */}
              <div
                className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-gradient-to-br from-[#DDD6FE]/80 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-10 w-36 h-36 rounded-full bg-gradient-to-bl from-purple-200/60 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              {/* Portrait Image */}
              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  priority
                  sizes="(max-width: 768px) 280px, 320px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-10 text-white fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-10 pointer-events-none"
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
            <div className="pt-3.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-2 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#BDB4FE]/75" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-4 py-1 z-20">
            <div className="space-y-2">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4338CA] self-start border border-[#DDD6FE]/60">
                <Scale className="h-3.5 w-3.5 text-[#4338CA]" />
                <span className="text-[10.5px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              {/* Partner Name (Two Lines) */}
              <h3 className="text-2xl sm:text-[28px] font-bold text-[#160d3d] font-display tracking-tight leading-[1.15] pt-1">
                CS Kavita <br />
                Parmar
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[13px] font-medium text-[#475569] flex items-center gap-2 pt-0.5">
                <User className="h-4 w-4 text-[#4338CA] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Soft Lavender Icon Boxes */}
            <div className="space-y-2.5 pt-1">
              {[
                { icon: Building2, text: 'IPO Due Diligence & SEBI DRHP' },
                { icon: ShieldCheck, text: 'M&A SPICe+ Fast-Track Setup' },
                { icon: Users, text: 'Central PSU Secretariat Governance' },
                { icon: Handshake, text: 'M&A, Amalgamations & Board Protocols' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-6 w-6 sm:h-7 sm:w-7 rounded-lg bg-[#F5F3FF] border border-[#DDD6FE]/70 text-[#4338CA] shrink-0">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e293b] text-xs sm:text-[13px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4338CA] hover:bg-[#3730A3] text-white text-xs sm:text-[13px] font-semibold transition-all shadow-sm hover:shadow-md self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. BOTTOM INSTITUTIONAL TRUST STRIP ── */}
      <div className="pt-3 sm:pt-5">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-12 text-xs sm:text-sm font-semibold text-[#160d3d]">
          {/* Pillar 1 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <ShieldCheck className="h-5 w-5 text-[#4338CA]" />
            <span>Independent Thinking</span>
          </div>

          <span className="hidden sm:inline h-5 w-[1px] bg-purple-200" aria-hidden="true" />

          {/* Pillar 2 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <Landmark className="h-5 w-5 text-[#4338CA]" />
            <span>Institutional Experience</span>
          </div>

          <span className="hidden sm:inline h-5 w-[1px] bg-purple-200" aria-hidden="true" />

          {/* Pillar 3 */}
          <div className="flex items-center gap-2 text-[#160d3d]">
            <Handshake className="h-5 w-5 text-[#4338CA]" />
            <span>Partner-Led Execution</span>
          </div>
        </div>
      </div>

      {/* ── 4. BOTTOM FLOWING SOFT PURPLE WAVE RIBBON ── */}
      <div className="relative w-full pt-2 pointer-events-none" aria-hidden="true">
        <svg
          viewBox="0 0 1200 60"
          className="w-full h-8 sm:h-10 text-purple-100/80 fill-current"
          preserveAspectRatio="none"
        >
          <path d="M0,30 C300,55 600,5 900,40 C1050,55 1150,20 1200,30 L1200,60 L0,60 Z" />
        </svg>
      </div>
    </div>
  );
}
