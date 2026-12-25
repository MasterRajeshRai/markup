'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
}

export function ServiceAnchorNav({
  items,
  enquiryHref,
}: {
  items: NavItem[];
  enquiryHref: string;
}) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => !!el);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [items]);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-[4.75rem] z-40 bg-white/95 dark:bg-[#0d0e11]/95 backdrop-blur-md border-b border-[#00296b]/10 dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 h-14">
        {/* Segmented pill tabs */}
        <ul className="flex items-center gap-1 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 py-1 min-w-0">
          {items.map((n) => {
            const isActive = activeId === n.id;
            return (
              <li key={n.id} className="shrink-0 snap-start">
                <a
                  href={`#${n.id}`}
                  onClick={() => setActiveId(n.id)}
                  className={`relative inline-flex items-center px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b] shadow-xs'
                      : 'text-gray-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white hover:bg-[#00296b]/[0.05] dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right Action */}
        <Link
          href={enquiryHref}
          className="group hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:text-white dark:hover:text-[#00296b] bg-[#00296b]/[0.06] hover:bg-[#00296b] dark:bg-white/10 dark:hover:bg-white border border-[#00296b]/15 dark:border-white/15 px-4 py-2 rounded-full whitespace-nowrap transition-all"
        >
          <span>Enquire</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Subtle reading progress hairline */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-blue-200 dark:to-white transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </nav>
  );
}
