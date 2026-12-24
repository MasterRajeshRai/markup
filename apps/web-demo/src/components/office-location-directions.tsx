'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  ExternalLink,
  Copy,
  Check,
  Train,
  Car,
  Plane,
  Building2,
  Clock,
  Landmark,
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

interface OfficeProfile {
  id: 'delhi' | 'faridabad';
  tabLabel: string;
  role: string;
  title: string;
  address: string;
  landmark: string;
  hours: string;
  hoursNote: string;
  mapTitle: string;
  mapSrc: string;
  directionsUrl: string;
  profileUrl?: string;
  transit: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    detail: string;
  }[];
}

const OFFICES: OfficeProfile[] = [
  {
    id: 'delhi',
    tabLabel: 'Delhi Head Office',
    role: 'Registered Head Office',
    title: 'Badarpur, New Delhi',
    address: DEEVARS_FIRM_INFO.registeredOffice,
    landmark: 'Near Badarpur Border & Mathura Road (NH-19)',
    hours: DEEVARS_FIRM_INFO.workingHours,
    hoursNote: 'Closed on Sundays & gazetted public holidays',
    mapTitle: 'Deepesh Varshney & Co. Delhi Head Office Map',
    mapSrc:
      'https://www.openstreetmap.org/export/embed.html?bbox=77.2915%2C28.4930%2C77.3115%2C28.5110&layer=mapnik&marker=28.5020%2C77.3015',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=Deepesh+Varshney+%26+Co.,+74,+Street+No.54,+H-2,+Block+E-3,+Molarband+Ext.,+Badarpur,+New+Delhi+110044',
    profileUrl: 'https://share.google/qQ8cmFZp2yqa795Q8',
    transit: [
      {
        icon: Train,
        label: 'Nearest Metro',
        value: 'Badarpur Border · ~5 mins',
        detail: 'Violet Line corridor; Tughlakabad station is ~7 mins away.',
      },
      {
        icon: Car,
        label: 'Road & Parking',
        value: 'Off Mathura Road (NH-19)',
        detail: 'Direct approach from Sarita Vihar, Mohan Cooperative & Okhla.',
      },
      {
        icon: Plane,
        label: 'Rail & Airport',
        value: '25 mins Rail · 40 mins IGI T3',
        detail: 'Hazrat Nizamuddin Station & Outer Ring Road expressway access.',
      },
    ],
  },
  {
    id: 'faridabad',
    tabLabel: 'Faridabad Branch',
    role: 'Haryana Branch Office',
    title: 'Sector 30–33, Faridabad',
    address: DEEVARS_FIRM_INFO.branchOfficeHaryana,
    landmark: 'Phase III, SLF Mall, Greater Faridabad',
    hours: DEEVARS_FIRM_INFO.workingHours,
    hoursNote: 'Prior appointment recommended before visiting',
    mapTitle: 'Deepesh Varshney & Co. Faridabad Branch Office Map',
    mapSrc:
      'https://www.openstreetmap.org/export/embed.html?bbox=77.3010%2C28.4310%2C77.3260%2C28.4520&layer=mapnik&marker=28.4415%2C77.3135',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=SLF+Mall,+Sector+30-33,+Faridabad,+Haryana+121003',
    transit: [
      {
        icon: Train,
        label: 'Nearest Metro',
        value: 'Mewala Maharajpur / Sec 28',
        detail: 'Convenient Violet Line access from Delhi & South Faridabad.',
      },
      {
        icon: Car,
        label: 'Highway Access',
        value: 'Delhi–Mathura Corridor',
        detail: 'Easy drive from Badarpur Border, NH-19 & Bypass Road.',
      },
      {
        icon: Building2,
        label: 'Practice Focus',
        value: 'Industrial & Corporate Desk',
        detail: 'Serving manufacturing, trading & SME clients in Faridabad.',
      },
    ],
  },
];

export function OfficeLocationDirections() {
  const [activeId, setActiveId] = useState<'delhi' | 'faridabad'>('delhi');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const office = OFFICES.find((o) => o.id === activeId) || OFFICES[0];

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `${DEEVARS_FIRM_INFO.fullName}\n${office.role}\n${office.address}`
      );
      setCopiedId(office.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section
      id="locations"
      className="relative py-16 sm:py-20 lg:py-24 bg-[#F6F8FC] dark:bg-[#0d0e11] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header + Segmented Office Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-200/90">
              Our Offices
            </p>
            <h2 className="text-[24px] sm:text-[29px] lg:text-[34px] font-semibold font-display text-[#00296b] dark:text-white tracking-[-0.018em] leading-[1.24]">
              Two Locations Across{' '}
              <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1">
                Delhi NCR
              </em>
            </h2>
          </div>

          {/* Office Switcher Tabs */}
          <div
            className="inline-flex p-1 rounded-xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-sm self-start md:self-auto"
            role="tablist"
            aria-label="Select office location"
          >
            {OFFICES.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveId(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                  }`}
                >
                  {item.id === 'delhi' ? (
                    <Landmark className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <Building2 className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>{item.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Map + Address Card */}
        <div className="rounded-[24px] overflow-hidden bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-[0_20px_55px_rgba(0,41,107,0.06)] dark:shadow-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Map Embed (7 cols) */}
            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[380px] bg-slate-100 dark:bg-[#0d0e11]">
              <iframe
                key={office.id}
                title={office.mapTitle}
                src={office.mapSrc}
                className="w-full h-full min-h-[300px] sm:min-h-[380px] border-0"
                loading="lazy"
              />
            </div>

            {/* Address & Actions Panel (5 cols) */}
            <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-7 border-t lg:border-t-0 lg:border-l border-[#00296b]/10 dark:border-white/10">
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#003f88] dark:text-blue-200/90">
                    {office.role} · FRN {DEEVARS_FIRM_INFO.frn}
                  </span>
                  <h3 className="text-2xl font-bold font-display text-[#00296b] dark:text-white tracking-tight">
                    {office.title}
                  </h3>
                </div>

                <div className="space-y-4 pt-5 border-t border-[#00296b]/10 dark:border-white/10">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[#003f88] dark:text-blue-300 shrink-0 mt-1" />
                    <div className="space-y-1">
                      <address className="not-italic text-sm font-medium text-[#00296b] dark:text-slate-100 leading-relaxed">
                        {office.address}
                      </address>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {office.landmark}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[#003f88] dark:text-blue-300 shrink-0 mt-1" />
                    <div className="space-y-0.5">
                      <p className="text-[13.5px] font-medium text-[#00296b] dark:text-slate-100">
                        {office.hours}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {office.hoursNote}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean Actions */}
              <div className="space-y-2.5 pt-5 border-t border-[#00296b]/10 dark:border-white/10">
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={office.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] text-xs font-bold transition-all shadow-sm"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Get Directions</span>
                  </a>

                  {office.profileUrl && (
                    <a
                      href={office.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F6F8FC] hover:bg-[#E8EFF7] dark:bg-[#0d0e11] dark:hover:bg-white/10 text-[#00296b] dark:text-white border border-[#00296b]/12 dark:border-white/12 text-xs font-semibold transition-all"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Google Profile</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white hover:bg-[#F6F8FC] dark:hover:bg-white/[0.05] border border-transparent hover:border-[#00296b]/10 dark:hover:border-white/10 transition-all cursor-pointer"
                >
                  {copiedId === office.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                        Address Copied
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Full Address</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Hairline Transit Strip Tailored to Active Office */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#00296b]/10 dark:divide-white/10 border-t border-[#00296b]/10 dark:border-white/10 bg-[#F6F8FC]/60 dark:bg-[#111318]">
            {office.transit.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="px-6 sm:px-7 py-5 flex items-start gap-3.5">
                  <div className="h-8 w-8 rounded-lg bg-white dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10 text-[#00296b] dark:text-blue-200 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                      {item.label}
                    </p>
                    <p className="text-xs sm:text-[13px] font-bold text-[#00296b] dark:text-white font-display">
                      {item.value}
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
