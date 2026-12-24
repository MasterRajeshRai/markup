import React from 'react';
import Link from 'next/link';
import {
  Calculator, Receipt, BookOpen, Shield, Building2,
  Briefcase, Users, TrendingUp, Rocket, ArrowUpRight, Check,
} from 'lucide-react';
import { ServiceItem } from '@/lib/cms-client';
import { ServiceAnimatedVisual } from './service-animated-visual';

const ICON_MAP: Record<string, any> = {
  Calculator, Receipt, BookOpen, ShieldCheck: Shield, Shield,
  Building2, Briefcase, Users, TrendingUp, Rocket,
};

export function ServiceCard({
  service,
  variant = 'full',
}: {
  service: ServiceItem;
  variant?: 'full' | 'compact';
}) {
  const Icon = ICON_MAP[service.icon] || Briefcase;
  const href = `/services/${service.slug}`;

  return (
    <article className="relative rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/35 dark:hover:border-white/25 shadow-[0_10px_30px_-22px_rgba(0,41,107,0.2)] hover:shadow-[0_20px_42px_-22px_rgba(0,41,107,0.3)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col h-full group">
      {/* Animated SVG Visual */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[480/340] bg-[#f3f7fd] dark:bg-[#040e23] overflow-hidden"
      >
        <div className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]">
          <ServiceAnimatedVisual slug={service.slug} />
        </div>
        <span className="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-white/95 dark:bg-[#040e23]/75 backdrop-blur-md text-[#00296b] dark:text-white border border-[#00296b]/15 dark:border-white/15 shadow-xs">
          {service.category}
        </span>
      </Link>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-3">
          <span className="h-10 w-10 rounded-xl bg-[#00296b]/[0.06] dark:bg-white/[0.08] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-white shrink-0 group-hover:bg-[#00296b] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#00296b] transition-colors">
            <Icon className="h-4.5 w-4.5" />
          </span>
          <h3 className="text-lg font-bold text-[#00296b] dark:text-white transition-colors leading-snug font-display">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
              {service.title}
            </Link>
          </h3>
        </div>

        <p
          className={`text-xs sm:text-[13px] text-gray-600 dark:text-slate-400 leading-relaxed mt-3 ${
            variant === 'compact' ? 'line-clamp-2' : ''
          }`}
        >
          {service.shortDescription}
        </p>

        {variant === 'full' && service.keyDeliverables?.length > 0 && (
          <ul className="mt-4 pt-4 border-t border-[#00296b]/10 dark:border-white/10 space-y-2 text-xs text-gray-700 dark:text-slate-300">
            {service.keyDeliverables.slice(0, 3).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="h-3.5 w-3.5 text-[#003f88] dark:text-slate-300 shrink-0 mt-0.5 stroke-[2.5]" />
                <span className="line-clamp-1">{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5 border-t border-[#00296b]/8 dark:border-white/10 flex items-center justify-between relative z-10 mt-5">
          <span className="text-xs font-bold text-[#00296b] dark:text-white flex items-center gap-1 group-hover:text-[#00509d] dark:group-hover:text-blue-200 transition-colors">
            <span>Explore service</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="text-[11px] font-bold text-white bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:text-[#00296b] dark:hover:bg-blue-50 px-3.5 py-1.5 rounded-lg transition-colors relative z-20"
          >
            Enquire
          </Link>
        </div>
      </div>
    </article>
  );
}
