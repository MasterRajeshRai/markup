'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, ShieldCheck, Award, CheckCircle2,
  Calculator, Scale, Sparkles
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-8 select-none">
      {/* ── Architectural Header ── */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white text-[#3a0ca3] border border-purple-200/80 shadow-2xs">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3f37c9] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3a0ca3]"></span>
          </span>
          <span className="tracking-wider uppercase text-[10.5px]">FIRM LEADERSHIP</span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-600 font-medium text-[11.5px]">Partner Stewardship</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold text-[#1e1045] font-display tracking-tight leading-[1.2]">
          Led by Experienced{' '}
          <span className="bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] bg-clip-text text-transparent font-bold">
            Regulatory Practitioners
          </span>
        </h2>

        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed font-normal">
          Combining 15+ years of Big-Four statutory audit precision and Central PSU corporate secretarial governance under direct partner involvement on every file.
        </p>
      </div>

      {/* ── Two Executive Dossier Cards Side-by-Side ── */}
      <div className="grid lg:grid-cols-2 gap-6 xl:gap-8 items-stretch">
        {/* ── PARTNER 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative bg-white/95 backdrop-blur-xl rounded-2xl p-6 sm:p-7 border border-purple-100/90 hover:border-[#3f37c9]/45 shadow-[0_4px_24px_rgba(58,12,163,0.04)] hover:shadow-[0_16px_36px_rgba(58,12,163,0.09)] transition-all duration-300 flex flex-col justify-between overflow-hidden">
          {/* Subtle top indigo accent line */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3a0ca3] to-transparent group-hover:via-[#3f37c9] transition-all" />

          <div className="space-y-4">
            {/* Top Identity Block: Portrait + Credentials */}
            <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              {/* Portrait */}
              <div className="relative aspect-[3/4] w-28 sm:w-32 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 shrink-0">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  sizes="128px"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Name & Marquee Badges */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                    <Calculator className="h-3 w-3 text-[#3a0ca3]" />
                    Founder &amp; Principal Partner
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors">
                  CA Deepesh Varshney
                </h3>

                <p className="text-xs sm:text-[13px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                  FCA · B.Com (Hons), MFC (AMU)
                </p>

                {/* Marquee Pedigree Stamp */}
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#3a0ca3] bg-[#FAF8FF] border border-purple-200 px-2.5 py-1 rounded-lg shadow-2xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#3a0ca3] shrink-0" />
                    Ex-Price Waterhouse (Big 4 Assurance)
                  </span>
                </div>
              </div>
            </div>

            {/* Partner Statement */}
            <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed italic border-l-2 border-[#3f37c9]/40 pl-3 py-0.5 font-normal">
              &ldquo;Delivering institutional audit pedigree, seamless Ind AS convergence, and uncompromising defense before faceless appellate authorities.&rdquo;
            </p>

            {/* Core Practice Pillars (2x2 Grid) */}
            <div className="pt-1 space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 block">
                Practice Focus &amp; Competencies
              </span>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                {[
                  'Statutory & Tax Audit (Sec 44AB)',
                  'Ind AS Transition & GAAP Reporting',
                  'Internal Financial Controls (IFC)',
                  'Section 148 Faceless Scrutiny Defense',
                ].map((skill, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 p-1.5 rounded-lg bg-gray-50/90 border border-gray-200/70"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                    <span className="text-[11.5px] font-medium text-gray-700 leading-tight">
                      {skill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card Footer: Regulatory ID & Action */}
          <div className="pt-4 mt-5 border-t border-purple-100/80 flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              ICAI Fellow (2010 Batch) · FRN 032436N
            </span>

            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors group/link"
            >
              <span>View Full Profile</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* ── PARTNER 2: CS KAVITA PARMAR ── */}
        <div className="group relative bg-white/95 backdrop-blur-xl rounded-2xl p-6 sm:p-7 border border-purple-100/90 hover:border-[#3f37c9]/45 shadow-[0_4px_24px_rgba(58,12,163,0.04)] hover:shadow-[0_16px_36px_rgba(58,12,163,0.09)] transition-all duration-300 flex flex-col justify-between overflow-hidden">
          {/* Subtle top indigo accent line */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9] to-transparent group-hover:via-[#4cc9f0] transition-all" />

          <div className="space-y-4">
            {/* Top Identity Block: Portrait + Credentials */}
            <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
              {/* Portrait */}
              <div className="relative aspect-[3/4] w-28 sm:w-32 rounded-2xl overflow-hidden shadow-md border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 shrink-0">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  sizes="128px"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Name & Marquee Badges */}
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                    <Scale className="h-3 w-3 text-[#3a0ca3]" />
                    Partner – Corporate Laws
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors">
                  CS Kavita Parmar
                </h3>

                <p className="text-xs sm:text-[13px] font-semibold text-[#3f37c9] flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                  Associate Member, ICSI
                </p>

                {/* Marquee Pedigree Stamp */}
                <div className="pt-1">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#3a0ca3] bg-[#FAF8FF] border border-purple-200 px-2.5 py-1 rounded-lg shadow-2xs">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#3a0ca3] shrink-0" />
                    Ex-Central PSU Head CS (WAPCOS, NHIDCL)
                  </span>
                </div>
              </div>
            </div>

            {/* Partner Statement */}
            <p className="text-xs sm:text-[13px] text-gray-600 leading-relaxed italic border-l-2 border-[#3f37c9]/40 pl-3 py-0.5 font-normal">
              &ldquo;Navigating complex corporate secretarial governance, SEBI DRHP disclosures, cross-border M&amp;A, and boardroom protocols with institutional precision.&rdquo;
            </p>

            {/* Core Practice Pillars (2x2 Grid) */}
            <div className="pt-1 space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400 block">
                Practice Focus &amp; Competencies
              </span>
              <div className="grid sm:grid-cols-2 gap-2 text-xs">
                {[
                  'IPO Due Diligence & SEBI DRHP',
                  'Central PSU Secretarial Governance',
                  'MCA SPICe+ Fast-Track Setup',
                  'M&A, Amalgamations & Board Protocols',
                ].map((skill, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 p-1.5 rounded-lg bg-gray-50/90 border border-gray-200/70"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                    <span className="text-[11.5px] font-medium text-gray-700 leading-tight">
                      {skill}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card Footer: Regulatory ID & Action */}
          <div className="pt-4 mt-5 border-t border-purple-100/80 flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              ICSI Associate (2010 Batch) · MCA
            </span>

            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors group/link"
            >
              <span>View Full Profile</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover/link:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
