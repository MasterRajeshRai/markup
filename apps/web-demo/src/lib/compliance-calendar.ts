/**
 * Statutory compliance calendar (India) — computes upcoming recurring due dates
 * for GST, TDS/TCS, Advance Tax, Income Tax and ROC (MCA) filings.
 *
 * Dates are the standard statutory due dates. Government extensions notified by
 * CBDT / CBIC / MCA are not reflected automatically.
 */

export type ComplianceCategory = 'GST' | 'TDS' | 'Advance Tax' | 'Income Tax' | 'ROC';

export interface ComplianceDueDate {
  id: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  category: ComplianceCategory;
  title: string;
  period: string;
  appliesTo: string;
  daysLeft: number;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAY_MS = 86_400_000;

const fy = (startYear: number) => `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
/** Financial year (April–March) a given month belongs to. month is 0-based. */
const fyOf = (year: number, month: number) => fy(month >= 3 ? year : year - 1);
const iso = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

interface RawEvent {
  y: number;
  m: number;
  d: number;
  category: ComplianceCategory;
  title: string;
  period: string;
  appliesTo: string;
}

/** All due dates falling in calendar month (y, m). */
function eventsForMonth(y: number, m: number): RawEvent[] {
  const ev: RawEvent[] = [];
  const prevM = (m + 11) % 12;
  const prevY = m === 0 ? y - 1 : y;
  const prevLabel = `${MONTHS[prevM]} ${prevY}`;

  // ── Monthly ──
  // TDS/TCS deposit: 7th of next month; March deductions due 30 April.
  ev.push({
    y, m, d: m === 3 ? 30 : 7,
    category: 'TDS',
    title: 'TDS / TCS Payment',
    period: `Deductions for ${prevLabel}`,
    appliesTo: 'All deductors & collectors',
  });
  ev.push({
    y, m, d: 11,
    category: 'GST',
    title: 'GSTR-1 (Monthly)',
    period: `Outward supplies for ${prevLabel}`,
    appliesTo: 'Monthly GST filers',
  });
  ev.push({
    y, m, d: 20,
    category: 'GST',
    title: 'GSTR-3B (Monthly)',
    period: `Summary return for ${prevLabel}`,
    appliesTo: 'Monthly GST filers',
  });

  // ── Quarterly TDS returns ──
  const tdsQ: Record<number, [number, string]> = {
    6: [31, 'Q1 (Apr–Jun)'],
    9: [31, 'Q2 (Jul–Sep)'],
    0: [31, 'Q3 (Oct–Dec)'],
    4: [31, 'Q4 (Jan–Mar)'],
  };
  if (tdsQ[m]) {
    const [d, q] = tdsQ[m];
    ev.push({
      y, m, d,
      category: 'TDS',
      title: 'Quarterly TDS Return (24Q / 26Q)',
      period: `${q} ${fyOf(y, m === 4 || m === 0 ? 2 : m)}`,
      appliesTo: 'All deductors',
    });
  }

  // ── Advance tax instalments ──
  const adv: Record<number, string> = { 5: '15%', 8: '45%', 11: '75%', 2: '100%' };
  if (adv[m]) {
    ev.push({
      y, m, d: 15,
      category: 'Advance Tax',
      title: `Advance Tax — ${adv[m]} Instalment`,
      period: `Cumulative ${adv[m]} of tax for ${fyOf(y, m)}`,
      appliesTo: 'Taxpayers with liability ≥ ₹10,000',
    });
  }

  const lastFy = fy(y - 1); // FY that ended on 31 March of year y

  // ── Annual: Income tax ──
  if (m === 5) {
    ev.push({ y, m, d: 15, category: 'TDS', title: 'Form 16 Issue to Employees', period: lastFy, appliesTo: 'Employers deducting salary TDS' });
  }
  if (m === 6) {
    ev.push({ y, m, d: 31, category: 'Income Tax', title: 'Income Tax Return (Non-Audit)', period: lastFy, appliesTo: 'Individuals & HUFs not requiring audit' });
  }
  if (m === 8) {
    ev.push({ y, m, d: 30, category: 'Income Tax', title: 'Tax Audit Report (Form 3CA/3CB-3CD)', period: lastFy, appliesTo: 'Businesses & professionals under tax audit' });
  }
  if (m === 9) {
    ev.push({ y, m, d: 31, category: 'Income Tax', title: 'Income Tax Return (Audit Cases)', period: lastFy, appliesTo: 'Companies & tax-audit assessees' });
  }

  // ── Annual: GST ──
  if (m === 11) {
    ev.push({ y, m, d: 31, category: 'GST', title: 'GSTR-9 / 9C Annual Return', period: lastFy, appliesTo: 'Registered taxpayers above threshold' });
  }

  // ── Annual / half-yearly: ROC (MCA) ──
  if (m === 3) {
    ev.push({ y, m, d: 30, category: 'ROC', title: 'MSME-1 Half-Yearly Return', period: `Oct ${y - 1} – Mar ${y}`, appliesTo: 'Companies with dues to MSEs > 45 days' });
  }
  if (m === 5) {
    ev.push({ y, m, d: 30, category: 'ROC', title: 'DPT-3 Return of Deposits', period: `As at 31 March ${y}`, appliesTo: 'Companies with deposits / outstanding loans' });
  }
  if (m === 8) {
    ev.push({ y, m, d: 30, category: 'ROC', title: 'DIR-3 KYC', period: lastFy, appliesTo: 'All directors holding a DIN' });
  }
  if (m === 9) {
    ev.push({ y, m, d: 30, category: 'ROC', title: 'AOC-4 Financial Statements', period: `${lastFy} · if AGM on 30 Sep`, appliesTo: 'All companies' });
    ev.push({ y, m, d: 31, category: 'ROC', title: 'MSME-1 Half-Yearly Return', period: `Apr – Sep ${y}`, appliesTo: 'Companies with dues to MSEs > 45 days' });
  }
  if (m === 10) {
    ev.push({ y, m, d: 29, category: 'ROC', title: 'MGT-7 / 7A Annual Return', period: `${lastFy} · if AGM on 30 Sep`, appliesTo: 'All companies' });
  }

  return ev;
}

/**
 * Returns due dates from today (IST) up to `monthsAhead` months ahead, sorted ascending.
 */
export function getUpcomingDueDates(now: Date = new Date(), monthsAhead = 12): ComplianceDueDate[] {
  // Today's date in IST, expressed as a UTC midnight timestamp.
  const ist = new Date(now.getTime() + 330 * 60_000);
  const todayUtc = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());

  const out: ComplianceDueDate[] = [];
  for (let i = 0; i <= monthsAhead; i++) {
    const total = ist.getUTCMonth() + i;
    const y = ist.getUTCFullYear() + Math.floor(total / 12);
    const m = total % 12;
    for (const e of eventsForMonth(y, m)) {
      const due = Date.UTC(e.y, e.m, e.d);
      if (due < todayUtc) continue;
      out.push({
        id: `${iso(e.y, e.m, e.d)}-${e.title}`,
        date: iso(e.y, e.m, e.d),
        category: e.category,
        title: e.title,
        period: e.period,
        appliesTo: e.appliesTo,
        daysLeft: Math.round((due - todayUtc) / DAY_MS),
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

/**
 * Returns every standard statutory due date for an Indian Financial Year
 * (April `startYear` through March `startYear + 1`), sorted ascending.
 */
export function getFinancialYearDueDates(startYear: number, now: Date = new Date()): ComplianceDueDate[] {
  const ist = new Date(now.getTime() + 330 * 60_000);
  const todayUtc = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());

  const out: ComplianceDueDate[] = [];
  for (let i = 0; i < 12; i++) {
    const totalMonth = 3 + i; // April (3) through March (14 -> 2 of next year)
    const y = startYear + Math.floor(totalMonth / 12);
    const m = totalMonth % 12;
    for (const e of eventsForMonth(y, m)) {
      const due = Date.UTC(e.y, e.m, e.d);
      out.push({
        id: `${iso(e.y, e.m, e.d)}-${e.title}`,
        date: iso(e.y, e.m, e.d),
        category: e.category,
        title: e.title,
        period: e.period,
        appliesTo: e.appliesTo,
        daysLeft: Math.round((due - todayUtc) / DAY_MS),
      });
    }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.title.localeCompare(b.title));
}

/** Returns the current Indian Financial Year starting year (IST). */
export function getCurrentFyStartYear(now: Date = new Date()): number {
  const ist = new Date(now.getTime() + 330 * 60_000);
  return ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
}
