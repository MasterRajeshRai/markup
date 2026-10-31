'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Trophy, Scale, GraduationCap, User,
  TrendingUp, Shield, ShieldCheck, Building2, Handshake,
  ArrowRight, CheckCircle2, Award
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-6 sm:space-y-7 select-none">
      {/* ── Ambient Background Glows ── */}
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

      {/* ── 1. UNIFIED SECTION HEADER ── */}
      <div className="relative text-center max-w-3xl mx-auto space-y-2 z-10">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-r from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
          <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] shadow-xs border border-[#3f37c9]/20 transition-all duration-300 hover:border-[#3f37c9]/40">
            <Users className="h-3.5 w-3.5 text-[#3a0ca3]" />
            <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP &amp; PRACTICE PHILOSOPHY
            </span>
          </div>
          <span className="h-[1.5px] w-12 sm:w-24 bg-gradient-to-l from-transparent via-[#3f37c9]/30 to-[#3f37c9]/50" />
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-bold tracking-tight leading-[1.15] font-display">
          <span className="text-[#1e1045]">Compliance &amp; Strategic Insight</span>{' '}
          <span className="bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] bg-clip-text text-transparent font-extrabold">
            in Perfect Balance.
          </span>
        </h2>

        <p className="text-gray-600 text-xs sm:text-[13px] max-w-2xl mx-auto leading-relaxed font-normal">
          At Deepesh Varshney &amp; Co., compliance and forward-looking financial advisory are never decoupled.
          We combine Big-Four statutory audit precision with Central PSU secretarial governance under direct partner stewardship.
        </p>

        <div className="w-12 h-1 bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] rounded-full mx-auto mt-2 shadow-xs" />
      </div>

      {/* ── 2. DUAL EXECUTIVE PARTNER CARDS (CONCISE & BALANCED) ── */}
      <div className="relative grid lg:grid-cols-2 gap-5 xl:gap-6 items-stretch z-10">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative rounded-[1.5rem] bg-white border border-[#3a0ca3]/10 hover:border-[#3f37c9]/40 shadow-[0_10px_30px_rgba(58,12,163,0.05)] hover:shadow-[0_18px_42px_rgba(58,12,163,0.11)] hover:-translate-y-1 transition-all duration-400 p-5 sm:p-5.5 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-400" />

          {/* Left: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[40%] shrink-0 flex flex-col justify-between">
            <div className="relative w-full h-52 sm:h-56 md:h-[16.5rem] rounded-[18px] overflow-hidden bg-gradient-to-tr from-[#EDE9FE] via-purple-50/70 to-white border border-[#3f37c9]/15 flex items-end justify-center">
              <div
                className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-gradient-to-br from-[#3f37c9]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-24 h-24 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  priority
                  sizes="(max-width: 768px) 220px, 260px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-7 text-white fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-7 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,28 C50,42 140,5 200,22"
                    fill="none"
                    stroke="#3f37c9"
                    strokeWidth="1.5"
                    strokeOpacity="0.3"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix */}
            <div className="pt-2 pl-1 hidden md:block">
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

          {/* Right: Info, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-2.5 py-0.5 z-20">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] self-start border border-[#3f37c9]/25 shadow-2xs">
                <Trophy className="h-3 w-3 text-[#3a0ca3]" />
                <span className="text-[9.5px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              <h3 className="text-xl sm:text-[22px] font-bold text-[#1e1045] font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#3a0ca3] transition-colors duration-300">
                CA Deepesh Varshney
              </h3>

              <p className="text-xs font-semibold text-[#3f37c9] flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                <span>FCA • B.Com (Hons) • MFC (AMU)</span>
              </p>
            </div>

            <div className="space-y-1.5 pt-0.5">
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
                  <span className="flex items-center justify-center h-5.5 w-5.5 rounded-md bg-[#EDE9FE] border border-[#3f37c9]/20 text-[#3a0ca3] group-hover/item:bg-[#3a0ca3] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3 w-3" />
                  </span>
                  <span className="text-[#1e1045] text-xs font-medium leading-tight group-hover/item:text-[#3a0ca3] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-4.5 py-1.5 rounded-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs font-bold transition-all shadow-[0_3px_10px_rgba(58,12,163,0.2)] hover:shadow-[0_5px_15px_rgba(58,12,163,0.3)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="group relative rounded-[1.5rem] bg-white border border-[#3a0ca3]/10 hover:border-[#3f37c9]/40 shadow-[0_10px_30px_rgba(58,12,163,0.05)] hover:shadow-[0_18px_42px_rgba(58,12,163,0.11)] hover:-translate-y-1 transition-all duration-400 p-5 sm:p-5.5 flex flex-col md:flex-row gap-5 items-stretch overflow-hidden">
          <div className="absolute top-0 inset-x-8 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/25 to-transparent group-hover:via-[#4cc9f0] transition-all duration-400" />

          {/* Left: Portrait Arch Container + Dot Matrix */}
          <div className="md:w-[40%] shrink-0 flex flex-col justify-between">
            <div className="relative w-full h-52 sm:h-56 md:h-[16.5rem] rounded-[18px] overflow-hidden bg-gradient-to-tr from-[#EDE9FE] via-purple-50/70 to-white border border-[#3f37c9]/15 flex items-end justify-center">
              <div
                className="absolute -top-10 -left-10 w-36 h-36 rounded-full bg-gradient-to-br from-[#3f37c9]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-1/4 -right-8 w-24 h-24 rounded-full bg-gradient-to-bl from-[#4cc9f0]/15 to-transparent pointer-events-none"
                aria-hidden="true"
              />

              <div className="relative w-full h-full z-10">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  priority
                  sizes="(max-width: 768px) 220px, 260px"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Bottom Graceful Wave Scoop */}
              <div className="absolute inset-x-0 bottom-0 z-15 pointer-events-none">
                <svg
                  viewBox="0 0 200 40"
                  className="w-full h-7 text-white fill-current"
                  preserveAspectRatio="none"
                >
                  <path d="M0,28 C50,42 140,5 200,22 L200,40 L0,40 Z" />
                </svg>
                <svg
                  viewBox="0 0 200 40"
                  className="absolute inset-x-0 bottom-0 w-full h-7 pointer-events-none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0,28 C50,42 140,5 200,22"
                    fill="none"
                    stroke="#3f37c9"
                    strokeWidth="1.5"
                    strokeOpacity="0.3"
                  />
                </svg>
              </div>
            </div>

            {/* 6x3 Dot Matrix */}
            <div className="pt-2 pl-1 hidden md:block">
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

          {/* Right: Info, Credentials, Competencies & Button */}
          <div className="flex-1 flex flex-col justify-between space-y-2.5 py-0.5 z-20">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] self-start border border-[#3f37c9]/25 shadow-2xs">
                <Scale className="h-3 w-3 text-[#3a0ca3]" />
                <span className="text-[9.5px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              <h3 className="text-xl sm:text-[22px] font-bold text-[#1e1045] font-display tracking-tight leading-snug whitespace-nowrap group-hover:text-[#3a0ca3] transition-colors duration-300">
                CS Kavita Parmar
              </h3>

              <p className="text-xs font-semibold text-[#3f37c9] flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

            <div className="space-y-1.5 pt-0.5">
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
                  <span className="flex items-center justify-center h-5.5 w-5.5 rounded-md bg-[#EDE9FE] border border-[#3f37c9]/20 text-[#3a0ca3] group-hover/item:bg-[#3a0ca3] group-hover/item:text-white transition-all duration-300 shrink-0 shadow-2xs">
                    <item.icon className="h-3 w-3" />
                  </span>
                  <span className="text-[#1e1045] text-xs font-medium leading-tight group-hover/item:text-[#3a0ca3] transition-colors">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 px-4.5 py-1.5 rounded-full bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] hover:from-[#31098e] hover:to-[#352ea8] text-white text-xs font-bold transition-all shadow-[0_3px_10px_rgba(58,12,163,0.2)] hover:shadow-[0_5px_15px_rgba(58,12,163,0.3)] hover:-translate-y-0.5 self-start group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-1 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. CONCISE INSTITUTIONAL RIGOR & PRACTICE GOVERNANCE BAR ── */}
      <div className="relative rounded-[1.5rem] bg-white border border-[#3a0ca3]/10 shadow-[0_10px_32px_rgba(58,12,163,0.05)] p-5 sm:p-6 z-10 overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-center">
          {/* Left Block: Institutional Rigor Trust Badge & Actions */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-purple-100/80 pb-4 lg:pb-0 lg:pr-5">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-[#3a0ca3] to-[#3f37c9] flex items-center justify-center text-white shrink-0 shadow-md">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#1e1045]">Institutional Rigor</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full bg-[#EDE9FE] text-[#3a0ca3] text-[9px] font-bold">
                    <Award className="h-2.5 w-2.5" /> ICAI &amp; ICSI
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                  Strict adherence to statutory standards &amp; client confidentiality.
                </p>
              </div>
            </div>

            {/* Direct Action Links */}
            <div className="flex items-center gap-2.5 pt-1">
              <Link
                href="/about"
                className="btn-primary rounded-full !px-4 !py-1.5 !text-xs !font-bold flex items-center gap-1 shadow-xs hover:shadow-md"
              >
                <span>About Firm</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
              <Link
                href="/services"
                className="btn-outline rounded-full !px-4 !py-1.5 !text-xs !font-bold text-[#3a0ca3] hover:text-white"
              >
                <span>All Services</span>
              </Link>
            </div>
          </div>

          {/* Right Block: 4 Core Practice Tenets in a 2x2 Clean Grid */}
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-2.5">
            {[
              'Historical reconciliation before filing statutory returns',
              'Advance compliance calendars across GST, TDS & ROC',
              'Clear, jargon-free explanations of departmental notices',
              'Firm values rooted in ethics, integrity and client stewardship',
            ].map((tenet, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 p-2 rounded-lg bg-[#F8F9FE] hover:bg-[#EDE9FE]/50 border border-[#3a0ca3]/5 transition-colors group/tenet"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0 mt-0.5 group-hover/tenet:text-[#3a0ca3] transition-colors" />
                <span className="text-[11.5px] text-[#1e1045] font-medium leading-snug">
                  {tenet}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
