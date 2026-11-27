'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Shield, Landmark, ArrowRight, Award,
  CheckCircle2, Sparkles
} from 'lucide-react';

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-10 sm:space-y-12 select-none">
      {/* ── 1. Minimal Header ── */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#003f88] dark:text-[#4cc9f0]">
          PARTNER STEWARDSHIP
        </p>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#00296b] dark:text-white font-display">
          Direct Senior Partner Leadership.{' '}
          <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent">
            Zero Delegation.
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
          Every client mandate is steered directly by our founding partners—uniting 15+ years of Big-Four audit standards and Central PSU corporate secretarial governance.
        </p>
      </div>

      {/* ── 2. Minimal Dual Partner Grid ── */}
      <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-stretch">
        {/* Partner 1: CA Deepesh Varshney */}
        <div className="group rounded-2xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start transition-all duration-300 hover:shadow-lg">
          {/* Portrait */}
          <div className="relative w-28 h-36 sm:w-36 sm:h-44 rounded-xl overflow-hidden shrink-0 border border-blue-100 dark:border-white/10 bg-[#F0F5FA] dark:bg-[#1a1d24]">
            <Image
              src="/team/ca-deepesh-varshney.jpg"
              alt="CA Deepesh Varshney, Founder & Principal Partner"
              fill
              sizes="150px"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#003f88] dark:text-[#4cc9f0]">
                FOUNDER &amp; PRINCIPAL PARTNER
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white font-display tracking-tight">
                CA Deepesh Varshney
              </h3>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                FCA · B.Com (Hons) · MFC (AMU)
              </p>
            </div>

            <p className="text-xs sm:text-[13px] text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
              15+ years delivering statutory audits, Ind AS financial reporting, internal controls (IFC), and Section 148 faceless scrutiny defense.
            </p>

            {/* Subtle Pedigree Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-gray-500 dark:text-slate-400">
              <span className="px-2 py-0.5 rounded-md bg-[#F0F5FA] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] border border-blue-100/60 dark:border-white/10">
                Ex-PwC
              </span>
              <span>·</span>
              <span>Statutory Audit</span>
              <span>·</span>
              <span>Direct Tax Defense</span>
            </div>

            {/* Minimal Link */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] hover:text-[#003f88] dark:hover:text-white transition-colors group/link"
              >
                <span>View Full Profile</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Partner 2: CS Kavita Parmar */}
        <div className="group rounded-2xl bg-white dark:bg-[#15171c] border border-blue-100/80 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-[#4cc9f0]/40 p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start transition-all duration-300 hover:shadow-lg">
          {/* Portrait */}
          <div className="relative w-28 h-36 sm:w-36 sm:h-44 rounded-xl overflow-hidden shrink-0 border border-blue-100 dark:border-white/10 bg-[#F0F5FA] dark:bg-[#1a1d24]">
            <Image
              src="/team/cs-kavita-parmar.jpg"
              alt="CS Kavita Parmar, Partner – Corporate Laws"
              fill
              sizes="150px"
              className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col justify-between space-y-3 min-w-0">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-[#003f88] dark:text-[#4cc9f0]">
                PARTNER – CORPORATE LAWS
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#00296b] dark:text-white font-display tracking-tight">
                CS Kavita Parmar
              </h3>
              <p className="text-xs font-semibold text-gray-500 dark:text-slate-400">
                Associate Member, ICSI
              </p>
            </div>

            <p className="text-xs sm:text-[13px] text-gray-600 dark:text-slate-300 leading-relaxed font-normal">
              15+ years heading secretarial compliance, MCA SPICe+ incorporations, SEBI governance, and Central PSU corporate restructurings.
            </p>

            {/* Subtle Pedigree Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-gray-500 dark:text-slate-400">
              <span className="px-2 py-0.5 rounded-md bg-[#F0F5FA] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] border border-blue-100/60 dark:border-white/10">
                Ex-PSU Head
              </span>
              <span>·</span>
              <span>MCA Governance</span>
              <span>·</span>
              <span>M&amp;A Protocols</span>
            </div>

            {/* Minimal Link */}
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-[#4cc9f0] hover:text-[#003f88] dark:hover:text-white transition-colors group/link"
              >
                <span>View Full Profile</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/link:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
