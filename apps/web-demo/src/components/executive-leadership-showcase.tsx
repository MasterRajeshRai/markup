'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight, ShieldCheck, Award, CheckCircle2, ChevronLeft, ChevronRight,
  Pause, Play, Sparkles, Building2, Check, ExternalLink
} from 'lucide-react';

export interface LeaderProfile {
  id: string;
  name: string;
  role: string;
  roleShort: string;
  avatar: string;
  image: string;
  qualifications: string;
  batch: string;
  marqueeBadge: string;
  marqueeSub: string;
  experienceYears: string;
  bio: string;
  highlights: string[];
  metrics: { label: string; value: string }[];
  profileLink: string;
  signatureAccent: string;
  statutoryPill: string;
}

const PARTNERS: LeaderProfile[] = [
  {
    id: 'ca-deepesh-varshney',
    name: 'CA Deepesh Varshney',
    role: 'Founder & Principal Partner',
    roleShort: 'Founder & Managing Partner',
    avatar: '/team/ca-deepesh-varshney.jpg',
    image: '/team/ca-deepesh-varshney.jpg',
    qualifications: 'FCA · B.Com (Hons), MFC',
    batch: 'Fellow ICAI Member (2010 Batch) · FRN 032436N',
    marqueeBadge: 'Ex-Price Waterhouse (Big 4)',
    marqueeSub: '5+ Years Core Assurance Practice',
    experienceYears: '15+ Years',
    bio: 'Fellow ICAI Member (2010 batch) with 15+ years of distinguished corporate audit experience. Former Senior Auditor at Price Waterhouse (Big 4) and Ravi Rajan & Co., directing statutory audits for major Indian conglomerates and MNCs. Master of Finance & Control (MFC) alumnus from AMU specializing in Ind AS transitions, corporate assurance, and Internal Financial Controls (IFC).',
    highlights: [
      'Statutory & Tax Audit (Sec 44AB)',
      'Ind AS Transitions & GAAP Convergence',
      'Internal Financial Controls (IFC) Testing',
      'Section 148 Faceless Scrutiny Defense',
      'Group Reporting & Consolidation',
      'CMA Data & Lender Financial Advisory',
    ],
    metrics: [
      { value: '15+ Yrs', label: 'ICAI Fellowship' },
      { value: '5+ Yrs', label: 'Ex-PwC Rigor' },
      { value: '100%', label: 'Ind AS Match' },
    ],
    profileLink: '/about',
    signatureAccent: '#3a0ca3',
    statutoryPill: 'ICAI Fellowship · FRN 032436N',
  },
  {
    id: 'cs-kavita-parmar',
    name: 'CS Kavita Parmar',
    role: 'Partner – Corporate Laws & Secretarial',
    roleShort: 'Partner – Corporate Laws',
    avatar: '/team/cs-kavita-parmar.jpg',
    image: '/team/cs-kavita-parmar.jpg',
    qualifications: 'Associate Member, ICSI (2010 Batch)',
    batch: 'ICSI Associate (2010 Batch) · Corporate Secretarial Leader',
    marqueeBadge: 'Ex-Central PSU Head CS',
    marqueeSub: 'WAPCOS, NHIDCL & NHPTL Portfolios',
    experienceYears: '15+ Years',
    bio: '15+ years leading high-stakes secretarial governance and corporate legal advisory. Former Head Company Secretary across premier Central PSUs under Ministry of Jal Shakti and MoRTH (WAPCOS, NHIDCL, NHPTL). Spearheaded end-to-end IPO due diligence, SEBI DRHP disclosures, cross-border M&A, AGM compliance, and Board governance.',
    highlights: [
      'IPO Due Diligence & SEBI DRHP Filing',
      'Central PSU Secretarial Governance',
      'MCA SPICe+ Fast-Track Company Setup',
      'AOC-4, MGT-7 & Annual ROC Filings',
      'Mergers, Amalgamations & Joint Ventures',
      'Board Secretariat & AGM Protocol',
    ],
    metrics: [
      { value: '15+ Yrs', label: 'Corporate Secretarial' },
      { value: '3+ PSUs', label: 'Head CS Portfolio' },
      { value: '100%', label: 'ROC Compliance' },
    ],
    profileLink: '/about',
    signatureAccent: '#3f37c9',
    statutoryPill: 'ICSI Associate · Ministry of Corporate Affairs',
  },
];

const AUTOPLAY_INTERVAL = 7000;

export function ExecutiveLeadershipShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [imageKey, setImageKey] = useState(0);

  const switchPartner = useCallback((index: number) => {
    setActiveIdx(index);
    setImageKey((prev) => prev + 1);
  }, []);

  const nextPartner = useCallback(() => {
    switchPartner((activeIdx + 1) % PARTNERS.length);
  }, [activeIdx, switchPartner]);

  const prevPartner = useCallback(() => {
    switchPartner((activeIdx - 1 + PARTNERS.length) % PARTNERS.length);
  }, [activeIdx, switchPartner]);

  // Autoplay loop: changes images and profiles one by one
  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const timer = setInterval(() => {
      switchPartner((activeIdx + 1) % PARTNERS.length);
    }, AUTOPLAY_INTERVAL);

    return () => clearInterval(timer);
  }, [activeIdx, isPlaying, isHovered, switchPartner]);

  const current = PARTNERS[activeIdx];

  return (
    <div
      className="space-y-8 lg:space-y-10"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* ── 1. DUAL-PARTNER INTERACTIVE SELECTOR STRIP ── */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/90 backdrop-blur-md p-2.5 sm:p-3 rounded-2xl border border-purple-100 shadow-sm max-w-4xl mx-auto">
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto flex-1">
          {PARTNERS.map((partner, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => switchPartner(idx)}
                className={`relative flex items-center gap-3 p-2.5 sm:p-3 rounded-xl text-left transition-all duration-300 cursor-pointer overflow-hidden ${
                  isActive
                    ? 'bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white shadow-md shadow-[#3a0ca3]/20 ring-1 ring-[#3a0ca3]'
                    : 'bg-white/80 hover:bg-purple-50/70 text-[#1e1045] border border-purple-100/70 hover:border-purple-200'
                }`}
                aria-pressed={isActive}
              >
                {/* Mini Portrait Thumbnail */}
                <div className={`relative h-11 w-11 sm:h-12 sm:w-12 rounded-xl overflow-hidden shrink-0 border-2 ${isActive ? 'border-white/90 ring-1 ring-white/30' : 'border-purple-100'}`}>
                  <Image
                    src={partner.avatar}
                    alt={partner.name}
                    fill
                    sizes="48px"
                    className="object-cover object-top"
                  />
                </div>

                {/* Partner Mini Credential */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[9.5px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-[#EDE9FE] text-[#3a0ca3]'}`}>
                      {idx === 0 ? 'Ex-PwC' : 'Ex-Central PSU'}
                    </span>
                  </div>
                  <h4 className={`text-xs sm:text-[13px] font-bold truncate mt-0.5 ${isActive ? 'text-white' : 'text-[#1e1045]'}`}>
                    {partner.name}
                  </h4>
                  <p className={`text-[10.5px] truncate font-medium ${isActive ? 'text-purple-100' : 'text-gray-500'}`}>
                    {partner.roleShort}
                  </p>
                </div>

                {/* Animated active slide timer bar */}
                {isActive && isPlaying && !isHovered && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/25 overflow-hidden">
                    <div
                      key={imageKey}
                      className="h-full bg-[#4cc9f0] anim-timer-bar"
                      style={{ animationDuration: `${AUTOPLAY_INTERVAL}ms` }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Playback Controls & Sequence Indicator */}
        <div className="flex items-center gap-2 shrink-0 px-2">
          <button
            type="button"
            onClick={prevPartner}
            className="p-2 rounded-xl border border-purple-100 bg-white hover:bg-[#EDE9FE] text-gray-700 hover:text-[#3a0ca3] transition-colors shadow-2xs cursor-pointer"
            aria-label="Previous partner profile"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-xl border border-purple-100 bg-white hover:bg-[#EDE9FE] text-gray-700 hover:text-[#3a0ca3] transition-colors shadow-2xs cursor-pointer"
            aria-label={isPlaying ? 'Pause partner rotation' : 'Start partner rotation'}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={nextPartner}
            className="p-2 rounded-xl border border-purple-100 bg-white hover:bg-[#EDE9FE] text-gray-700 hover:text-[#3a0ca3] transition-colors shadow-2xs cursor-pointer"
            aria-label="Next partner profile"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="text-xs font-mono font-semibold text-[#3a0ca3] pl-1">
            0{activeIdx + 1}/0{PARTNERS.length}
          </span>
        </div>
      </div>

      {/* ── 2. MAIN ACTIVE PARTNER SHOWCASE STAGE (ANIMATED IMAGE & PROFILE) ── */}
      <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-9 lg:p-12 border border-purple-100/90 shadow-[0_12px_40px_rgba(58,12,163,0.08)] overflow-hidden">
        {/* Subtle Ambient Radial Backlight */}
        <div
          className="absolute -top-24 right-1/4 w-[36rem] h-[36rem] rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-20"
          style={{ background: `radial-gradient(circle, ${current.signatureAccent} 0%, transparent 70%)` }}
          aria-hidden="true"
        />

        {/* Top luminous accent ribbon */}
        <div className="absolute top-0 left-12 right-12 h-[2.5px] bg-gradient-to-r from-transparent via-[#3f37c9] to-transparent" />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* ── LEFT COLUMN: ANIMATED HERO PORTRAIT & MARQUEE CREDENTIAL ── */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-xs sm:max-w-sm">
              {/* Ethereal Glow Ring */}
              <div
                className="absolute inset-0 rounded-3xl blur-xl opacity-30 transform -rotate-1 scale-105 pointer-events-none transition-all duration-700"
                style={{ backgroundColor: current.signatureAccent }}
              />

              {/* Animated Portrait Frame */}
              <div
                key={imageKey}
                className="relative aspect-[3/4] sm:aspect-[4/5] w-full rounded-3xl overflow-hidden shadow-2xl border-4 border-white ring-1 ring-purple-100/80 bg-gradient-to-br from-[#EDE9FE] to-white anim-partner-fade"
              >
                <Image
                  src={current.image}
                  alt={current.name}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 40vw, 420px"
                  className="object-cover object-top transition-transform duration-700 hover:scale-105"
                />

                {/* Subtle Gradient Shadow Vignette at bottom */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#1e1045]/70 via-transparent to-transparent pointer-events-none" />

                {/* Floating Experience Chip Inside Image */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs bg-black/45 backdrop-blur-md px-3 py-2 rounded-xl border border-white/20">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-semibold text-[11.5px]">{current.experienceYears} Proven Leadership</span>
                  </div>
                  <span className="text-[10px] font-mono tracking-wider opacity-80 uppercase">Verified</span>
                </div>
              </div>

              {/* Marquee Institutional Pedigree Banner Under Portrait */}
              <div className="mt-4 w-full bg-gradient-to-r from-purple-50 via-indigo-50/80 to-purple-50 border border-purple-200/80 rounded-2xl p-3 shadow-xs flex items-center gap-3">
                <div className="p-2 rounded-xl bg-gradient-to-r from-[#3a0ca3] to-[#3f37c9] text-white shrink-0 shadow-xs">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="block text-xs sm:text-[13px] font-bold text-[#1e1045] truncate">
                    {current.marqueeBadge}
                  </span>
                  <span className="block text-[11px] font-medium text-[#3f37c9] truncate">
                    {current.marqueeSub}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN: DETAILED PARTNER PROFILE & PRACTICE MASTERY ── */}
          <div
            key={`content-${imageKey}`}
            className="lg:col-span-7 space-y-5 lg:space-y-6 anim-partner-slide"
          >
            {/* Header: Role Badge + Batch */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/25 shadow-2xs">
                  <Award className="h-3 w-3 text-[#3a0ca3]" />
                  {current.role}
                </span>
                <span className="text-xs font-semibold text-gray-500 bg-gray-100/80 px-2.5 py-0.5 rounded-full border border-gray-200/60">
                  {current.batch.split('·')[0]}
                </span>
              </div>

              {/* Partner Name */}
              <h3 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-bold text-[#1e1045] font-display tracking-tight leading-tight">
                {current.name}
              </h3>

              {/* Formal Designation & Degrees */}
              <p className="text-sm sm:text-base font-semibold text-[#3f37c9] flex items-center gap-2">
                <span>{current.qualifications}</span>
              </p>
            </div>

            {/* In-depth Executive Narrative */}
            <p className="text-sm sm:text-[15.5px] text-gray-600 leading-relaxed font-normal">
              {current.bio}
            </p>

            {/* Signature Practice Competencies (6-Grid) */}
            <div className="space-y-2.5 pt-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#1e1045] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#3a0ca3]" />
                <span>Core Institutional Competencies</span>
              </h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {current.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2 rounded-xl bg-purple-50/40 hover:bg-purple-50/80 border border-purple-100/70 transition-colors"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                    <span className="text-xs font-medium text-gray-800 leading-tight">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Credentials / Key Metrics Bar */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {current.metrics.map((m, idx) => (
                <div
                  key={idx}
                  className="bg-white p-3 rounded-2xl border border-purple-100/80 shadow-2xs text-center"
                >
                  <span className="block text-base sm:text-lg font-bold text-[#1e1045] font-display">
                    {m.value}
                  </span>
                  <span className="block text-[11px] font-medium text-gray-500 leading-tight mt-0.5">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Action Bar: Profile Link + Regulatory Footer */}
            <div className="pt-4 border-t border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                <span>{current.statutoryPill}</span>
              </span>

              <Link
                href={current.profileLink}
                className="btn-primary !px-5 !py-2.5 !text-xs sm:!text-[13px] !font-semibold inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee] text-white rounded-xl shadow-md shadow-[#3a0ca3]/20 hover:brightness-105 transition-all self-start sm:self-auto"
              >
                <span>View Comprehensive Bio</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
