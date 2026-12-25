import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface Partner {
  role: string;
  pedigree: string;
  name: string;
  credentials: string;
  bio: string;
  img: string;
  alt: string;
}

const PARTNERS: Partner[] = [
  {
    role: 'Founder & Principal Partner',
    pedigree: 'Ex-PwC',
    name: 'CA Deepesh Varshney',
    credentials: 'FCA · B.Com (Hons) · MFC (AMU)',
    bio: '15+ years in statutory audits, Ind AS reporting, IFC controls, and Section 148 scrutiny defense.',
    img: '/team/ca-deepesh-varshney.jpg',
    alt: 'CA Deepesh Varshney, Founder & Principal Partner',
  },
  {
    role: 'Partner — Corporate Laws',
    pedigree: 'Ex-PSU Head',
    name: 'CS Kavita Parmar',
    credentials: 'Associate Member, ICSI',
    bio: '15+ years in secretarial compliance, SPICe+ incorporations, SEBI governance, and PSU restructurings.',
    img: '/team/cs-kavita-parmar.jpg',
    alt: 'CS Kavita Parmar, Partner – Corporate Laws',
  },
];

export function ExecutiveLeadershipShowcase() {
  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Compact Split Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-9">
        <div className="max-w-2xl">
          <span className="section-label">Partner Stewardship</span>
          <h2 className="mt-1.5 text-[24px] sm:text-[29px] lg:text-[34px] font-medium tracking-[-0.018em] leading-[1.24] text-[#00296b] dark:text-white font-display">
            Direct Senior Partner Leadership.{' '}
            <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
              Zero Delegation.
            </em>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-md lg:text-right leading-relaxed">
          Every mandate is led directly by our founding partners—Big-Four audit rigor paired with Central PSU corporate governance.
        </p>
      </div>

      {/* Compact Horizontal Dual Partner Cards — swipeable deck on mobile */}
      <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 gap-4 pb-2 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-2 md:gap-5 lg:gap-6 items-stretch">
        {PARTNERS.map((partner) => (
          <article
            key={partner.name}
            className="snap-start shrink-0 w-[86%] max-w-[360px] md:w-auto md:max-w-none group relative overflow-hidden rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25 p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 transition-all duration-300 shadow-[0_10px_30px_-22px_rgba(0,41,107,0.22)] hover:shadow-[0_18px_40px_-22px_rgba(0,41,107,0.3)]"
          >
            {/* Clean Square Portrait — natural proportions, zero overlays */}
            <div className="relative h-32 w-32 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-xl border border-[#00296b]/10 dark:border-white/10 bg-[#EDF2F8] dark:bg-[#1a1d24]">
              <Image
                src={partner.img}
                alt={partner.alt}
                fill
                sizes="144px"
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
              />
            </div>

            {/* Tight, Refined Bio */}
            <div className="flex-1 flex flex-col justify-between self-stretch min-w-0 text-center sm:text-left">
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#00509d] dark:text-slate-400">
                    {partner.role}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#00296b]/[0.06] dark:bg-white/[0.08] text-[10px] font-bold text-[#00296b] dark:text-slate-200">
                    {partner.pedigree}
                  </span>
                </div>

                <h3 className="mt-1.5 text-xl font-bold tracking-tight text-[#00296b] dark:text-white font-display leading-snug">
                  {partner.name}
                </h3>

                <p className="text-[11.5px] font-semibold text-gray-500 dark:text-slate-400 mt-0.5">
                  {partner.credentials}
                </p>

                <p className="mt-2.5 text-xs sm:text-[13px] text-gray-600 dark:text-slate-300 leading-relaxed">
                  {partner.bio}
                </p>
              </div>

              <div className="mt-3.5 pt-3 border-t border-[#00296b]/8 dark:border-white/8 flex items-center justify-center sm:justify-start">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#00296b] dark:text-white hover:text-[#00509d] dark:hover:text-blue-200 transition-colors group/link"
                >
                  <span>View Profile</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="md:hidden mt-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        Swipe left or right to meet both partners
      </p>
    </div>
  );
}
