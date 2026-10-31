'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Trophy, Scale, GraduationCap, User,
  TrendingUp, Shield, ShieldCheck, Building2, Handshake,
  ArrowRight, CheckCircle2, Sparkles
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-8 sm:space-y-10 select-none">
      {/* ── Ambient Background Elements (Theme Palette) ── */}
      <div
        className="absolute -top-3 left-2 sm:left-8 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#3f37c9]/25 animate-pulse pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-20 right-0 w-72 sm:w-80 h-72 sm:h-80 rounded-full bg-gradient-to-br from-[#3f37c9]/10 via-[#4cc9f0]/10 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-16 -left-16 w-72 h-72 rounded-full bg-gradient-to-tr from-[#3a0ca3]/10 via-[#EDE9FE]/50 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ── 1. SECTION HEADER ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2 z-10">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-r from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] shadow-xs border border-[#3f37c9]/20 transition-all duration-300 hover:border-[#3f37c9]/40">
            <Users className="h-3.5 w-3.5 text-[#3a0ca3]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-l from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.15] font-display">
          <span className="text-[#1e1045]">Expertise That Inspires</span> <br />
          <span className="bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] bg-clip-text text-transparent font-extrabold">
            Confidence That Lasts.
          </span>
        </h2>

        <p className="text-gray-600 text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>

        <div className="w-12 h-1 bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. DUAL EXECUTIVE CARDS (ANIMATED & COMPACT) ── */}
      <div className="relative grid lg:grid-cols-2 gap-5 xl:gap-6 items-stretch z-10">
        {/* CARD 1: CA DEEPESH VARSHNEY */}
        <div className="group relative rounded-[1.75rem] bg-white border border-[#3a0ca3]/10 hover:border-[#3f37c9]/40 shadow-[0_12px_36px_rgba(58,12,163,0.06)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] hover:-translate-y-1.5 transition-all duration-500 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#EDE9FE] via-purple-50/70 to-white border border-[#3f37c9]/15 flex items-end justify-center">
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#3f37c9]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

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
                    stroke="#3f37c9"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#3f37c9]/25 group-hover:bg-[#3f37c9]/50 transition-colors duration-300"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] self-start border border-[#3f37c9]/25 shadow-2xs">
                <Trophy className="h-3 w-3 text-[#3a0ca3]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#1e1045] font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#3a0ca3] transition-colors duration-300">
                CA Deepesh Varshney
              </h3>

              <p className="text-xs sm:text-[12.5px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>
            </div>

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
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#EDE9FE] border border-[#3f37c9]/20 text-[#3a0ca3] group-hover/item:bg-[#3a0ca3] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e1045] text-xs sm:text-[12.5px] font-medium leading-tight group-hover/item:text-[#3a0ca3] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-[0_4px_14px_rgba(58,12,163,0.22)] hover:shadow-[0_6px_20px_rgba(58,12,163,0.35)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>

        {/* CARD 2: CS KAVITA PARMAR */}
        <div className="group relative rounded-[1.75rem] bg-white border border-[#3a0ca3]/10 hover:border-[#3f37c9]/40 shadow-[0_12px_36px_rgba(58,12,163,0.06)] hover:shadow-[0_20px_48px_rgba(58,12,163,0.12)] hover:-translate-y-1.5 transition-all duration-500 p-5 sm:p-6 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-500" />

          {/* Left Column: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[42%] shrink-0 flex flex-col justify-between">
            <div className="relative w-full h-56 sm:h-64 md:h-[17.5rem] rounded-[20px] overflow-hidden bg-gradient-to-tr from-[#EDE9FE] via-purple-50/70 to-white border border-[#3f37c9]/15 flex items-end justify-center">
              <div
                className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-gradient-to-br from-[#3f37c9]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-28 h-28 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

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
                    stroke="#3f37c9"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix Pattern */}
            <div className="pt-2.5 pl-1 hidden md:block">
              <div className="grid grid-cols-6 gap-1.5 w-max">
                {Array.from({ length: 18 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-[#3f37c9]/25 group-hover:bg-[#3f37c9]/50 transition-colors duration-300"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-3 py-0.5 z-20">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] self-start border border-[#3f37c9]/25 shadow-2xs">
                <Scale className="h-3 w-3 text-[#3a0ca3]" />
                <span className="text-[10px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              <h3 className="text-xl sm:text-[22px] lg:text-[23px] font-bold text-[#1e1045] font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#3a0ca3] transition-colors duration-300">
                CS Kavita Parmar
              </h3>

              <p className="text-xs sm:text-[12.5px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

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
                  <span className="flex items-center justify-center h-6 w-6 rounded-md bg-[#EDE9FE] border border-[#3f37c9]/20 text-[#3a0ca3] group-hover/item:bg-[#3a0ca3] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#1e1045] text-xs sm:text-[12.5px] font-medium leading-tight group-hover/item:text-[#3a0ca3] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs sm:text-[12.5px] font-bold transition-all shadow-[0_4px_14px_rgba(58,12,163,0.22)] hover:shadow-[0_6px_20px_rgba(58,12,163,0.35)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1.5 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. COMBINED PHILOSOPHY & INSTITUTIONAL RIGOR PANEL ── */}
      <div className="relative rounded-[2rem] bg-white border border-[#3a0ca3]/10 shadow-[0_16px_45px_rgba(58,12,163,0.06)] hover:shadow-[0_24px_55px_rgba(58,12,163,0.1)] transition-all duration-500 p-6 sm:p-8 lg:p-9 overflow-hidden z-10">
        {/* Subtle ambient corner gradient highlight */}
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-gradient-to-bl from-[#3f37c9]/6 via-[#4cc9f0]/4 to-transparent blur-2xl pointer-events-none" />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Team Group Photo + Floating Institutional Rigor Badge */}
          <div className="lg:col-span-5 relative">
            <div className="relative aspect-[16/10] sm:aspect-[4/3] rounded-2xl overflow-hidden shadow-md border-2 border-white bg-purple-50 group">
              <Image
                src="/team/team-group.jpg"
                alt="Deepesh Varshney & Co. Partners and Professionals"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045]/60 via-transparent to-transparent opacity-60" />
            </div>

            {/* Institutional Rigor Floating Badge */}
            <div className="absolute -bottom-3 sm:-bottom-4 -right-2 sm:-right-3 bg-white/95 backdrop-blur-md px-4 py-3 rounded-xl shadow-lg border border-purple-100/90 max-w-[270px] flex items-center gap-3 transition-transform duration-300 hover:scale-[1.02]">
              <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] flex items-center justify-center text-white shrink-0 shadow-md">
                <Shield className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1e1045] leading-snug">Institutional Rigor</p>
                <p className="text-[10px] text-gray-500 leading-tight mt-0.5">
                  Strict adherence to ICAI standards &amp; client privacy
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Our Philosophy Content, 4 Tenets, and Action Buttons */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-4.5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] font-bold text-[10px] tracking-wider uppercase border border-[#3f37c9]/20 shadow-2xs mb-2">
                <Sparkles className="h-3 w-3 text-[#3a0ca3]" />
                <span>OUR PHILOSOPHY</span>
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-[26px] font-bold text-[#1e1045] font-display tracking-tight leading-snug">
                Compliance &amp; Strategic Insight in Perfect Balance
              </h3>
            </div>

            <p className="text-gray-600 text-xs sm:text-[13px] leading-relaxed">
              At Deepesh Varshney &amp; Co., we believe compliance and forward-looking financial
              advisory should never be decoupled. We combine statutory precision with business
              acumen so you remain completely audit-ready while keeping taxes optimal.
            </p>

            {/* 4 Tenets with Icons in 2-Column Grid */}
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              {[
                'Historical reconciliation before filing any statutory return',
                'Advance compliance calendars across GST, TDS, advance tax & ROC',
                'Clear, jargon-free explanations of departmental notices',
                'Firm values rooted in ethics, integrity and service to the nation',
              ].map((tenet, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 p-2 rounded-lg bg-[#F8F9FE] hover:bg-[#EDE9FE]/50 border border-[#3a0ca3]/5 transition-colors group/tenet"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#3f37c9] shrink-0 mt-0.5 group-hover/tenet:text-[#3a0ca3] transition-colors" />
                  <span className="text-[11.5px] sm:text-xs text-[#1e1045] font-medium leading-tight">
                    {tenet}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/about"
                className="btn-primary rounded-full !px-5 !py-2 !text-xs !font-bold flex items-center gap-1.5 shadow-[0_4px_14px_rgba(58,12,163,0.22)] hover:shadow-[0_6px_20px_rgba(58,12,163,0.35)]"
              >
                <span>About Our Firm</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/services"
                className="btn-outline rounded-full !px-5 !py-2 !text-xs !font-bold text-[#3a0ca3] hover:text-white"
              >
                <span>Explore All Services</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
