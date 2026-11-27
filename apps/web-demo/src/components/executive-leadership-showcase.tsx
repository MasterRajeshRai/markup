'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Trophy, Scale, GraduationCap, User,
  TrendingUp, Shield, ShieldCheck, Building2, Handshake,
  ArrowRight, Landmark, CheckCircle2
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-8 sm:space-y-10 select-none">
      {/* ── Ambient Background Elements (Website Brand Colors: #00296b, #003f88, #4cc9f0) ── */}
      <div
        className="absolute -top-6 left-2 sm:left-8 w-6 h-6 rounded-full bg-[#003f88]/20 animate-pulse pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-24 right-0 w-80 h-80 rounded-full bg-gradient-to-br from-[#003f88]/10 via-[#4cc9f0]/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-20 -left-16 w-80 h-80 rounded-full bg-gradient-to-tr from-[#00296b]/10 via-[#E8EFF7]/50 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2.5 z-10">
        {/* Top Centered Pill with Flanking Lines */}
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-r from-transparent via-[#003f88]/30 to-[#003f88]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-white/10 transition-all duration-300 hover:border-[#003f88]/40">
            <Users className="h-3.5 w-3.5 text-[#00296b] dark:text-[#4cc9f0]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-l from-transparent via-[#003f88]/30 to-[#003f88]/50" />
        </div>

        {/* Two-Line High-Impact Headline in Theme Colors */}
        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.18] font-display">
          <span className="text-[#00296b] dark:text-white">Expertise That Inspires</span> <br />
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold">
            Confidence That Lasts.
          </span>
        </h2>

        {/* Subtitle Text */}
        <p className="text-gray-600 dark:text-slate-300 text-xs sm:text-[13.5px] max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>

        {/* Brand Accent Bar */}
        <div className="w-12 h-1 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. DUAL EXECUTIVE CARDS ── */}
      <div className="relative grid lg:grid-cols-2 gap-6 xl:gap-8 items-stretch z-10">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative rounded-3xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 p-5 sm:p-7 flex flex-col md:flex-row gap-6 items-stretch overflow-hidden">
          {/* Top subtle highlight line with cyan shimmer on hover */}
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500 z-20" />

          {/* Left Column: Portrait Container */}
          <div className="md:w-[44%] shrink-0 flex flex-col">
            <div className="relative w-full h-64 sm:h-72 md:h-full min-h-[17.5rem] rounded-2xl overflow-hidden bg-gradient-to-tr from-[#E8EFF7] via-blue-50/60 to-white dark:from-[#1a1d24] dark:via-[#1a1d24] dark:to-[#15171c] border border-blue-100/80 dark:border-white/10">
              <Image
                src="/team/ca-deepesh-varshney.jpg"
                alt="CA Deepesh Varshney, Founder & Principal Partner"
                fill
                priority
                sizes="(max-width: 768px) 300px, 320px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Subtle bottom vignette gradient */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00296b]/60 via-transparent to-transparent pointer-events-none" />

              {/* Floating Experience Pill on Photo */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-md border border-white/60 dark:border-white/10 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0]" />
                  <span className="text-[11px] font-bold text-[#00296b] dark:text-white">15+ Yrs Big-4 Rigor</span>
                </div>
                <span className="text-[10px] font-semibold text-[#003f88] dark:text-[#4cc9f0] bg-[#E8EFF7] dark:bg-[#1a1d24] px-1.5 py-0.5 rounded">Ex-PwC</span>
              </div>
            </div>
          </div>

          {/* Right Column: Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-4 py-0.5 z-20">
            <div className="space-y-2">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] self-start border border-[#003f88]/20 dark:border-white/10 shadow-2xs">
                <Trophy className="h-3 w-3 text-[#00296b] dark:text-[#4cc9f0]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              {/* Partner Name */}
              <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white font-display tracking-tight leading-snug group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors duration-300">
                CA Deepesh Varshney
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-semibold text-[#003f88] dark:text-[#4cc9f0] flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>

              {/* Bio summary */}
              <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed font-normal pt-1">
                Direct partner stewardship across statutory audits, Ind AS financial reporting, and complex Section 148 faceless tax defenses.
              </p>
            </div>

            {/* 4 Checklist Competencies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {[
                { icon: Scale, text: 'Statutory & Tax Audit (44AB)' },
                { icon: TrendingUp, text: 'Internal Financial Controls (IFC)' },
                { icon: Shield, text: 'Ind AS Transition & Reporting' },
                { icon: ShieldCheck, text: 'Sec 148 Scrutiny Defense' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded-xl bg-[#F0F5FA] dark:bg-[#1a1d24] border border-blue-100/60 dark:border-white/10 transition-colors"
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-md bg-[#00296b] text-white shrink-0">
                    <CheckCircle2 className="h-3 w-3" />
                  </span>
                  <span className="text-[#00296b] dark:text-slate-200 text-[11px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] hover:brightness-105 text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-md shadow-[#00296b]/20 hover:-translate-y-0.5 group/btn"
              >
                <span>View Full Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
              <Link
                href="/contact"
                className="text-xs font-semibold text-[#003f88] dark:text-[#4cc9f0] hover:underline"
              >
                Direct Consultation →
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="group relative rounded-3xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 p-5 sm:p-7 flex flex-col md:flex-row gap-6 items-stretch overflow-hidden">
          {/* Top subtle highlight line with cyan shimmer on hover */}
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#003f88]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500 z-20" />

          {/* Left Column: Portrait Container */}
          <div className="md:w-[44%] shrink-0 flex flex-col">
            <div className="relative w-full h-64 sm:h-72 md:h-full min-h-[17.5rem] rounded-2xl overflow-hidden bg-gradient-to-tr from-[#E8EFF7] via-blue-50/60 to-white dark:from-[#1a1d24] dark:via-[#1a1d24] dark:to-[#15171c] border border-blue-100/80 dark:border-white/10">
              <Image
                src="/team/cs-kavita-parmar.jpg"
                alt="CS Kavita Parmar, Partner – Corporate Laws"
                fill
                priority
                sizes="(max-width: 768px) 300px, 320px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              {/* Subtle bottom vignette gradient */}
              <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#00296b]/60 via-transparent to-transparent pointer-events-none" />

              {/* Floating Experience Pill on Photo */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-md border border-white/60 dark:border-white/10 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0]" />
                  <span className="text-[11px] font-bold text-[#00296b] dark:text-white">15+ Yrs Corporate Law</span>
                </div>
                <span className="text-[10px] font-semibold text-[#003f88] dark:text-[#4cc9f0] bg-[#E8EFF7] dark:bg-[#1a1d24] px-1.5 py-0.5 rounded">Ex-PSU Head</span>
              </div>
            </div>
          </div>

          {/* Right Column: Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-4 py-0.5 z-20">
            <div className="space-y-2">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] self-start border border-[#003f88]/20 dark:border-white/10 shadow-2xs">
                <Scale className="h-3 w-3 text-[#00296b] dark:text-[#4cc9f0]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              {/* Partner Name */}
              <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white font-display tracking-tight leading-snug group-hover:text-[#00296b] dark:group-hover:text-[#4cc9f0] transition-colors duration-300">
                CS Kavita Parmar
              </h3>

              {/* Qualification Line with Icon */}
              <p className="text-xs sm:text-[12.5px] font-semibold text-[#003f88] dark:text-[#4cc9f0] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#003f88] dark:text-[#4cc9f0] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>

              {/* Bio summary */}
              <p className="text-xs text-gray-600 dark:text-slate-300 leading-relaxed font-normal pt-1">
                Specialized in MCA SPICe+ structures, SEBI regulatory compliance, Central PSU secretarial governance, and corporate restructurings.
              </p>
            </div>

            {/* 4 Checklist Competencies */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {[
                { icon: Building2, text: 'IPO Due Diligence & SEBI DRHP' },
                { icon: ShieldCheck, text: 'Fast-Track SPICe+ MCA Setup' },
                { icon: Users, text: 'Central PSU Governance' },
                { icon: Handshake, text: 'M&A & Board Secretarial' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded-xl bg-[#F0F5FA] dark:bg-[#1a1d24] border border-blue-100/60 dark:border-white/10 transition-colors"
                >
                  <span className="flex items-center justify-center h-5 w-5 rounded-md bg-[#00296b] text-white shrink-0">
                    <CheckCircle2 className="h-3 w-3" />
                  </span>
                  <span className="text-[#00296b] dark:text-slate-200 text-[11px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] hover:brightness-105 text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-md shadow-[#00296b]/20 hover:-translate-y-0.5 group/btn"
              >
                <span>View Full Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
              <Link
                href="/contact"
                className="text-xs font-semibold text-[#003f88] dark:text-[#4cc9f0] hover:underline"
              >
                Direct Consultation →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
