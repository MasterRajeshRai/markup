import React from 'react';
import Link from 'next/link';
import {
  Calculator,
  Receipt,
  BookOpen,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { ServiceItem } from '@/lib/cms-client';

const ICON_MAP: Record<string, any> = {
  Calculator,
  Receipt,
  BookOpen,
  ShieldCheck: Shield,
  Shield,
  Building2,
  Briefcase,
  Users,
  TrendingUp,
  Rocket,
};

export function ServiceCard({ service }: { service: ServiceItem }) {
  const Icon = ICON_MAP[service.icon] || Briefcase;

  return (
    <div className="deevars-card p-6 rounded-2xl flex flex-col justify-between group h-full">
      <div className="space-y-4">
        {/* Top Header & Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="h-12 w-12 rounded-xl bg-amber-400/10 border border-amber-400/25 flex items-center justify-center text-amber-400 group-hover:scale-105 group-hover:bg-amber-400/15 group-hover:border-amber-400/50 transition-all shadow-md shadow-black/40">
            <Icon className="h-6 w-6" />
          </div>
          <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            {service.category}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white group-hover:text-amber-300 transition-colors leading-snug">
          <Link href={`/services/${service.slug}`} className="focus:outline-none">
            {service.title}
          </Link>
        </h3>

        {/* Short Description */}
        <p className="text-sm text-slate-400 leading-relaxed">
          {service.shortDescription}
        </p>

        {/* Key Deliverables Highlights */}
        {service.keyDeliverables && service.keyDeliverables.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80 space-y-2">
            <span className="text-[11px] font-mono font-semibold uppercase text-slate-400 tracking-wider block">
              Key Deliverables:
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {service.keyDeliverables.slice(0, 3).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Footer Link & Action */}
      <div className="pt-6 mt-4 border-t border-slate-800/80 flex items-center justify-between">
        <Link
          href={`/services/${service.slug}`}
          className="text-xs font-bold text-amber-400 group-hover:text-amber-300 flex items-center gap-1.5 transition-colors"
        >
          <span>Explore Practice Details</span>
          <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
        </Link>
        <Link
          href={`/contact?service=${encodeURIComponent(service.title)}`}
          className="text-[11px] font-semibold text-slate-400 hover:text-white px-2.5 py-1 rounded-lg border border-slate-800 hover:border-slate-600 transition-colors"
        >
          Enquire
        </Link>
      </div>
    </div>
  );
}
