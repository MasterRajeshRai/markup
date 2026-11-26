import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calculator, Receipt, BookOpen, Shield, Building2,
  Briefcase, Users, TrendingUp, Rocket, ArrowRight, CheckCircle2,
} from 'lucide-react';
import { ServiceItem } from '@/lib/cms-client';
import { getServiceImage } from '@/lib/service-images';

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
  const image = getServiceImage(service.slug);
  const href = `/services/${service.slug}`;

  return (
    <article className="dv-card overflow-hidden flex flex-col h-full group">
      {/* Illustration */}
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] bg-purple-50 overflow-hidden">
        {image ? (
          <Image
            src={image}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#E8EFF7] to-purple-100">
            <Icon className="h-16 w-16 text-[#00296b]" strokeWidth={1.25} />
          </div>
        )}
        <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/95 text-[#00296b] border border-purple-100 shadow-sm">
          {service.category}
        </span>
      </Link>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#E8EFF7] border border-purple-100 flex items-center justify-center text-[#00296b] shrink-0 group-hover:bg-[#00296b] group-hover:text-white transition-all">
            <Icon className="h-5 w-5" />
          </div>
          <h3 className="text-lg font-bold text-[#00296b] group-hover:text-[#00296b] transition-colors leading-snug font-display">
            <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
              {service.title}
            </Link>
          </h3>
        </div>

        <p className={`text-sm text-gray-600 leading-relaxed mt-3 ${variant === 'compact' ? 'line-clamp-2' : ''}`}>
          {service.shortDescription}
        </p>

        {variant === 'full' && service.keyDeliverables?.length > 0 && (
          <ul className="mt-4 pt-4 border-t border-purple-50 space-y-2 text-xs text-gray-700">
            {service.keyDeliverables.slice(0, 3).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#003f88] shrink-0 mt-0.5" />
                <span className="line-clamp-1">{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between relative z-10">
          <span className="text-xs font-bold text-[#00296b] flex items-center gap-1.5 group-hover:text-[#003f88]">
            Explore service
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </span>
          <Link
            href={`/contact?service=${encodeURIComponent(service.title)}`}
            className="text-[11px] font-bold text-white bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#31098e] hover:to-[#352ea8] px-3.5 py-1.5 rounded-lg transition-all shadow-sm relative z-20"
          >
            Enquire
          </Link>
        </div>
      </div>
    </article>
  );
}
