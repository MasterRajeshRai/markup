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
    <div className="space-y-5 sm:space-y-6">
      {/* ── Unifying Partnership Credential Pill ── */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/95 backdrop-blur-md text-[#3a0ca3] border border-purple-200/80 shadow-[0_2px_10px_rgba(58,12,163,0.05)]">
          <Sparkles className="h-3.5 w-3.5 text-[#3f37c9]" />
          <span>Dual-Pillar Regulatory Stewardship · Chartered Accountancy &amp; Corporate Secretarial Under One Roof</span>
        </div>
      </div>

      {/* ── Compact Dual Partner Cards (Side-by-Side, Zero Slides, Pure Class) ── */}
      <div className="grid md:grid-cols-2 gap-5 lg:gap-6 items-stretch">
        {/* ── PARTNER 1: CA DEEPESH VARSHNEY ── */}
        <div className="group relative bg-white/95 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-purple-100 hover:border-[#3f37c9]/45 shadow-[0_4px_20px_rgba(58,12,163,0.04)] hover:shadow-[0_12px_32px_rgba(58,12,163,0.09)] transition-all duration-300 flex flex-col justify-between overflow-hidden">
          {/* Top ambient highlight line */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3a0ca3]/40 to-transparent group-hover:via-[#3a0ca3] transition-all" />

          <div>
            {/* Top Header: Role Pill & Pedigree Tag */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                <Calculator className="h-3 w-3 text-[#3a0ca3]" />
                Founder &amp; Principal Partner
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Ex-Price Waterhouse (Big 4)
              </span>
            </div>

            {/* Identity: Photo + Name + Credentials */}
            <div className="flex gap-4 items-center">
              <div className="relative aspect-[3/4] w-20 sm:w-24 rounded-xl overflow-hidden shadow-md border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 shrink-0">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Principal Partner"
                  fill
                  sizes="96px"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg sm:text-xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors truncate">
                  CA Deepesh Varshney
                </h3>
                <p className="text-xs font-semibold text-[#3f37c9] flex items-center gap-1 mt-0.5">
                  <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                  FCA · B.Com (Hons), MFC
                </p>
                <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                  Fellow ICAI Member (2010 Batch) · 15+ Yrs Exp.
                </p>
              </div>
            </div>

            {/* Brief Narrative Bio */}
            <p className="text-xs text-gray-600 leading-relaxed mt-3 pt-1 border-t border-purple-50 font-normal">
              Former Senior Auditor at <strong>Price Waterhouse (Big 4)</strong> and Ravi Rajan &amp; Co. Specializes in Ind AS transitions, statutory audits, and internal financial controls.
            </p>

            {/* Signature Competency Chips */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {['Ind AS Transitions', 'CARO 2020 Audit', 'IFC Controls', 'Sec 148 Tax Defense'].map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-700 bg-gray-50/90 border border-gray-200/80 px-2 py-0.5 rounded-md"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-[#3f37c9]" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Card Footer: Regulatory ID & Action Link */}
          <div className="pt-3 mt-3.5 border-t border-purple-100/70 flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              FRN 032436N · New Delhi
            </span>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors"
            >
              View Full Profile <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* ── PARTNER 2: CS KAVITA PARMAR ── */}
        <div className="group relative bg-white/95 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-purple-100 hover:border-[#3f37c9]/45 shadow-[0_4px_20px_rgba(58,12,163,0.04)] hover:shadow-[0_12px_32px_rgba(58,12,163,0.09)] transition-all duration-300 flex flex-col justify-between overflow-hidden">
          {/* Top ambient highlight line */}
          <div className="absolute top-0 left-6 right-6 h-[2px] bg-gradient-to-r from-transparent via-[#3f37c9]/40 to-transparent group-hover:via-[#3f37c9] transition-all" />

          <div>
            {/* Top Header: Role Pill & Pedigree Tag */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">
                <Scale className="h-3 w-3 text-[#3a0ca3]" />
                Partner – Corporate Laws
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md">
                <ShieldCheck className="h-3 w-3 text-indigo-600" />
                Ex-Central PSU Head CS
              </span>
            </div>

            {/* Identity: Photo + Name + Credentials */}
            <div className="flex gap-4 items-center">
              <div className="relative aspect-[3/4] w-20 sm:w-24 rounded-xl overflow-hidden shadow-md border-2 border-white ring-1 ring-purple-100 bg-gradient-to-br from-purple-50 to-indigo-50 shrink-0">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner – Corporate Laws"
                  fill
                  sizes="96px"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-lg sm:text-xl font-bold text-[#1e1045] font-display tracking-tight group-hover:text-[#3a0ca3] transition-colors truncate">
                  CS Kavita Parmar
                </h3>
                <p className="text-xs font-semibold text-[#3f37c9] flex items-center gap-1 mt-0.5">
                  <Award className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                  Associate Member, ICSI
                </p>
                <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                  ICSI (2010 Batch) · 15+ Yrs Exp.
                </p>
              </div>
            </div>

            {/* Brief Narrative Bio */}
            <p className="text-xs text-gray-600 leading-relaxed mt-3 pt-1 border-t border-purple-50 font-normal">
              Former Head CS across premier <strong>Central PSUs (WAPCOS, NHIDCL, NHPTL)</strong>. Expert in IPO due diligence, SEBI DRHP filing, M&amp;A, and Board processes.
            </p>

            {/* Signature Competency Chips */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {['IPO Due Diligence', 'SEBI DRHP Filing', 'Central PSU Governance', 'M&A Board Protocols'].map((tag, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-[10px] font-medium text-gray-700 bg-gray-50/90 border border-gray-200/80 px-2 py-0.5 rounded-md"
                >
                  <CheckCircle2 className="h-2.5 w-2.5 text-[#3f37c9]" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Card Footer: Regulatory ID & Action Link */}
          <div className="pt-3 mt-3.5 border-t border-purple-100/70 flex items-center justify-between">
            <span className="text-[11px] font-medium text-gray-500 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ministry of Corporate Affairs
            </span>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3a0ca3] hover:text-[#3f37c9] transition-colors"
            >
              View Full Profile <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
