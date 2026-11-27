'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin, Navigation, ExternalLink, Copy, Check,
  Train, Car, Plane, Building2, Phone, Clock,
  Compass, ShieldCheck, Star, Sparkles
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';

const GOOGLE_MAPS_SHARE_URL = 'https://share.google/qQ8cmFZp2yqa795Q8';
const GOOGLE_MAPS_DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Deepesh+Varshney+%26+Co.,+74,+Street+No.54,+H-2,+Block+E-3,+Molarband+Ext.,+Badarpur,+New+Delhi+110044';

export function OfficeLocationDirections() {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        `Deepesh Varshney & Co., Chartered Accountants\n${DEEVARS_FIRM_INFO.registeredOffice}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  return (
    <section className="relative py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-[#FFFFFF] via-[#F8F9FE] to-[#FFFFFF] dark:from-[#0d0e11] dark:via-[#15171c] dark:to-[#0d0e11] border-t border-purple-100/90 dark:border-purple-900/40 select-none overflow-hidden">
      {/* ── Ambient Background Glows ── */}
      <div
        className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-[#003f88]/8 via-[#4cc9f0]/6 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 -left-24 w-96 h-96 rounded-full bg-gradient-to-tr from-[#00296b]/8 via-purple-200/20 to-transparent blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* ── Section Header ── */}
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#003f88]/30 to-[#003f88]/50" />
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1 rounded-full bg-[#E8EFF7] dark:bg-purple-950/60 text-[#00296b] dark:text-[#4cc9f0] shadow-xs border border-[#003f88]/20 dark:border-purple-800/60">
              <Compass className="h-3.5 w-3.5 text-[#00296b]" />
              <span className="text-[10px] sm:text-[10.5px] font-bold tracking-wider uppercase">
                OFFICE LOCATION &amp; TRAVEL DIRECTIONS
              </span>
            </div>
            <span className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#003f88]/30 to-[#003f88]/50" />
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-bold tracking-tight leading-[1.18] font-display text-[#00296b] dark:text-white">
            Visit Our Delhi Head Office{' '}
            <span className="bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-[#4cc9f0] dark:via-[#60a5fa] dark:to-[#93c5fd] bg-clip-text text-transparent font-extrabold">
              With Ease.
            </span>
          </h2>

          <p className="text-gray-600 dark:text-purple-200/80 text-xs sm:text-[13.5px] max-w-2xl mx-auto leading-relaxed font-normal">
            Conveniently situated on the South Delhi–Faridabad corridor right off Mathura Road (NH-19), with rapid connectivity to the Delhi Metro Violet Line.
          </p>

          <div className="w-12 h-1 bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#4cc9f0] rounded-full mx-auto mt-2 shadow-xs" />
        </div>

        {/* ── Interactive Map Box with Overlaid Action Card ── */}
        <div className="relative rounded-[2rem] bg-white dark:bg-[#15171c] border border-[#00296b]/15 dark:border-purple-900/40 shadow-[0_16px_50px_rgba(0, 41, 107, 0.08)] overflow-hidden">
          {/* Top Info Bar */}
          <div className="px-5 py-3.5 bg-gradient-to-r from-[#001f52] via-[#00296b] to-[#003f88] text-white flex flex-wrap items-center justify-between gap-3 text-xs border-b border-blue-900/40">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#4cc9f0] shrink-0" />
              <span className="font-semibold text-white/95 truncate">
                {DEEVARS_FIRM_INFO.name} — {DEEVARS_FIRM_INFO.registeredOffice}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-sm text-yellow-300 font-bold text-[11px]">
                <Star className="h-3 w-3 fill-yellow-300 text-yellow-300" /> 5.0 Google Verified
              </span>
              <span className="text-purple-200 hidden sm:inline">|</span>
              <span className="text-white/80 hidden sm:inline text-[11.5px]">Mon–Sat: 9:30 AM – 6:30 PM</span>
            </div>
          </div>

          {/* Interactive Map Iframe Container */}
          <div className="relative w-full h-[24rem] sm:h-[28rem] lg:h-[32rem] bg-purple-50 dark:bg-[#0d0e11]">
            <iframe
              title="Deepesh Varshney & Co. Delhi Office Location Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=77.2915%2C28.4930%2C77.3115%2C28.5110&layer=mapnik&marker=28.5020%2C77.3015"
              className="w-full h-full border-0"
              loading="lazy"
            />

            {/* Floating Luxury Glass Action Card (Bottom-Left / Top-Left) */}
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md bg-white/95 dark:bg-[#15171c]/95 backdrop-blur-xl p-5 sm:p-6 rounded-2xl shadow-2xl border border-purple-200/80 dark:border-purple-800/60 space-y-3.5 z-10">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] text-[10px] font-bold uppercase tracking-wider mb-1">
                    <ShieldCheck className="h-3 w-3 text-[#00296b]" />
                    <span>Registered Practice Office</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#00296b] dark:text-white font-display">
                    {DEEVARS_FIRM_INFO.name}
                  </h3>
                  <p className="text-[11.5px] text-gray-500 font-medium">
                    Chartered Accountants • FRN: {DEEVARS_FIRM_INFO.frn}
                  </p>
                </div>

                <a
                  href={GOOGLE_MAPS_SHARE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00296b] dark:text-[#4cc9f0] hover:bg-[#00296b] hover:text-white transition-colors shrink-0 shadow-2xs"
                  title="Open in Google Maps"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="space-y-1 text-xs text-gray-700">
                <p className="font-medium leading-relaxed">
                  {DEEVARS_FIRM_INFO.registeredOffice}
                </p>
                <p className="text-[11px] text-gray-500">
                  Landmark: Near Badarpur Border &amp; Mathura Road (NH-19)
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                {/* 1. Turn-by-turn driving directions in Google Maps */}
                <a
                  href={GOOGLE_MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#00296b] to-[#003f88] hover:from-[#003f88] hover:to-[#00509d] text-white text-xs font-bold transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Get Directions</span>
                </a>

                {/* 2. Official Google Maps Profile Link */}
                <a
                  href={GOOGLE_MAPS_SHARE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-purple-50 text-[#00296b] border border-purple-200 text-xs font-semibold transition-all shadow-2xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Google Profile</span>
                </a>

                {/* 3. Copy Address Button */}
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-purple-50 hover:bg-purple-100 text-gray-700 text-xs font-medium transition-all"
                  title="Copy full address to clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-gray-600" />
                      <span>Copy Address</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 4-Pillar Detailed Transit & Commute Guide ("How to Reach Us") ── */}
        <div className="space-y-4">
          <div className="text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold text-[#00296b] dark:text-white font-display">
              Commute &amp; Accessibility Guide
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">
              Clear transit routes whether arriving by Delhi Metro, private cab, or national highways.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Pillar 1: Metro */}
            <div className="dv-card p-5 rounded-2xl bg-white border border-[#00296b]/10 hover:border-[#003f88]/35 hover:-translate-y-1 transition-all duration-300 space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#E8EFF7] text-[#00296b] flex items-center justify-center shadow-xs">
                <Train className="h-4.5 w-4.5" />
              </div>
              <h4 className="font-bold text-sm text-[#00296b] dark:text-white">By Delhi Metro (Violet Line)</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                <strong className="text-[#00296b]">Badarpur Border Metro Station</strong> (~5 mins / 1.2 km) or <strong className="text-[#00296b]">Tughlakabad Metro</strong> (~7 mins).
              </p>
              <p className="text-[11px] text-gray-500 pt-1 border-t border-purple-50">
                Direct trains from Kashmere Gate, Central Secretariat, Kalkaji Mandir, and Faridabad Escorts Mujesar.
              </p>
            </div>

            {/* Pillar 2: Highway & Road */}
            <div className="dv-card p-5 rounded-2xl bg-white border border-[#00296b]/10 hover:border-[#003f88]/35 hover:-translate-y-1 transition-all duration-300 space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#003f88] dark:text-[#60a5fa] flex items-center justify-center shadow-xs">
                <Car className="h-4.5 w-4.5" />
              </div>
              <h4 className="font-bold text-sm text-[#00296b] dark:text-white">By Car / Cab (NH-19)</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Located right off <strong className="text-[#00296b]">Mathura Road (NH-19)</strong>. Smooth approach from Sarita Vihar, Mohan Cooperative, and Okhla.
              </p>
              <p className="text-[11px] text-gray-500 pt-1 border-t border-purple-50">
                Visitor parking and easy drop-off points available. Search &quot;Deepesh Varshney &amp; Co.&quot; on Uber or Google Maps.
              </p>
            </div>

            {/* Pillar 3: Railway & Airport */}
            <div className="dv-card p-5 rounded-2xl bg-white border border-[#00296b]/10 hover:border-[#003f88]/35 hover:-translate-y-1 transition-all duration-300 space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-[#E8EFF7] dark:bg-[#1a1d24] text-[#00509d] dark:text-[#93c5fd] flex items-center justify-center shadow-xs">
                <Plane className="h-4.5 w-4.5" />
              </div>
              <h4 className="font-bold text-sm text-[#00296b] dark:text-white">From Stations &amp; Airport</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                ~25 mins from <strong className="text-[#00296b]">Hazrat Nizamuddin Railway Station</strong>. ~40 mins from <strong className="text-[#00296b]">IGI Airport (T3)</strong> via Outer Ring Road.
              </p>
              <p className="text-[11px] text-gray-500 pt-1 border-t border-purple-50">
                Convenient expressway links make it ideal for interstate clients visiting Delhi NCR.
              </p>
            </div>

            {/* Pillar 4: Haryana Branch */}
            <div className="dv-card p-5 rounded-2xl bg-white border border-[#00296b]/10 hover:border-[#003f88]/35 hover:-translate-y-1 transition-all duration-300 space-y-2.5">
              <div className="h-9 w-9 rounded-xl bg-purple-50 text-[#00296b] flex items-center justify-center shadow-xs">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <h4 className="font-bold text-sm text-[#00296b] dark:text-white">Haryana Branch Office</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                <strong className="text-[#00296b]">SLF Mall, Sector 30-33, Faridabad</strong> — catering to manufacturing and corporate clients in Greater Faridabad.
              </p>
              <p className="text-[11px] text-gray-500 pt-1 border-t border-purple-50">
                Nearest Metro: Mewala Maharajpur or Sector 28. Prior appointment recommended.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
