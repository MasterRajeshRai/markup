'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CalendarClock,
  Receipt,
  Landmark,
  Calculator,
  FileText,
  Building2,
  ArrowRight,
  Info,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { ComplianceCategory, ComplianceDueDate } from '@/lib/compliance-calendar';

const FILTERS: ('All' | ComplianceCategory)[] = [
  'All',
  'GST',
  'TDS',
  'Advance Tax',
  'Income Tax',
  'ROC',
];

const CATEGORY_ICON: Record<ComplianceCategory, React.ElementType> = {
  GST: Receipt,
  TDS: Landmark,
  'Advance Tax': Calculator,
  'Income Tax': FileText,
  ROC: Building2,
};

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function parts(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return {
    day: d,
    monthIndex: m - 1,
    month: MONTH_SHORT[m - 1],
    monthFull: MONTH_FULL[m - 1],
    year: y,
    weekday: WEEKDAY[dt.getUTCDay()],
  };
}

function daysLabel(n: number) {
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  return `${n} days left`;
}

/** Build calendar grid cells (leading nulls + 1..daysInMonth) for (year, monthIndex). */
function buildMonthGrid(year: number, monthIndex: number): (number | null)[] {
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: (number | null)[] = Array(firstWeekday).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  return cells;
}

export function ComplianceCalendarShowcase({ items }: { items: ComplianceDueDate[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const calTouchX = useRef<number | null>(null);
  const calTouchY = useRef<number | null>(null);
  const listTrackRef = useRef<HTMLUListElement>(null);

  const filtered = useMemo(
    () => (filter === 'All' ? items : items.filter((i) => i.category === filter)).slice(0, 6),
    [items, filter],
  );

  // Keep calendar synced to the active filter & user selection
  const activeIdx = useMemo(() => {
    const idx = filtered.findIndex((i) => i.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedId]);

  const active = filtered[activeIdx] ?? items[0];
  const activeParts = active ? parts(active.date) : null;
  const ActiveIcon = active ? CATEGORY_ICON[active.category] : CalendarClock;

  // Keep active mobile deadline card scrolled into view when flipping calendar
  useEffect(() => {
    const track = listTrackRef.current;
    if (!track || window.innerWidth >= 1024 || !active) return;
    const target = track.querySelector(`[data-cal-id="${active.id}"]`) as HTMLElement | null;
    if (!target) return;
    const left = target.offsetLeft - track.offsetLeft - 8;
    track.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active]);

  // Map day-of-month -> first matching due date item inside the active month
  const monthDueMap = useMemo(() => {
    const map = new Map<number, ComplianceDueDate>();
    if (!activeParts) return map;
    for (const item of items) {
      const p = parts(item.date);
      if (p.year === activeParts.year && p.monthIndex === activeParts.monthIndex) {
        if (!map.has(p.day)) map.set(p.day, item);
      }
    }
    return map;
  }, [items, activeParts]);

  const monthCells = useMemo(
    () => (activeParts ? buildMonthGrid(activeParts.year, activeParts.monthIndex) : []),
    [activeParts],
  );

  // Countdown bar fill over a 30-day lookahead window
  const urgencyPct = active ? Math.max(8, Math.min(100, ((30 - active.daysLeft) / 30) * 100)) : 0;

  const stepCalendar = (dir: -1 | 1) => {
    if (filtered.length <= 1) return;
    const nextIdx = (activeIdx + dir + filtered.length) % filtered.length;
    setSelectedId(filtered[nextIdx].id);
  };

  const handleSelectFilter = (nextFilter: (typeof FILTERS)[number]) => {
    setFilter(nextFilter);
    const nextList = nextFilter === 'All' ? items : items.filter((i) => i.category === nextFilter);
    setSelectedId(nextList[0]?.id ?? null);
  };

  const handleCalendarDayClick = (item: ComplianceDueDate) => {
    // If clicking a date outside current category filter, reset to All so both sides stay synced
    if (!filtered.some((i) => i.id === item.id)) {
      setFilter('All');
    }
    setSelectedId(item.id);
  };

  return (
    <div className="relative max-w-7xl mx-auto w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-6 mb-8 lg:mb-10 min-w-0">
        <div className="max-w-2xl min-w-0">
          <span className="section-label">Compliance Calendar</span>
          <h2 className="heading-lg mt-1 font-display text-[#00296b] dark:text-white">
            Upcoming Statutory Due Dates
          </h2>
          <p className="mt-3 text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
            Key GST, TDS, advance tax, income tax and ROC deadlines for the months ahead — swipe or tap any date to flip the calendar.
          </p>
        </div>

        {/* Filter tabs — swipeable single row on mobile */}
        <div role="tablist" aria-label="Filter due dates by category" className="flex flex-nowrap sm:flex-wrap gap-2 w-full lg:w-auto min-w-0 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {FILTERS.map((f) => {
            const isActive = f === filter;
            return (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectFilter(f)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  isActive
                    ? 'bg-[#00296b] text-white border-[#00296b] dark:bg-white dark:text-[#00296b] dark:border-white shadow-md'
                    : 'bg-white/70 text-[#00296b] border-[#00296b]/15 hover:border-[#00296b]/40 dark:bg-white/5 dark:text-slate-300 dark:border-white/10 dark:hover:border-white/30'
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch w-full min-w-0">
        {/* ── LEFT: ANIMATED INTERACTIVE DESK CALENDAR ── */}
        {active && activeParts && (
          <div className="relative lg:col-span-5 flex flex-col w-full min-w-0 pb-3 lg:pb-0">
            {/* Subtle stacked paper-sheet depth layers behind calendar */}
            <div
              className="absolute inset-x-5 -bottom-2 top-8 rounded-3xl bg-[#00296b]/[0.06] border border-[#00296b]/[0.08] dark:bg-white/10 dark:border-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute inset-x-2.5 -bottom-1 top-4 rounded-3xl bg-[#00296b]/[0.1] border border-[#00296b]/[0.1] dark:bg-white/15 dark:border-transparent pointer-events-none"
              aria-hidden="true"
            />

            {/* Flipping Calendar Sheet (Light mode crisp white/slate, Dark mode signature blue) */}
            <div
              onTouchStart={(e) => {
                calTouchX.current = e.touches[0]?.clientX ?? null;
                calTouchY.current = e.touches[0]?.clientY ?? null;
              }}
              onTouchEnd={(e) => {
                if (calTouchX.current === null || calTouchY.current === null) return;
                const dx = (e.changedTouches[0]?.clientX ?? calTouchX.current) - calTouchX.current;
                const dy = (e.changedTouches[0]?.clientY ?? calTouchY.current) - calTouchY.current;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  stepCalendar(dx < 0 ? 1 : -1);
                }
                calTouchX.current = null;
                calTouchY.current = null;
              }}
              className="relative z-10 flex-1 flex flex-col overflow-hidden rounded-3xl text-[#00296b] dark:text-white bg-gradient-to-br from-[#FFFFFF] via-[#F6F8FC] to-[#E8EFF7] dark:from-[#003f88] dark:via-[#00296b] dark:to-[#051129] shadow-[0_26px_65px_-28px_rgba(0,41,107,0.22)] dark:shadow-[0_26px_65px_-22px_rgba(0,41,107,0.62)] border border-[#00296b]/15 dark:border-white/15 transition-transform duration-300 hover:-translate-y-0.5"
            >
              {/* Binding Rings nestled cleanly along top header */}
              <div
                className="relative z-20 flex justify-around px-10 sm:px-14 pt-3.5 pb-1 pointer-events-none"
                aria-hidden="true"
              >
                {[0, 1, 2, 3].map((r) => (
                  <span key={r} className="flex flex-col items-center">
                    <span className="h-3.5 w-2.5 rounded-full bg-gradient-to-b from-[#00509d] via-[#003f88] to-[#00296b] dark:from-slate-100 dark:via-white dark:to-slate-400 shadow-sm" />
                    <span className="h-2.5 w-2.5 -mt-1 rounded-full bg-[#E8EFF7] dark:bg-[#040e23]/70 ring-1 ring-[#00296b]/20 dark:ring-white/25" />
                  </span>
                ))}
              </div>
              {/* Slow ambient diagonal sheen */}
              <div
                className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 bg-gradient-to-r from-transparent via-[#003f88]/[0.045] dark:via-white/[0.08] to-transparent anim-cal-sheen"
                aria-hidden="true"
              />
              {/* Slow subtle orbit ring */}
              <div
                className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full border border-dashed border-[#00296b]/12 dark:border-white/15"
                style={{ animation: 'orbit-cw 48s linear infinite' }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full border border-[#00296b]/[0.08] dark:border-white/10"
                aria-hidden="true"
              />

              {/* Top Tear-Bar Controls */}
              <div className="relative flex items-center justify-between px-6 pt-2 pb-3 border-b border-[#00296b]/10 dark:border-white/10">
                <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#003f88] dark:text-blue-100">
                  <CalendarClock className="h-3.5 w-3.5" />
                  <span>{activeIdx === 0 ? 'Next Deadline' : `Deadline ${activeIdx + 1} of ${filtered.length}`}</span>
                </div>

                {filtered.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepCalendar(-1)}
                      aria-label="Previous deadline"
                      className="h-7 w-7 rounded-full bg-[#00296b]/[0.07] hover:bg-[#00296b]/[0.14] text-[#00296b] dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCalendar(1)}
                      aria-label="Next deadline"
                      className="h-7 w-7 rounded-full bg-[#00296b]/[0.07] hover:bg-[#00296b]/[0.14] text-[#00296b] dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Animated Flip Content */}
              <div key={active.id} className="relative flex-1 flex flex-col justify-between anim-cal-flip p-5 sm:p-7 gap-4 sm:gap-5 min-w-0">
                <div className="space-y-4 sm:space-y-5 min-w-0">
                  {/* Giant Date Display */}
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex items-end gap-3 sm:gap-4 min-w-0">
                    <span className="text-5xl sm:text-7xl font-bold leading-none font-display tracking-tight tabular-nums text-[#00296b] dark:text-white drop-shadow-sm">
                      {String(activeParts.day).padStart(2, '0')}
                    </span>
                    <div className="pb-1 min-w-0">
                      <p className="text-base sm:text-xl font-bold leading-tight text-[#00296b] dark:text-white whitespace-nowrap">
                        {activeParts.month} {activeParts.year}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-blue-100/80">{activeParts.weekday}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00296b] text-white dark:bg-white px-2.5 sm:px-3 py-1 text-[10.5px] sm:text-[11px] font-bold dark:text-[#00296b] shadow-sm shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-200 dark:bg-[#00296b] animate-pulse" />
                    {daysLabel(active.daysLeft)}
                  </span>
                </div>

                {/* Filing Info */}
                <div className="pt-4 border-t border-[#00296b]/12 dark:border-white/15 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 rounded-lg bg-[#00296b]/[0.08] text-[#00296b] dark:bg-white/15 dark:text-white flex items-center justify-center">
                      <ActiveIcon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#003f88] dark:text-blue-100">
                      {active.category}
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-bold leading-snug text-[#00296b] dark:text-white">{active.title}</p>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-blue-100/80">{active.period}</p>
                  <p className="text-[11px] text-slate-500 dark:text-blue-100/60">{active.appliesTo}</p>
                </div>

                  {/* Proximity Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-blue-100/70">
                      <span>30-Day Window</span>
                      <span>{active.daysLeft <= 7 ? 'Approaching' : 'Scheduled'}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#00296b]/10 dark:bg-white/15 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#00509d] to-[#00296b] dark:from-blue-200 dark:to-white anim-cal-bar"
                        style={{ width: `${urgencyPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Interactive Mini Month Grid */}
                <div className="rounded-2xl bg-white/90 dark:!bg-[#040e23]/35 border border-[#00296b]/12 dark:border-white/10 shadow-sm dark:shadow-none p-3 sm:p-3.5 w-full min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#00296b] dark:text-blue-100">
                      {activeParts.monthFull} {activeParts.year}
                    </p>
                    <span className="text-[9.5px] text-slate-500 dark:text-blue-100/65">
                      {monthDueMap.size} {monthDueMap.size === 1 ? 'due date' : 'due dates'}
                    </span>
                  </div>

                  <div
                    className="grid grid-cols-7 gap-1 text-center"
                    style={{ gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}
                  >
                    {WEEKDAY_INITIALS.map((wd, i) => (
                      <span
                        key={`${wd}-${i}`}
                        className="text-[9.5px] font-semibold text-slate-400 dark:text-blue-200/55 pb-1"
                      >
                        {wd}
                      </span>
                    ))}

                    {monthCells.map((day, i) => {
                      if (day === null) return <span key={`empty-${i}`} />;
                      const isSelected = day === activeParts.day;
                      const dueItem = monthDueMap.get(day);

                      if (dueItem) {
                        return (
                          <button
                            key={`d-${day}`}
                            type="button"
                            onClick={() => handleCalendarDayClick(dueItem)}
                            title={`${dueItem.title} (${day} ${activeParts.month})`}
                            className={`relative mx-auto h-7 w-7 rounded-full text-[11px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b] anim-cal-day-pulse scale-105'
                                : 'bg-[#E8EFF7] text-[#00296b] hover:bg-[#d5e3f2] dark:bg-white/15 dark:text-white dark:hover:bg-white/30'
                            }`}
                          >
                            {day}
                            {!isSelected && (
                              <span
                                className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-[#003f88] dark:bg-blue-200"
                                aria-hidden="true"
                              />
                            )}
                          </button>
                        );
                      }

                      return (
                        <span
                          key={`d-${day}`}
                          className="mx-auto h-7 w-7 rounded-full text-[11px] text-slate-400 dark:text-blue-100/45 flex items-center justify-center tabular-nums"
                        >
                          {day}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── RIGHT: INTERACTIVE UPCOMING LIST (Swipeable cards on mobile) ── */}
        <div className="lg:col-span-7 flex flex-col w-full min-w-0 lg:rounded-3xl lg:border lg:border-[#00296b]/10 dark:lg:border-white/10 lg:bg-white dark:lg:bg-[#15171c] lg:shadow-sm lg:overflow-hidden">
          <ul
            ref={listTrackRef}
            className="flex-1 flex flex-row lg:flex-col w-full min-w-0 overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3 pb-2 lg:gap-0 lg:pb-0 lg:overflow-visible lg:divide-y lg:divide-[#00296b]/[0.07] dark:lg:divide-white/[0.06]"
          >
            {filtered.length === 0 && (
              <li className="flex-1 flex items-center justify-center p-8 text-center text-sm text-gray-500 dark:text-slate-400">
                No upcoming dates in this category.
              </li>
            )}
            {filtered.map((item) => {
              const p = parts(item.date);
              const Icon = CATEGORY_ICON[item.category];
              const urgent = item.daysLeft <= 7;
              const isSelected = active?.id === item.id;
              return (
                <li key={item.id} data-cal-id={item.id} className="snap-start shrink-0 w-[82%] max-w-[300px] lg:w-full lg:max-w-none lg:flex-1 flex min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full h-full text-left flex items-center gap-3.5 sm:gap-5 px-4 py-4 sm:px-6 rounded-2xl lg:rounded-none border lg:border-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#003f88] dark:focus-visible:ring-white ${
                      isSelected
                        ? 'bg-[#00296b]/[0.06] border-[#00296b]/30 dark:bg-white/[0.08] dark:border-white/25 lg:bg-[#00296b]/[0.045] dark:lg:bg-white/[0.05]'
                        : 'bg-white border-[#00296b]/12 dark:bg-[#15171c] dark:border-white/10 lg:bg-transparent dark:lg:bg-transparent hover:bg-[#00296b]/[0.02] dark:hover:bg-white/[0.025]'
                    }`}
                  >
                    <div
                      className={`shrink-0 w-14 text-center rounded-xl border py-2 transition-colors ${
                        isSelected
                          ? 'bg-[#00296b] border-[#00296b] text-white dark:bg-white dark:border-white dark:text-[#00296b]'
                          : 'border-[#00296b]/10 dark:border-white/10 bg-[#F4F7FC] dark:bg-white/5 text-[#00296b] dark:text-white'
                      }`}
                    >
                      <p
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          isSelected
                            ? 'text-blue-200 dark:text-[#00509d]'
                            : 'text-[#00509d] dark:text-slate-400'
                        }`}
                      >
                        {p.month}
                      </p>
                      <p className="text-xl font-bold leading-none font-display tabular-nums">
                        {p.day}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#00296b]/[0.06] dark:bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#003f88] dark:text-slate-300">
                          <Icon className="h-3 w-3" /> {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#00296b] dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
                        {item.period}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 hidden sm:inline-flex rounded-full px-3 py-1 text-[11px] font-semibold ${
                        urgent
                          ? 'bg-[#00296b] text-white dark:bg-white dark:text-[#00296b]'
                          : 'bg-[#00296b]/[0.06] text-[#003f88] dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      {daysLabel(item.daysLeft)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="lg:hidden mt-1.5 text-center text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
            Swipe deadlines &amp; tap to flip calendar →
          </p>
        </div>
      </div>

      {/* Footnote */}
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="flex items-start gap-2 text-[11px] sm:text-xs text-gray-500 dark:text-slate-400 leading-relaxed max-w-3xl">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          Standard statutory due dates for general information only. Dates may be extended by CBDT, CBIC or MCA notifications, and applicability depends on your registration and filing frequency.
        </p>
        <Link
          href="/contact"
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-bold text-[#00296b] dark:text-white hover:gap-2.5 transition-all"
        >
          Discuss your compliance schedule <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
