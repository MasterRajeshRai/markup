'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Users, Award, Scale, GraduationCap, User,
  TrendingUp, ShieldCheck, Building2, Handshake,
  Landmark, ArrowRight, Shield
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-10 sm:space-y-12 select-none">
      {/* ── Background Subtle Cityscape & Dot Elements ── */}
      <div className="absolute top-0 left-0 w-32 h-32 dot-grid opacity-30 pointer-events-none" aria-hidden="true" />

      {/* ── 1. SECTION HEADER (100% IDENTICAL TO REFERENCE) ── */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        {/* Top Centered Pill with Flanking Lines */}
        <div className="flex items-center justify-center gap-3">
          <span className="h-[1px] w-12 sm:w-16 bg-gradient-to-r from-transparent to-purple-300" />
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#270e6a] text-white shadow-sm border border-purple-400/20">
            <Users className="h-3.5 w-3.5 text-purple-200" />
            <span className="text-[11px] font-bold tracking-wider uppercase">
              OUR LEADERSHIP • PARTNER STEWARDSHIP
            </span>
          </div>
          <span className="h-[1px] w-12 sm:w-16 bg-gradient-to-l from-transparent to-purple-300" />
        </div>

        {/* Two-Line High-Impact Headline */}
        <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-[#100b38] font-display tracking-tight leading-[1.15]">
          Expertise That Inspires <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-[#3a0ca3] via-[#4361ee] to-[#3a0ca3] bg-clip-text text-transparent">
            Confidence That Lasts.
          </span>
        </h2>

        {/* Exact Subtitle Text */}
        <p className="text-gray-600 text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate
          secretarial governance under direct partner involvement on every file.
        </p>
      </div>

      {/* ── 2. DUAL LUXURY DARK EXECUTIVE CARDS (SIDE-BY-SIDE) ── */}
      <div className="grid lg:grid-cols-2 gap-6 xl:gap-8 items-stretch">
        {/* ── CARD 1: CA DEEPESH VARSHNEY ── */}
        <div className="relative rounded-[2rem] bg-gradient-to-br from-[#120836] via-[#1a0b4d] to-[#0d0426] border border-purple-500/30 shadow-[0_20px_50px_rgba(20,8,60,0.35)] overflow-hidden flex flex-col sm:flex-row">
          {/* Subtle Ambient Curved Glow Wave in Lower Left */}
          <div
            className="absolute bottom-0 left-0 w-64 h-32 bg-gradient-to-tr from-purple-600/20 to-transparent blur-2xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Left Column: Portrait Inside Translucent Curved Glass Arch */}
          <div className="relative sm:w-[44%] min-h-[19rem] sm:min-h-[22rem] flex items-end justify-center pt-6 px-4 shrink-0 overflow-hidden">
            {/* Translucent Frosted Glass Wave Arc Behind Portrait */}
            <div
              className="absolute inset-x-3 bottom-0 top-6 rounded-t-[3rem] bg-gradient-to-b from-purple-400/25 via-indigo-600/15 to-transparent border-t border-x border-white/20 backdrop-blur-xs pointer-events-none"
              aria-hidden="true"
            />

            {/* High-Res Partner Portrait */}
            <div className="relative w-full aspect-[3/4] max-w-[14rem] z-10">
              <Image
                src="/team/ca-deepesh-varshney.jpg"
                alt="CA Deepesh Varshney, Founder & Principal Partner"
                fill
                priority
                sizes="(max-width: 640px) 220px, 260px"
                className="object-cover object-top transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* Gentle Bottom Blend Vignette */}
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#120836] to-transparent z-15 pointer-events-none" />
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="p-6 sm:p-7 sm:pl-3 flex-1 flex flex-col justify-between space-y-4 z-20">
            <div className="space-y-2.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38147d] text-white border border-purple-400/30 shadow-xs self-start">
                <Award className="h-3.5 w-3.5 text-purple-200" />
                <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
                  FOUNDER &amp; PRINCIPAL PARTNER
                </span>
              </div>

              {/* Partner Name */}
              <h3 className="text-2xl sm:text-[1.75rem] font-bold text-white font-display tracking-tight leading-tight">
                CA Deepesh <br />
                Varshney
              </h3>

              {/* Designation Line */}
              <p className="text-xs sm:text-[12.5px] font-medium text-purple-200/90 flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-purple-300 shrink-0" />
                <span>FCA · B.Com (Hons) · MFC (AMU)</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Circular Icon Rings */}
            <div className="space-y-2 pt-1">
              {[
                { icon: Scale, text: 'Statutory & Tax Audit (Sec 44AB)' },
                { icon: TrendingUp, text: 'Internal Financial Controls (IFC)' },
                { icon: Shield, text: 'Ind AS Transition & GAAP Reporting' },
                { icon: ShieldCheck, text: 'Section 148 Faceless Scrutiny Defense' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-purple-500/25 border border-purple-400/40 text-purple-200 shrink-0">
                    <item.icon className="h-3 w-3" />
                  </span>
                  <span className="text-white text-xs sm:text-[12px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full border border-purple-400/45 bg-white/5 hover:bg-white/15 text-white text-xs font-semibold tracking-wide transition-all shadow-2xs group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── CARD 2: CS KAVITA PARMAR ── */}
        <div className="relative rounded-[2rem] bg-gradient-to-br from-[#120836] via-[#1a0b4d] to-[#0d0426] border border-purple-500/30 shadow-[0_20px_50px_rgba(20,8,60,0.35)] overflow-hidden flex flex-col sm:flex-row">
          {/* Subtle Ambient Curved Glow Wave in Lower Left */}
          <div
            className="absolute bottom-0 left-0 w-64 h-32 bg-gradient-to-tr from-purple-600/20 to-transparent blur-2xl pointer-events-none"
            aria-hidden="true"
          />

          {/* Left Column: Portrait Inside Translucent Curved Glass Arch */}
          <div className="relative sm:w-[44%] min-h-[19rem] sm:min-h-[22rem] flex items-end justify-center pt-6 px-4 shrink-0 overflow-hidden">
            {/* Translucent Frosted Glass Wave Arc Behind Portrait */}
            <div
              className="absolute inset-x-3 bottom-0 top-6 rounded-t-[3rem] bg-gradient-to-b from-purple-400/25 via-indigo-600/15 to-transparent border-t border-x border-white/20 backdrop-blur-xs pointer-events-none"
              aria-hidden="true"
            />

            {/* High-Res Partner Portrait */}
            <div className="relative w-full aspect-[3/4] max-w-[14rem] z-10">
              <Image
                src="/team/cs-kavita-parmar.jpg"
                alt="CS Kavita Parmar, Partner – Corporate Laws"
                fill
                priority
                sizes="(max-width: 640px) 220px, 260px"
                className="object-cover object-top transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* Gentle Bottom Blend Vignette */}
            <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#120836] to-transparent z-15 pointer-events-none" />
          </div>

          {/* Right Column: Information, Credentials, Competencies & Button */}
          <div className="p-6 sm:p-7 sm:pl-3 flex-1 flex flex-col justify-between space-y-4 z-20">
            <div className="space-y-2.5">
              {/* Role Pill Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38147d] text-white border border-purple-400/30 shadow-xs self-start">
                <Scale className="h-3.5 w-3.5 text-purple-200" />
                <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
                  PARTNER – CORPORATE LAWS
                </span>
              </div>

              {/* Partner Name */}
              <h3 className="text-2xl sm:text-[1.75rem] font-bold text-white font-display tracking-tight leading-tight">
                CS Kavita <br />
                Parmar
              </h3>

              {/* Designation Line */}
              <p className="text-xs sm:text-[12.5px] font-medium text-purple-200/90 flex items-center gap-1.5">
                <User className="h-4 w-4 text-purple-300 shrink-0" />
                <span>Associate Member, ICSI</span>
              </p>
            </div>

            {/* 4 Checklist Competencies with Circular Icon Rings */}
            <div className="space-y-2 pt-1">
              {[
                { icon: Building2, text: 'IPO Due Diligence & SEBI DRHP' },
                { icon: ShieldCheck, text: 'MCA SPICe+ Fast-Track Setup' },
                { icon: Users, text: 'Central PSU Secretariat Governance' },
                { icon: Handshake, text: 'M&A, Amalgamations & Board Protocols' },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5">
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-purple-500/25 border border-purple-400/40 text-purple-200 shrink-0">
                    <item.icon className="h-3 w-3" />
                  </span>
                  <span className="text-white text-xs sm:text-[12px] font-medium leading-tight">
                    {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* "View Profile →" Pill Button */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full border border-purple-400/45 bg-white/5 hover:bg-white/15 text-white text-xs font-semibold tracking-wide transition-all shadow-2xs group/btn"
              >
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3. BOTTOM INSTITUTIONAL TRUST STRIP (100% IDENTICAL TO REFERENCE) ── */}
      <div className="pt-4 sm:pt-6 border-t border-purple-100/80">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-14 text-xs sm:text-[13px] font-bold text-[#1e1045] tracking-wider uppercase">
          {/* Pillar 1 */}
          <div className="flex items-center gap-2.5 text-[#240046]">
            <Handshake className="h-4 w-4 text-[#3a0ca3]" />
            <span>INDEPENDENT THINKING</span>
          </div>

          <span className="hidden sm:inline text-purple-300 font-light text-base">|</span>

          {/* Pillar 2 */}
          <div className="flex items-center gap-2.5 text-[#240046]">
            <Landmark className="h-4 w-4 text-[#3a0ca3]" />
            <span>INSTITUTIONAL EXPERIENCE</span>
          </div>

          <span className="hidden sm:inline text-purple-300 font-light text-base">|</span>

          {/* Pillar 3 */}
          <div className="flex items-center gap-2.5 text-[#240046]">
            <ShieldCheck className="h-4 w-4 text-[#3a0ca3]" />
            <span>PARTNER-LED EXECUTION</span>
          </div>
        </div>
      </div>

      {/* ── 4. BOTTOM FLOWING PURPLE GRADIENT RIBBON ── */}
      <div className="w-full h-4 sm:h-5 bg-gradient-to-r from-transparent via-[#3a0ca3]/20 via-[#4361ee]/25 to-transparent rounded-full blur-xs" />
    </div>
  );
}
