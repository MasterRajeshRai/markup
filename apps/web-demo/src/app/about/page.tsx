import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Check,
  ArrowRight,
  Compass,
  Eye,
  Scale,
  Building2,
  Landmark,
  Lock,
  Laptop,
  Handshake,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SectorMiniVisual } from '@/components/sector-mini-visual';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us | Deepesh Varshney & Co. (Deevars) Chartered Accountants',
  description:
    'Deepesh Varshney & Co. (FRN: 032436N) is an ICAI-registered Chartered Accountancy firm in Delhi & NCR. Led by CA Deepesh Varshney and CS Kavita Parmar, offering statutory audit, Ind AS advisory, corporate laws, and taxation.',
  openGraph: {
    title: 'About Us | Deepesh Varshney & Co. Chartered Accountants',
    description:
      'Firm profile, ICAI registration, core values, and comprehensive leadership profiles of CA Deepesh Varshney, CS Kavita Parmar, and the senior professional team.',
    url: 'https://deevars.com/about',
  },
};

const VALUES = [
  {
    num: '01',
    icon: Compass,
    title: 'Our Mission',
    desc: 'To provide reliable professional services with uncompromised integrity, technical excellence, and strict confidentiality tailored to each client’s statutory requirements.',
  },
  {
    num: '02',
    icon: Eye,
    title: 'Our Vision',
    desc: 'To establish a comprehensive, single-window platform for accounting, taxation, audit, and corporate governance while advancing the CA profession.',
  },
  {
    num: '03',
    icon: Scale,
    title: 'Our Beliefs',
    desc: 'We believe deeply in moral grounding and accept that there are no shortcuts to delivering enduring, high-quality professional accounting and advisory services.',
  },
  {
    num: '04',
    icon: ShieldCheck,
    title: 'Our Ethics',
    desc: 'We never compromise on the regulatory code of conduct. We strictly abide by professional ethics and refrain from any act that might discredit the profession.',
  },
];

const PSU_EXPERIENCE = [
  { org: 'NHPTL', desc: 'JV of NTPC, POWERGRID, NHPC, CPRI & DVC' },
  { org: 'NHIDCL', desc: 'Ministry of Road Transport & Highways, Govt. of India' },
  { org: 'DTIDC', desc: 'Govt. of NCT of Delhi Undertaking' },
  { org: 'WAPCOS Limited', desc: 'Ministry of Jal Shakti, Govt. of India' },
];

const SECTORS = [
  'FinTech & Banking',
  'AgriTech & EdTech',
  'Real Estate & Infrastructure',
  'Manufacturing & Heavy Industries',
  'FMCG & Retail',
  'E-Commerce & Marketplaces',
  'Healthcare & Pharmaceuticals',
  'Telecom & Information Technology',
  'NGOs, Societies & Trusts',
  'Startups & Venture Backed SMEs',
  'Insurance & NBFCs',
  'Export-Import Businesses',
];

export default function AboutPage() {
  return (
    <div className="bg-white dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] transition-colors duration-300">
      {/* ── 1. HERO SECTION ── */}
      <section className="relative bg-[#F6F8FC] dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 overflow-hidden">
        <div
          className="absolute -top-36 right-0 w-[38rem] h-[38rem] rounded-full bg-[#00509d]/[0.06] dark:bg-[#00509d]/[0.14] blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-14 lg:pb-20 relative">
          <Breadcrumbs tone="light" items={[{ label: 'About Us' }]} />

          <div className="max-w-3xl space-y-5 pt-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00296b]/[0.06] dark:bg-white/[0.06] border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#003f88] dark:text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00296b] dark:bg-white" />
              ICAI Firm Reg. No: {DEEVARS_FIRM_INFO.frn}
            </span>

            <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
              About Deepesh Varshney &amp; Co.{' '}
              <em className="block font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1 mt-1">
                Chartered Accountants
              </em>
            </h1>

            <p className="text-sm sm:text-base lg:text-[17px] text-gray-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Registered with The Institute of Chartered Accountants of India (ICAI), Deepesh Varshney &amp; Co. delivers institutional-grade statutory audit, direct and indirect taxation, corporate secretarial governance, and Ind AS advisory.
            </p>
          </div>

          {/* Clean Hairline Firm Registry Strip */}
          <div className="mt-10 pt-8 border-t border-[#00296b]/12 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { label: 'Profession', value: DEEVARS_FIRM_INFO.designation },
              { label: 'Registration', value: `FRN: ${DEEVARS_FIRM_INFO.frn}` },
              { label: 'Status', value: DEEVARS_FIRM_INFO.status },
              { label: 'Locations', value: 'Delhi & Haryana' },
            ].map((meta, idx) => (
              <div
                key={meta.label}
                className={
                  idx > 0
                    ? 'lg:border-l lg:border-[#00296b]/12 dark:lg:border-white/10 lg:pl-8'
                    : ''
                }
              >
                <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00509d] dark:text-slate-400 block">
                  {meta.label}
                </span>
                <span className="mt-1.5 text-sm sm:text-base font-bold text-[#00296b] dark:text-white block font-display">
                  {meta.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. FIRM OVERVIEW & GROUP PHOTO ── */}
      <section className="py-16 lg:py-24 px-4 sm:px-6 bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto space-y-12 lg:space-y-16">
          {/* Clean Balanced Intro + Uncropped 4:3 Team Photo */}
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="section-label">Firm Overview</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                Steady Approach to{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  High-Quality
                </em>{' '}
                <span className="font-bold">Professional Services</span>
              </h2>
              <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 leading-[1.75]">
                Deepesh Varshney &amp; Co. is a team of young, passionate, and energetic professionals committed to high-standard execution. We combine big-firm rigor with the personalized attention of an agile advisory practice.
              </p>
              <p className="text-sm sm:text-base text-gray-600 dark:text-slate-300 leading-[1.75]">
                We believe in a steady, systematic approach that builds long-term mutual trust. Through transparent business dealings, modern financial technology, and strict adherence to ICAI standards, we offer a confidential and secure environment for our clients&apos; data.
              </p>

              {/* Quiet Inline Operating Pillars */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-3 text-xs font-bold text-[#00296b] dark:text-slate-200">
                <span className="inline-flex items-center gap-2">
                  <Handshake className="h-4 w-4 text-[#003f88] dark:text-slate-400" />
                  Transparent Dealings
                </span>
                <span className="inline-flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-[#003f88] dark:text-slate-400" />
                  Modern Technology
                </span>
                <span className="inline-flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#003f88] dark:text-slate-400" />
                  Data Confidentiality
                </span>
              </div>
            </div>

            <figure className="lg:col-span-6 space-y-3">
              <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#00296b]/12 dark:border-white/12 bg-[#040e23] shadow-[0_24px_60px_-30px_rgba(0,41,107,0.28)]">
                <Image
                  src="/team/team-group.jpg"
                  alt="Deepesh Varshney & Co. Leadership and Team"
                  fill
                  priority
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover object-center"
                />
              </div>
              <figcaption className="flex items-center justify-between px-1 text-xs text-gray-500 dark:text-slate-400">
                <span>Partners &amp; Key Professionals of Deepesh Varshney &amp; Co.</span>
                <span className="font-semibold text-[#00509d] dark:text-slate-400 shrink-0 ml-3">Est. 2018</span>
              </figcaption>
            </figure>
          </div>

          {/* Airy Full-Width Statement: Responsibilities Towards the Nation */}
          <div className="pt-10 border-t border-[#00296b]/10 dark:border-white/10 grid lg:grid-cols-12 gap-4 lg:gap-12 items-start">
            <div className="lg:col-span-4 flex items-center gap-3">
              <span className="h-9 w-9 rounded-xl bg-[#00296b]/[0.06] dark:bg-white/[0.08] flex items-center justify-center text-[#00296b] dark:text-white shrink-0">
                <Landmark className="h-4 w-4" />
              </span>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#00296b] dark:text-white leading-snug">
                Our Responsibilities Towards the Nation
              </h3>
            </div>
            <p className="lg:col-span-8 text-sm sm:text-[15px] text-gray-600 dark:text-slate-300 leading-[1.75]">
              Today, India stands as a global priority destination for business and investment. When foreign and domestic investors establish enterprises in India, they rely on ethical professionals. As responsible citizens and statutory custodians, we uphold national values and present India&apos;s financial ecosystem with utmost credibility.
            </p>
          </div>
        </div>
      </section>

      {/* ── 4. LEADERSHIP PROFILES ── */}
      <section className="bg-[#F6F8FC] dark:bg-[#111318] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto space-y-10 sm:space-y-12">
          {/* Split Section Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-2">
            <div className="max-w-2xl space-y-3">
              <span className="section-label">Firm Leadership</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                Distinguished Partners &amp;{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Practice Leaders
                </em>
              </h2>
              <p className="text-sm sm:text-[15px] text-gray-600 dark:text-slate-400 leading-relaxed">
                Combining Big-Four audit acumen with Central PSU secretarial governance experience.
              </p>
            </div>
            <span className="self-start lg:self-auto shrink-0 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/[0.06] border border-[#00296b]/12 dark:border-white/12 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#00296b] dark:text-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-[#003f88] dark:text-slate-300" />
              ICAI &amp; ICSI Dual Practice
            </span>
          </div>

          {/* PARTNER 1: CA DEEPESH VARSHNEY */}
          <article className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-[0_20px_50px_-30px_rgba(0,41,107,0.2)] grid lg:grid-cols-[300px_1fr]">
            {/* Left Identity Rail */}
            <div className="bg-[#F8FAFE] dark:bg-white/[0.025] border-b lg:border-b-0 lg:border-r border-[#00296b]/10 dark:border-white/10 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5 text-center lg:text-left">
                <div className="relative aspect-square w-48 sm:w-56 lg:w-full mx-auto rounded-2xl overflow-hidden border border-[#00296b]/12 dark:border-white/12 bg-white dark:bg-[#1a1d24] shadow-sm">
                  <Image
                    src="/team/ca-deepesh-varshney.jpg"
                    alt="CA Deepesh Varshney, Founder & Managing Partner"
                    fill
                    sizes="260px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-bold text-[#00509d] dark:text-slate-400 uppercase tracking-[0.16em]">
                    Founder &amp; Managing Partner
                  </p>
                  <h3 className="font-bold text-2xl text-[#00296b] dark:text-white font-display leading-tight">
                    CA Deepesh Varshney
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                    B.Com (Hons) · MFC · FCA
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 divide-x divide-[#00296b]/10 dark:divide-white/10 py-3.5 border-y border-[#00296b]/10 dark:border-white/10 text-center lg:text-left">
                  <div className="pr-3">
                    <p className="text-lg font-bold font-display text-[#00296b] dark:text-white leading-none">15+</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">Years Exp.</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-lg font-bold font-display text-[#00296b] dark:text-white leading-none">2010</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">ICAI Batch</p>
                  </div>
                </div>
                <span className="inline-flex w-full justify-center items-center px-3 py-1.5 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] text-[11px] font-bold tracking-wide">
                  Ex-Price Waterhouse (Big Four)
                </span>
              </div>
            </div>

            {/* Right Editorial Bio + Career Path + Practice Areas */}
            <div className="p-7 sm:p-10 lg:p-11 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="text-sm text-gray-600 dark:text-slate-300 leading-[1.75] space-y-3.5">
                  <p>
                    A Fellow member of <strong className="text-[#00296b] dark:text-white">The Institute of Chartered Accountants of India (ICAI)</strong> since 2010, CA Deepesh Varshney is an Honors Graduate in Commerce from <strong className="text-[#00296b] dark:text-white">Aligarh Muslim University (2005)</strong> and holds a post-graduate <strong className="text-[#00296b] dark:text-white">Master of Finance &amp; Control (MFC)</strong> degree (2007).
                  </p>
                  <p>
                    He served for more than five years in the core Assurance Practice of <strong className="text-[#00296b] dark:text-white">Price Waterhouse (PW)</strong>, managing statutory audits of prominent Indian conglomerates and multinational entities. Leading Deepesh Varshney &amp; Co. since 2018, he advises clients extensively on <strong className="text-[#00296b] dark:text-white">Ind AS implementation</strong>, Indian GAAP transitions, group financial consolidation, and Internal Financial Controls (IFC).
                  </p>
                </div>

                {/* Crisp 4-Stop Career Progression */}
                <div className="pt-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00509d] dark:text-slate-400 mb-3">
                    Career Trajectory
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { org: 'R. Kothari & Co.', tag: 'Articleship' },
                      { org: 'Price Waterhouse', tag: 'Assurance · 5+ Yrs' },
                      { org: 'Ravi Rajan & Co.', tag: 'Audit & Advisory' },
                      { org: 'Deevars', tag: 'Founder · Since 2018' },
                    ].map((stop, idx) => (
                      <div
                        key={stop.org}
                        className={`rounded-xl px-3.5 py-2.5 border ${
                          idx === 3
                            ? 'bg-[#00296b]/[0.05] dark:bg-white/[0.08] border-[#00296b]/25 dark:border-white/25'
                            : 'bg-[#F6F8FC] dark:bg-white/[0.03] border-[#00296b]/10 dark:border-white/10'
                        }`}
                      >
                        <p className="text-xs font-bold text-[#00296b] dark:text-white leading-snug">
                          {stop.org}
                        </p>
                        <p className="text-[10.5px] text-gray-500 dark:text-slate-400 mt-0.5">
                          {stop.tag}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#00296b]/10 dark:border-white/10">
                <h4 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00509d] dark:text-slate-400 mb-3.5">
                  Key Areas of Practice
                </h4>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-[13px] text-gray-700 dark:text-slate-200">
                  {[
                    'Statutory, Internal & Tax Audits (Sec 44AB)',
                    'Ind AS Implementation & Group Reporting',
                    'Internal Financial Controls (IFC) & Risk Matrix',
                    'Direct Taxation & Scrutiny Representation',
                    'Lender Financial Advisor (LFA) for Financing Cos',
                    'Forensic Audits & Certifications for Listed Cos',
                  ].map((skill) => (
                    <li key={skill} className="flex items-start gap-2.5">
                      <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-slate-300 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* PARTNER 2: CS KAVITA PARMAR */}
          <article className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-[0_20px_50px_-30px_rgba(0,41,107,0.2)] grid lg:grid-cols-[300px_1fr]">
            {/* Left Identity Rail */}
            <div className="bg-[#F8FAFE] dark:bg-white/[0.025] border-b lg:border-b-0 lg:border-r border-[#00296b]/10 dark:border-white/10 p-7 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5 text-center lg:text-left">
                <div className="relative aspect-square w-48 sm:w-56 lg:w-full mx-auto rounded-2xl overflow-hidden border border-[#00296b]/12 dark:border-white/12 bg-white dark:bg-[#1a1d24] shadow-sm">
                  <Image
                    src="/team/cs-kavita-parmar.jpg"
                    alt="CS Kavita Parmar, Partner - Corporate Laws & Secretarial Services"
                    fill
                    sizes="260px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-bold text-[#00509d] dark:text-slate-400 uppercase tracking-[0.16em]">
                    Partner · Corporate Laws
                  </p>
                  <h3 className="font-bold text-2xl text-[#00296b] dark:text-white font-display leading-tight">
                    CS Kavita Parmar
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-slate-400 font-medium">
                    Associate Member, ICSI
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 divide-x divide-[#00296b]/10 dark:divide-white/10 py-3.5 border-y border-[#00296b]/10 dark:border-white/10 text-center lg:text-left">
                  <div className="pr-3">
                    <p className="text-lg font-bold font-display text-[#00296b] dark:text-white leading-none">15+</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">Years Exp.</p>
                  </div>
                  <div className="pl-4">
                    <p className="text-lg font-bold font-display text-[#00296b] dark:text-white leading-none">2010</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-slate-400">ICSI Batch</p>
                  </div>
                </div>
                <span className="inline-flex w-full justify-center items-center px-3 py-1.5 rounded-xl bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] text-[11px] font-bold tracking-wide">
                  Ex-PSU Head Company Secretary
                </span>
              </div>
            </div>

            {/* Right Editorial Bio + PSU Track Record + Practice Areas */}
            <div className="p-7 sm:p-10 lg:p-11 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="text-sm text-gray-600 dark:text-slate-300 leading-[1.75] space-y-3.5">
                  <p>
                    CS Kavita Parmar is an Associate Member of <strong className="text-[#00296b] dark:text-white">The Institute of Company Secretaries of India (ICSI)</strong>, qualified in 2010, with over 15 years of experience in corporate laws, secretarial practice, and governance. Prior to Deevars, she served as <strong className="text-[#00296b] dark:text-white">Head – Company Secretary</strong> across prestigious Central and State PSUs.
                  </p>
                  <p>
                    She possesses hands-on experience in <strong className="text-[#00296b] dark:text-white">IPO processes up to Draft Red Herring Prospectus (DRHP) filing with SEBI</strong>, Mergers &amp; Acquisitions (M&amp;A) due diligence, and direct liaison with Government Ministries, Ministry of Power, and the Comptroller &amp; Auditor General of India (CAG).
                  </p>
                </div>

                {/* Crisp 2×2 PSU Leadership Grid */}
                <div className="pt-1">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00509d] dark:text-slate-400 mb-3">
                    Prior PSU Leadership Roles
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {PSU_EXPERIENCE.map((item) => (
                      <div
                        key={item.org}
                        className="rounded-xl bg-[#F6F8FC] dark:bg-white/[0.03] border border-[#00296b]/10 dark:border-white/10 px-4 py-3 flex items-start gap-3"
                      >
                        <Building2 className="h-4 w-4 text-[#003f88] dark:text-slate-300 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-[#00296b] dark:text-white">{item.org}</p>
                          <p className="text-[11px] text-gray-500 dark:text-slate-400 leading-snug mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-[#00296b]/10 dark:border-white/10">
                <h4 className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00509d] dark:text-slate-400 mb-3.5">
                  Key Areas of Practice
                </h4>
                <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-[13px] text-gray-700 dark:text-slate-200">
                  {[
                    'Corporate Law Advisory under Companies Act 2013',
                    'IPO Advisory & SEBI Capital Market Compliance',
                    'Mergers & Acquisitions (M&A) Due Diligence',
                    'Board/General Meetings, Agendas & Minutes',
                    'ROC & XBRL Filings, Statutory Registers',
                    'Vigil Mechanism (Whistle Blower) Implementation',
                  ].map((skill) => (
                    <li key={skill} className="flex items-start gap-2.5">
                      <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-slate-300 shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          {/* SENIOR PROFESSIONAL TEAM */}
          <div className="space-y-6 pt-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#00296b]/12 dark:border-white/10">
              <h3 className="text-2xl font-bold text-[#00296b] dark:text-white font-display">
                Senior Professional Team
              </h3>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-slate-400">
                Audit, Tax &amp; Assurance Practice
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
              {[
                {
                  name: 'CA Himanshu Gupta',
                  role: 'FCA · 2011 Batch',
                  exp: '14 Yrs Exp.',
                  bio: 'Fellow member of ICAI with 14 years in assurance, audit, and tax. Handled internal audits of print media giants (Times of India, Business Standard), manufacturing (Jai Pee Group), and logistics (VRL Logistics).',
                  tags: ['Statutory & Bank Audits', 'ABC Certification', 'SOP Drafting', 'IFC'],
                  img: '/team/ca-himanshu-gupta.jpg',
                },
                {
                  name: 'CA Vikas Mittal',
                  role: 'ACA · 2015 Batch',
                  exp: '10 Yrs Exp.',
                  bio: 'Associate member of ICAI with a decade of expertise in accounting, taxation, and assurance. Conducted internal audits and physical stock verification of manufacturing units and service sectors.',
                  tags: ['Tax Audits', 'Bank Statutory Audits', 'Stock Audits', 'Incorporation'],
                  img: '/team/ca-vikas-mittal.jpg',
                },
              ].map((member) => (
                <article
                  key={member.name}
                  className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-[0_10px_30px_-22px_rgba(0,41,107,0.18)] transition-all"
                >
                  <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                    <div className="relative aspect-square w-24 sm:w-28 shrink-0 rounded-2xl overflow-hidden border border-[#00296b]/10 dark:border-white/10 bg-[#F6F8FC] dark:bg-[#1a1d24]">
                      <Image
                        src={member.img}
                        alt={member.name}
                        fill
                        sizes="112px"
                        className="object-cover object-top"
                      />
                    </div>
                    <div className="space-y-2 text-center sm:text-left min-w-0">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#00509d] dark:text-slate-400">
                          {member.role}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[10px] font-bold text-[#00296b] dark:text-slate-200">
                          {member.exp}
                        </span>
                      </div>
                      <h4 className="font-bold text-xl text-[#00296b] dark:text-white font-display leading-tight">
                        {member.name}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-gray-600 dark:text-slate-300 leading-relaxed">
                        {member.bio}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10 flex flex-wrap gap-1.5">
                    {member.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-md bg-[#F6F8FC] dark:bg-white/[0.04] border border-[#00296b]/10 dark:border-white/10 text-[11px] font-medium text-[#00296b] dark:text-slate-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. CORE VALUES: MISSION, VISION, BELIEFS, ETHICS ── */}
      <section className="bg-white dark:bg-[#0d0e11] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          {/* Split Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-3">
              <span className="section-label">Foundation</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                Our Core Values &amp;{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Guiding Philosophy
                </em>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-sm lg:text-right leading-relaxed">
              The four principles shaping every engagement, opinion, and long-term client relationship.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch">
            {[
              { ...VALUES[0], anchor: 'Integrity & Precision' },
              { ...VALUES[1], anchor: 'Single-Window Practice' },
              { ...VALUES[2], anchor: 'No Shortcuts' },
              { ...VALUES[3], anchor: 'ICAI Code of Conduct' },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <article
                  key={v.num}
                  className="group relative overflow-hidden rounded-2xl bg-[#F6F8FC] dark:bg-[#15171c] hover:bg-white dark:hover:bg-[#191c23] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_8px_24px_-20px_rgba(0,41,107,0.12)] hover:shadow-[0_22px_45px_-24px_rgba(0,41,107,0.26)] hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Animated top accent rule on hover */}
                  <span
                    className="pointer-events-none absolute top-0 left-0 h-[2.5px] w-0 group-hover:w-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-200 dark:to-transparent transition-all duration-500"
                    aria-hidden="true"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-7">
                      <span className="h-11 w-11 rounded-xl bg-white dark:bg-white/[0.08] border border-[#00296b]/12 dark:border-white/12 flex items-center justify-center text-[#00296b] dark:text-white group-hover:bg-[#00296b] group-hover:border-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:border-white dark:group-hover:text-[#00296b] transition-colors duration-300 shadow-xs">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-display text-2xl font-bold tracking-tight text-[#00296b]/15 dark:text-white/18 group-hover:text-[#00509d] dark:group-hover:text-slate-300 transition-colors tabular-nums">
                        {v.num}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold tracking-tight text-[#00296b] dark:text-white font-display mb-2.5">
                      {v.title}
                    </h3>
                    <p className="text-xs sm:text-[13.5px] text-gray-600 dark:text-slate-400 leading-relaxed">
                      {v.desc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-slate-400">
                      {v.anchor}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. SECTOR EXPERIENCE ── */}
      <section className="bg-[#F6F8FC] dark:bg-[#111318] py-16 lg:py-24 px-4 sm:px-6 border-b border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-12">
            <div className="max-w-2xl space-y-2.5">
              <span className="section-label">Multi-Industry Exposure</span>
              <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
                Sectors We{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                  Specialize In
                </em>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-sm md:text-right">
              Deep professional acumen across fast-growing startups and established traditional industries.
            </p>
          </div>

          <div className="rounded-3xl border border-[#00296b]/12 dark:border-white/10 bg-white dark:bg-[#15171c] overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {SECTORS.map((sec, i) => {
              const borders = [
                i > 0 ? 'border-t border-[#00296b]/10 dark:border-white/10' : '',
                i === 1 ? 'sm:border-t-0' : '',
                i >= 2 && i < 4 ? 'lg:border-t-0' : '',
                i % 2 === 1 ? 'sm:border-l sm:border-[#00296b]/10 dark:sm:border-white/10' : '',
                i % 4 !== 0 ? 'lg:border-l lg:border-[#00296b]/10 dark:lg:border-white/10' : 'lg:border-l-0',
              ].join(' ');
              return (
                <div
                  key={sec}
                  className={`group p-5 sm:p-6 flex items-center gap-4 hover:bg-[#F6F8FC] dark:hover:bg-white/[0.04] transition-colors ${borders}`}
                >
                  <SectorMiniVisual index={i} />
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold tracking-[0.14em] text-[#00509d]/75 dark:text-slate-500 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="block text-xs sm:text-[13.5px] font-semibold text-[#00296b] dark:text-slate-100 leading-snug mt-0.5">
                      {sec}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. FULL-WIDTH CLOSING CTA (MATCHES SERVICE PAGES) ── */}
      <section className="relative w-full overflow-hidden bg-[#040e23] text-white border-t border-white/10">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#00509d_0%,#003f88_22%,#00296b_45%,#051129_75%,#040e23_100%)] opacity-95 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center space-y-6">
          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-blue-100">
            Let&apos;s Talk
          </span>
          <h2 className="text-[26px] sm:text-[32px] lg:text-[36px] font-medium !text-white leading-[1.22] font-display tracking-[-0.018em]">
            Need assistance with{' '}
            <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-white via-blue-100 to-blue-200 bg-clip-text text-transparent pr-1">
              Audit, Assurance &amp; Internal Controls?
            </em>
          </h2>
          <p className="mx-auto max-w-xl text-sm sm:text-base text-blue-100/85 leading-relaxed">
            Share your requirement and our team will walk you through the applicable compliance steps and documentation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/contact?service=Audit%2C%20Assurance%20%26%20Internal%20Controls"
              style={{ backgroundColor: '#ffffff', color: '#00296b' }}
              className="group inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold shadow-lg hover:-translate-y-0.5 transition-all"
            >
              <span>Book a Consultation</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.05] hover:bg-white/12 px-6 py-3.5 text-sm font-semibold text-white transition-colors"
            >
              <span>View All Services</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
