import React from 'react';
import Link from 'next/link';
import {
  User,
  Store,
  Rocket,
  Building2,
  ArrowUpRight,
} from 'lucide-react';

interface ClientProfile {
  num: string;
  title: string;
  desc: string;
  href: string;
  icon: React.ElementType;
}

const PROFILES: ClientProfile[] = [
  {
    num: '01',
    title: 'Individuals & HNIs',
    desc: 'Salaried professionals, consultants, and investors seeking clear personal tax discipline.',
    href: '/services/income-tax-advisory',
    icon: User,
  },
  {
    num: '02',
    title: 'Traders & MSMEs',
    desc: 'Proprietorships, partnerships, and family firms focused on smooth, penalty-free operations.',
    href: '/services/gst-compliance',
    icon: Store,
  },
  {
    num: '03',
    title: 'Startups & Growth',
    desc: 'New and scaling ventures building investor-ready foundations from day one.',
    href: '/services/startup-sme-support',
    icon: Rocket,
  },
  {
    num: '04',
    title: 'Corporates & Boards',
    desc: 'Established companies requiring independent assurance and disciplined governance.',
    href: '/services/audit-assurance',
    icon: Building2,
  },
];

export function WhoWeServeShowcase() {
  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Compact Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
        <div>
          <span className="section-label">Who We Serve</span>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#00296b] dark:text-white font-display">
            Built for Every Stage of Your Journey
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 max-w-md md:text-right leading-relaxed">
          Dedicated partner-led teams aligned to your scale—from personal affairs to corporate boards.
        </p>
      </div>

      {/* Swipeable Strip on Mobile / 4-Column Hairline Strip on Desktop */}
      <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 gap-3.5 pb-2 sm:mx-0 sm:px-0 sm:pb-0 sm:gap-0 sm:border-y sm:border-[#00296b]/12 dark:sm:border-white/10 sm:grid sm:grid-cols-2 lg:grid-cols-4">
        {PROFILES.map((profile, idx) => {
          const Icon = profile.icon;
          const dividers = [
            idx > 0 ? 'sm:border-t sm:border-[#00296b]/12 dark:sm:border-white/10' : '',
            idx === 1 ? 'sm:border-t-0' : '',
            idx >= 2 ? 'lg:border-t-0' : '',
            idx % 2 === 1 ? 'sm:border-l sm:border-[#00296b]/12 dark:sm:border-white/10' : '',
            idx > 0 ? 'lg:border-l lg:border-[#00296b]/12 dark:lg:border-white/10' : '',
          ].join(' ');

          return (
            <Link
              key={profile.num}
              href={profile.href}
              className={`snap-start shrink-0 w-[80%] max-w-[290px] sm:w-auto sm:max-w-none rounded-2xl sm:rounded-none border border-[#00296b]/12 dark:border-white/10 sm:border-0 bg-[#F8FAFD] dark:bg-[#15171c] sm:bg-transparent dark:sm:bg-transparent group relative flex flex-col justify-between py-6 px-5 sm:py-8 sm:px-6 transition-colors duration-300 hover:bg-[#00296b]/[0.025] dark:hover:bg-white/[0.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#003f88] dark:focus-visible:ring-white ${dividers}`}
            >
              {/* Subtle top hover accent */}
              <span
                className="absolute top-0 left-0 h-[2px] w-0 group-hover:w-full bg-[#00296b] dark:bg-white transition-all duration-300"
                aria-hidden="true"
              />

              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <span className="h-9 w-9 rounded-full border border-[#00296b]/12 dark:border-white/12 flex items-center justify-center text-[#00296b] dark:text-slate-200 group-hover:bg-[#00296b] group-hover:border-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:border-white dark:group-hover:text-[#00296b] transition-colors duration-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-bold tracking-[0.14em] text-[#00509d] dark:text-slate-500 tabular-nums">
                      {profile.num}
                    </span>
                  </div>

                  <ArrowUpRight className="h-4 w-4 text-gray-300 dark:text-slate-600 group-hover:text-[#00296b] dark:group-hover:text-white group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-300" />
                </div>

                <h3 className="text-base sm:text-[17px] font-bold tracking-tight text-[#00296b] dark:text-white font-display">
                  {profile.title}
                </h3>
                <p className="mt-2 text-xs sm:text-[13px] text-gray-600 dark:text-slate-400 leading-relaxed">
                  {profile.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="sm:hidden mt-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        Swipe to browse client profiles →
      </p>
    </div>
  );
}
