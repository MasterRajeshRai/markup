'use client';

import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  Printer,
  CalendarPlus,
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { ComplianceCategory, ComplianceDueDate } from '@/lib/compliance-calendar';

const CATEGORIES: ('All' | ComplianceCategory)[] = [
  'All',
  'GST',
  'TDS',
  'Advance Tax',
  'Income Tax',
  'ROC',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const CATEGORY_DOT: Record<ComplianceCategory, string> = {
  GST: 'bg-[#00509d] dark:bg-blue-300',
  TDS: 'bg-[#003f88] dark:bg-blue-200',
  'Advance Tax': 'bg-[#00296b] dark:bg-white',
  'Income Tax': 'bg-slate-600 dark:bg-slate-300',
  ROC: 'bg-slate-800 dark:bg-slate-400',
};

function googleCalendarLink(item: ComplianceDueDate) {
  const cleanDate = item.date.replace(/-/g, '');
  const d = new Date(`${item.date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const nextDate = d.toISOString().slice(0, 10).replace(/-/g, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${item.category}: ${item.title}`,
    dates: `${cleanDate}/${nextDate}`,
    details: `Period: ${item.period}\nApplies to: ${item.appliesTo}\n\nStandard statutory due date (subject to CBDT / CBIC / MCA notifications).`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function buildIcs(events: ComplianceDueDate[], fyLabel: string) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Deevars Chartered Accountants//Statutory Compliance Calendar//EN',
    `X-WR-CALNAME:Deevars Statutory Due Dates (${fyLabel})`,
  ];
  for (const e of events) {
    const start = e.date.replace(/-/g, '');
    const endDate = new Date(`${e.date}T00:00:00Z`);
    endDate.setUTCDate(endDate.getUTCDate() + 1);
    const end = endDate.toISOString().slice(0, 10).replace(/-/g, '');
    const uid = `${e.id.replace(/[^a-zA-Z0-9-]/g, '-')}@deevars.com`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${e.category}: ${e.title}`,
      `DESCRIPTION:Period: ${e.period} | Applies to: ${e.appliesTo}`,
      'END:VEVENT'
    );
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

interface Props {
  fyOptions: {
    startYear: number;
    label: string;
    events: ComplianceDueDate[];
  }[];
}

export function ComplianceCalendarFull({ fyOptions }: Props) {
  const [selectedFy, setSelectedFy] = useState(fyOptions[0].startYear);
  const [category, setCategory] = useState<'All' | ComplianceCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState<string>('All');
  const [hidePassed, setHidePassed] = useState(false);

  const activeFy = fyOptions.find((f) => f.startYear === selectedFy) || fyOptions[0];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: 0 };
    for (const c of CATEGORIES) if (c !== 'All') counts[c] = 0;
    for (const e of activeFy.events) {
      if (hidePassed && e.daysLeft < 0) continue;
      counts.All += 1;
      counts[e.category] = (counts[e.category] || 0) + 1;
    }
    return counts;
  }, [activeFy, hidePassed]);

  const monthOrder = useMemo(() => {
    const months: { key: string; label: string; short: string; year: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const total = 3 + i;
      const y = activeFy.startYear + Math.floor(total / 12);
      const m = total % 12;
      const key = `${y}-${String(m + 1).padStart(2, '0')}`;
      months.push({ key, label: `${FULL_MONTHS[m]} ${y}`, short: SHORT_MONTHS[m], year: y });
    }
    return months;
  }, [activeFy]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeFy.events.filter((e) => {
      if (hidePassed && e.daysLeft < 0) return false;
      if (category !== 'All' && e.category !== category) return false;
      if (selectedMonth !== 'All' && !e.date.startsWith(selectedMonth)) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.period.toLowerCase().includes(q) ||
        e.appliesTo.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    });
  }, [activeFy, category, query, selectedMonth, hidePassed]);

  const grouped = useMemo(() => {
    const map = new Map<string, ComplianceDueDate[]>();
    for (const e of filtered) {
      const key = e.date.slice(0, 7);
      const list = map.get(key) || [];
      list.push(e);
      map.set(key, list);
    }
    return monthOrder
      .filter((m) => map.has(m.key))
      .map((m) => ({ ...m, items: map.get(m.key)! }));
  }, [filtered, monthOrder]);

  const monthCounts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const e of activeFy.events) {
      if (hidePassed && e.daysLeft < 0) continue;
      if (category !== 'All' && e.category !== category) continue;
      const k = e.date.slice(0, 7);
      m[k] = (m[k] || 0) + 1;
    }
    return m;
  }, [activeFy, category, hidePassed]);

  const handleExportIcs = () => {
    const ics = buildIcs(filtered, activeFy.label);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deevars-compliance-${activeFy.label.replace(/\s+/g, '-').toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Top Control Surface */}
      <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-4 sm:p-6 space-y-5 print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* FY Switcher + Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            <div className="inline-flex p-1 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10 shrink-0 self-start">
              {fyOptions.map((opt) => (
                <button
                  key={opt.startYear}
                  type="button"
                  onClick={() => {
                    setSelectedFy(opt.startYear);
                    setSelectedMonth('All');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedFy === opt.startYear
                      ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search GSTR-3B, TDS, DIR-3 KYC, Audit..."
                className="w-full pl-10 pr-9 py-2 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/12 dark:border-white/10 text-xs sm:text-[13px] text-[#00296b] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#003f88] dark:focus:border-blue-400 transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#00296b] dark:hover:text-white cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Utility Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hidePassed}
                onChange={(e) => setHidePassed(e.target.checked)}
                className="accent-[#00296b]"
              />
              <span>Upcoming only</span>
            </label>

            <button
              type="button"
              onClick={handleExportIcs}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#0d0e11] hover:bg-[#E8EFF7] dark:hover:bg-white/10 text-xs font-bold text-[#00296b] dark:text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export .ICS</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-xs font-bold text-white dark:text-[#00296b] transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 pt-4 border-t border-[#00296b]/8 dark:border-white/8 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] border-[#00296b] dark:border-white shadow-sm'
                    : 'bg-[#F6F8FC] dark:bg-[#0d0e11] text-slate-600 dark:text-slate-300 border-[#00296b]/10 dark:border-white/10 hover:border-[#003f88]/40 dark:hover:border-white/25'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                    active
                      ? 'bg-white/20 dark:bg-[#00296b]/15 text-white dark:text-[#00296b]'
                      : 'bg-white dark:bg-white/[0.06] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {categoryCounts[cat] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {/* Month Jump Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedMonth('All')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
              selectedMonth === 'All'
                ? 'bg-[#E8EFF7] dark:bg-white/15 text-[#00296b] dark:text-white'
                : 'text-slate-500 dark:text-slate-400 hover:bg-[#F6F8FC] dark:hover:bg-white/[0.05]'
            }`}
          >
            All Months
          </button>
          {monthOrder.map((m) => {
            const count = monthCounts[m.key] || 0;
            const active = selectedMonth === m.key;
            return (
              <button
                key={m.key}
                type="button"
                disabled={count === 0}
                onClick={() => setSelectedMonth(active ? 'All' : m.key)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  active
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#F6F8FC] dark:hover:bg-white/[0.05]'
                }`}
              >
                {m.short} <span className="opacity-65 font-mono">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
        <span>
          Showing <strong className="text-[#00296b] dark:text-white">{filtered.length}</strong> statutory deadline{filtered.length === 1 ? '' : 's'} for {activeFy.label}
        </span>
        {(category !== 'All' || query || selectedMonth !== 'All' || hidePassed) && (
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setQuery('');
              setSelectedMonth('All');
              setHidePassed(false);
            }}
            className="font-bold text-[#003f88] dark:text-blue-200 hover:underline cursor-pointer print:hidden"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Monthly Grouped Schedule */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-12 text-center space-y-3">
          <AlertCircle className="h-6 w-6 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-[#00296b] dark:text-white font-display">
            No matching statutory due dates
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search query or switching to the next financial year.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <div key={group.key} className="space-y-3 break-inside-avoid">
              <div className="flex items-center justify-between px-1 pb-2 border-b border-[#00296b]/12 dark:border-white/10">
                <h2 className="text-lg sm:text-xl font-bold font-display text-[#00296b] dark:text-white">
                  {group.label}
                </h2>
                <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {group.items.length} filing{group.items.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 divide-y divide-[#00296b]/8 dark:divide-white/8 overflow-hidden">
                {group.items.map((item) => {
                  const day = item.date.slice(8, 10);
                  const monthIdx = Number(item.date.slice(5, 7)) - 1;
                  const shortMon = SHORT_MONTHS[monthIdx];
                  const isPassed = item.daysLeft < 0;
                  const isUrgent = item.daysLeft >= 0 && item.daysLeft <= 10;

                  return (
                    <div
                      key={item.id}
                      className={`p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                        isPassed
                          ? 'opacity-65 bg-[#F6F8FC]/50 dark:bg-white/[0.01]'
                          : 'hover:bg-[#F6F8FC]/70 dark:hover:bg-white/[0.025]'
                      }`}
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        {/* Date Tile */}
                        <div
                          className={`shrink-0 w-14 h-14 rounded-xl border flex flex-col items-center justify-center ${
                            isUrgent
                              ? 'bg-[#00296b] dark:bg-white border-[#00296b] dark:border-white text-white dark:text-[#00296b]'
                              : 'bg-[#F6F8FC] dark:bg-[#0d0e11] border-[#00296b]/10 dark:border-white/10 text-[#00296b] dark:text-white'
                          }`}
                        >
                          <span className="text-lg font-bold font-display leading-none tabular-nums">
                            {day}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                              isUrgent
                                ? 'text-blue-200 dark:text-[#003f88]'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {shortMon}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#003f88] dark:text-blue-200">
                              <span className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[item.category]}`} />
                              {item.category}
                            </span>
                            {isUrgent && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                                <Clock className="h-2.5 w-2.5" />
                                {item.daysLeft === 0 ? 'Due Today' : `${item.daysLeft}d left`}
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm sm:text-[15px] font-bold text-[#00296b] dark:text-white font-display">
                            {item.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {item.period} · <span className="text-slate-500 dark:text-slate-400">{item.appliesTo}</span>
                          </p>
                        </div>
                      </div>

                      {/* Right Status + Add to Calendar */}
                      <div className="flex items-center gap-3 shrink-0 sm:pl-4 pl-[72px] print:hidden">
                        {isPassed ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Passed
                          </span>
                        ) : !isUrgent ? (
                          <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                            in {item.daysLeft}d
                          </span>
                        ) : null}

                        <a
                          href={googleCalendarLink(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#00296b]/12 dark:border-white/12 bg-white dark:bg-[#0d0e11] hover:bg-[#E8EFF7] dark:hover:bg-white/10 text-[11px] font-semibold text-[#00296b] dark:text-slate-200 transition-colors"
                          title="Add to Google Calendar"
                        >
                          <CalendarPlus className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Remind</span>
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
