'use client';

import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CalendarClock,
  CheckSquare,
  Check,
  RotateCcw,
  Printer,
  Info,
  Scale,
} from 'lucide-react';

type ToolTab = 'regime' | 'advance' | 'checklists';
type AgeGroup = 'below60' | 'senior' | 'superSenior';

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function computeSlabTax(income: number, slabs: [number, number][]): number {
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of slabs) {
    if (income <= prev) break;
    const taxableSlice = Math.min(income, limit) - prev;
    tax += taxableSlice * rate;
    prev = limit;
  }
  return Math.max(0, tax);
}

function calculateNewRegime(grossIncome: number, salaried: boolean) {
  const stdDeduction = salaried ? Math.min(75000, grossIncome) : 0;
  const taxableIncome = Math.max(0, grossIncome - stdDeduction);

  // Finance Act 2025 slabs (FY 2025-26 onwards)
  const slabs: [number, number][] = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
  ];

  const baseTax = computeSlabTax(taxableIncome, slabs);
  let rebate87A = 0;
  let marginalRelief = 0;

  if (taxableIncome <= 1200000) {
    rebate87A = Math.min(baseTax, 60000);
  } else if (baseTax > taxableIncome - 1200000) {
    marginalRelief = baseTax - (taxableIncome - 1200000);
  }

  const taxAfterRebate = Math.max(0, baseTax - rebate87A - marginalRelief);
  const cess = Math.round(taxAfterRebate * 0.04);
  const totalTax = Math.round(taxAfterRebate + cess);

  return { stdDeduction, taxableIncome, baseTax: Math.round(baseTax), rebate87A: Math.round(rebate87A), marginalRelief: Math.round(marginalRelief), cess, totalTax };
}

function calculateOldRegime(grossIncome: number, salaried: boolean, deductions: number, ageGroup: AgeGroup) {
  const stdDeduction = salaried ? Math.min(50000, grossIncome) : 0;
  const taxableIncome = Math.max(0, grossIncome - stdDeduction - deductions);

  const basicExemption = ageGroup === 'superSenior' ? 500000 : ageGroup === 'senior' ? 300000 : 250000;
  const slabs: [number, number][] =
    ageGroup === 'superSenior'
      ? [
          [500000, 0],
          [1000000, 0.2],
          [Infinity, 0.3],
        ]
      : [
          [basicExemption, 0],
          [500000, 0.05],
          [1000000, 0.2],
          [Infinity, 0.3],
        ];

  const baseTax = computeSlabTax(taxableIncome, slabs);
  const rebate87A = taxableIncome <= 500000 ? Math.min(baseTax, 12500) : 0;
  const taxAfterRebate = Math.max(0, baseTax - rebate87A);
  const cess = Math.round(taxAfterRebate * 0.04);
  const totalTax = Math.round(taxAfterRebate + cess);

  return { stdDeduction, deductions, taxableIncome, baseTax: Math.round(baseTax), rebate87A: Math.round(rebate87A), cess, totalTax };
}

interface ChecklistDef {
  id: string;
  label: string;
  subtitle: string;
  items: string[];
}

const CHECKLISTS: ChecklistDef[] = [
  {
    id: 'itr',
    label: 'ITR Filing',
    subtitle: 'Individuals, Salaried & Capital Gains',
    items: [
      'PAN, Aadhaar & active mobile number for e-verification',
      'Form 16 (Part A & Part B) from all employers during the FY',
      'Annual Information Statement (AIS), TIS & Form 26AS downloaded from portal',
      'All savings, current & fixed deposit bank statements (1 Apr – 31 Mar)',
      'Interest certificates for FDs, RDs, savings accounts & bonds',
      'Brokerage Annual Tax P&L, capital gains statement & mutual fund ELSS summary',
      'Sale/purchase deeds & improvement bills for real estate capital gains',
      'Chapter VI-A proofs: 80C, 80D health insurance, NPS 80CCD(1B), 80G receipts',
      'Home loan interest & principal repayment certificate (Form 24(b) / 80C)',
      'Foreign assets / overseas income disclosure (Schedule FA) if applicable',
    ],
  },
  {
    id: 'tax-audit',
    label: 'Tax Audit (44AB)',
    subtitle: 'Businesses & Specified Professionals',
    items: [
      'Finalised Trial Balance, Profit & Loss Account & Balance Sheet',
      'Books of accounts backup (Tally / Zoho Books / ERP export)',
      'Bank reconciliation statements (BRS) for all accounts as on 31 March',
      'Sundry Debtors & Creditors ageing schedule (including MSME 43B(h) classification)',
      'Fixed assets register with purchase invoices & depreciation schedule',
      'Closing stock valuation sheet (quantity & method of valuation)',
      'GST annual turnover reconciliation with books (GSTR-1 / 3B vs. P&L)',
      'TDS/TCS deduction & deposit challans with quarterly 24Q/26Q returns',
      'Loan sanction letters, interest statements & unsecured loan confirmations',
      'Prior year ITR, Tax Audit Report (3CA/3CB-3CD) & assessment orders',
    ],
  },
  {
    id: 'gst',
    label: 'GST Registration',
    subtitle: 'Proprietorship, LLP & Private Limited',
    items: [
      'PAN & Aadhaar of proprietor / all partners / directors',
      'Passport-size photograph of authorised signatory & promoters',
      'Certificate of Incorporation / Partnership Deed / LLP Agreement',
      'Board Resolution or Authorisation Letter for Authorised Signatory',
      'Latest electricity / utility bill of principal place of business',
      'Registered rent agreement with owner NOC (or property tax receipt if owned)',
      'Cancelled cheque or first-page bank statement / passbook copy',
      'HSN / SAC codes for primary goods or services supplied',
      'Email ID & mobile number dedicated for GST OTP verification',
    ],
  },
  {
    id: 'incorporation',
    label: 'Pvt Ltd Setup',
    subtitle: 'SPICe+ Incorporation Readiness',
    items: [
      '2–3 proposed unique company names (with significance/trademark check)',
      'Main business objects clause summary (products / services scope)',
      'PAN & Aadhaar of all proposed directors & shareholders',
      'Passport (mandatory for foreign nationals / NRIs) & address proof (< 2 months old)',
      'Latest bank statement / utility bill for each director’s residential address',
      'Digital Signature Certificates (Class 3 DSC) for all subscribers & directors',
      'Authorised & paid-up share capital split between shareholders',
      'Utility bill (< 2 months old) & NOC from owner for Registered Office',
      'Consent to act as Director (Form DIR-2) & declaration details',
    ],
  },
];

const INCOME_PRESETS = [1000000, 1500000, 2000000, 3000000, 5000000];

export function TaxToolsHub() {
  const [activeTab, setActiveTab] = useState<ToolTab>('regime');

  // Old vs New Regime State
  const [grossIncome, setGrossIncome] = useState(1500000);
  const [salaried, setSalaried] = useState(true);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('below60');
  const [ded80C, setDed80C] = useState(150000);
  const [ded80D, setDed80D] = useState(25000);
  const [dedHra, setDedHra] = useState(180000);
  const [dedHomeLoan, setDedHomeLoan] = useState(0);
  const [dedNps, setDedNps] = useState(50000);

  const totalOldDeductions =
    Math.min(150000, ded80C) +
    Math.min(100000, ded80D) +
    Math.max(0, dedHra) +
    Math.min(200000, dedHomeLoan) +
    Math.min(50000, dedNps);

  const regimeResult = useMemo(() => {
    const newR = calculateNewRegime(grossIncome, salaried);
    const oldR = calculateOldRegime(grossIncome, salaried, totalOldDeductions, ageGroup);
    const diff = oldR.totalTax - newR.totalTax;
    const better = diff > 0 ? 'new' : diff < 0 ? 'old' : 'tie';
    return { newR, oldR, diff: Math.abs(diff), better };
  }, [grossIncome, salaried, totalOldDeductions, ageGroup]);

  // Advance Tax State
  const [estimatedTax, setEstimatedTax] = useState(250000);
  const [tdsDeducted, setTdsDeducted] = useState(50000);
  const [presumptive, setPresumptive] = useState(false);

  const netAdvanceTax = Math.max(0, estimatedTax - tdsDeducted);
  const advanceSchedule = useMemo(() => {
    if (presumptive) {
      return [
        { date: '15 March', cumulativePct: 100, incrementalPct: 100, cumulative: netAdvanceTax, installment: netAdvanceTax },
      ];
    }
    const steps = [
      { date: '15 June', cumulativePct: 15, incrementalPct: 15 },
      { date: '15 September', cumulativePct: 45, incrementalPct: 30 },
      { date: '15 December', cumulativePct: 75, incrementalPct: 30 },
      { date: '15 March', cumulativePct: 100, incrementalPct: 25 },
    ];
    let prevCum = 0;
    return steps.map((s) => {
      const cumulative = Math.round((netAdvanceTax * s.cumulativePct) / 100);
      const installment = cumulative - prevCum;
      prevCum = cumulative;
      return { ...s, cumulative, installment };
    });
  }, [netAdvanceTax, presumptive]);

  // Checklists State
  const [activeChecklistId, setActiveChecklistId] = useState(CHECKLISTS[0].id);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const activeChecklist = CHECKLISTS.find((c) => c.id === activeChecklistId) || CHECKLISTS[0];

  const checkedCount = activeChecklist.items.filter(
    (_, idx) => checkedMap[`${activeChecklist.id}-${idx}`]
  ).length;
  const progressPct = Math.round((checkedCount / activeChecklist.items.length) * 100);

  const toggleCheck = (key: string) => {
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetActiveChecklist = () => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      activeChecklist.items.forEach((_, idx) => {
        delete next[`${activeChecklist.id}-${idx}`];
      });
      return next;
    });
  };

  const numInputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/12 dark:border-white/10 text-sm font-semibold font-mono text-[#00296b] dark:text-white focus:outline-none focus:border-[#003f88] dark:focus:border-blue-400 transition-colors tabular-nums';

  const maxTax = Math.max(1, regimeResult.newR.totalTax, regimeResult.oldR.totalTax);

  return (
    <div className="space-y-8">
      {/* Segmented Tool Switcher */}
      <div className="flex sm:inline-flex flex-nowrap overflow-x-auto no-scrollbar max-w-full p-1.5 rounded-2xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 shadow-sm gap-1 print:hidden">
        {[
          { id: 'regime' as ToolTab, label: 'Old vs. New Tax Regime', icon: Scale },
          { id: 'advance' as ToolTab, label: 'Advance Tax Schedule', icon: CalendarClock },
          { id: 'checklists' as ToolTab, label: 'Document Checklists', icon: CheckSquare },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ── TAB 1: OLD VS NEW REGIME CALCULATOR ── */}
      {activeTab === 'regime' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Inputs Panel (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-6 sm:p-7 space-y-6">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#00296b]/10 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Calculator className="h-4 w-4 text-[#003f88] dark:text-blue-200" />
                <h2 className="text-base font-bold font-display text-[#00296b] dark:text-white">
                  Income &amp; Deductions
                </h2>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#E8EFF7] dark:bg-white/[0.08] text-[#00296b] dark:text-slate-200">
                FY 2025–26 / 26–27
              </span>
            </div>

            {/* Salaried Toggle */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setSalaried(true)}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  salaried
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Salaried / Pension
              </button>
              <button
                type="button"
                onClick={() => setSalaried(false)}
                className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !salaried
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Self-Employed / Business
              </button>
            </div>

            {/* Gross Income */}
            <div className="space-y-2">
              <label htmlFor="grossIncome" className="block text-xs font-bold text-[#00296b] dark:text-slate-200">
                Annual Gross Income (₹)
              </label>
              <input
                id="grossIncome"
                type="number"
                min={0}
                step={50000}
                value={grossIncome}
                onChange={(e) => setGrossIncome(Math.max(0, Number(e.target.value) || 0))}
                className={numInputClass}
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {INCOME_PRESETS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setGrossIncome(amt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                      grossIncome === amt
                        ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] border-[#00296b] dark:border-white'
                        : 'bg-[#F6F8FC] dark:bg-[#0d0e11] text-slate-600 dark:text-slate-400 border-[#00296b]/10 dark:border-white/10'
                    }`}
                  >
                    ₹{amt / 100000}L
                  </button>
                ))}
              </div>
            </div>

            {/* Old Regime Deductions */}
            <div className="space-y-4 pt-4 border-t border-[#00296b]/10 dark:border-white/10">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  Old Regime Deductions
                </p>
                <span className="text-xs font-mono font-bold text-[#003f88] dark:text-blue-200">
                  {INR.format(totalOldDeductions)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Sec 80C (max ₹1.5L)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={150000}
                    step={5000}
                    value={ded80C}
                    onChange={(e) => setDed80C(Math.max(0, Number(e.target.value) || 0))}
                    className={numInputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Sec 80D Health (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    step={5000}
                    value={ded80D}
                    onChange={(e) => setDed80D(Math.max(0, Number(e.target.value) || 0))}
                    className={numInputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    HRA Exemption (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10000}
                    value={dedHra}
                    onChange={(e) => setDedHra(Math.max(0, Number(e.target.value) || 0))}
                    className={numInputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Home Loan 24(b) (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200000}
                    step={10000}
                    value={dedHomeLoan}
                    onChange={(e) => setDedHomeLoan(Math.max(0, Number(e.target.value) || 0))}
                    className={numInputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    NPS 80CCD(1B) (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    step={5000}
                    value={dedNps}
                    onChange={(e) => setDedNps(Math.max(0, Number(e.target.value) || 0))}
                    className={numInputClass}
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Age (Old Regime)
                  </label>
                  <select
                    value={ageGroup}
                    onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                    className={`${numInputClass} font-sans cursor-pointer`}
                  >
                    <option value="below60">Below 60</option>
                    <option value="senior">60 – 79 yrs</option>
                    <option value="superSenior">80+ yrs</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Results Panel (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Recommendation Summary Banner */}
            <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-[#040e23] text-white border border-white/10">
              <div
                className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#00509d_0%,#003f88_30%,#00296b_60%,#040e23_100%)] opacity-95 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-blue-200/90">
                    Estimated Comparison
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold font-display !text-white tracking-tight">
                    {regimeResult.better === 'new'
                      ? 'New Regime Saves More'
                      : regimeResult.better === 'old'
                        ? 'Old Regime Saves More'
                        : 'Both Regimes Are Equal'}
                  </h3>
                  <p className="text-xs text-blue-100/80">
                    Based on Finance Act 2025 slabs including 4% Health &amp; Education Cess.
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-blue-200/80">
                    Estimated Difference
                  </p>
                  <p className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-white mt-0.5">
                    {INR.format(regimeResult.diff)}
                  </p>
                </div>
              </div>

              {/* Visual Bar Comparison */}
              <div className="relative z-10 mt-6 pt-5 border-t border-white/12 space-y-3">
                {[
                  { label: 'New Tax Regime', val: regimeResult.newR.totalTax, win: regimeResult.better === 'new' },
                  { label: 'Old Tax Regime', val: regimeResult.oldR.totalTax, win: regimeResult.better === 'old' },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-blue-100">
                        {bar.label} {bar.win && <span className="ml-1.5 text-[10px] uppercase tracking-wider text-emerald-300 font-bold">Lower</span>}
                      </span>
                      <span className="font-mono font-bold text-white tabular-nums">{INR.format(bar.val)}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${bar.win ? 'bg-emerald-400' : 'bg-blue-200/70'}`}
                        style={{ width: `${Math.max(bar.val === 0 ? 0 : 4, Math.round((bar.val / maxTax) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Side-by-Side Breakdown Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: 'New Tax Regime', sub: 'Sec 115BAC (Default)', data: regimeResult.newR, isWin: regimeResult.better === 'new', isNew: true },
                { title: 'Old Tax Regime', sub: 'With Chapter VI-A & HRA', data: regimeResult.oldR, isWin: regimeResult.better === 'old', isNew: false },
              ].map((col) => (
                <div
                  key={col.title}
                  className={`rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#15171c] border transition-colors ${
                    col.isWin
                      ? 'border-[#00296b] dark:border-blue-300 shadow-sm'
                      : 'border-[#00296b]/10 dark:border-white/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#00296b]/8 dark:border-white/8">
                    <div>
                      <h4 className="text-sm font-bold font-display text-[#00296b] dark:text-white">
                        {col.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{col.sub}</p>
                    </div>
                    {col.isWin && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                        Lower
                      </span>
                    )}
                  </div>

                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Standard Deduction</dt>
                      <dd className="font-mono font-semibold text-[#00296b] dark:text-slate-200">{INR.format(col.data.stdDeduction)}</dd>
                    </div>
                    {!col.isNew && (
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Claimed Deductions</dt>
                        <dd className="font-mono font-semibold text-[#00296b] dark:text-slate-200">{INR.format(totalOldDeductions)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Taxable Income</dt>
                      <dd className="font-mono font-semibold text-[#00296b] dark:text-white">{INR.format(col.data.taxableIncome)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Slab Tax</dt>
                      <dd className="font-mono font-semibold text-[#00296b] dark:text-slate-200">{INR.format(col.data.baseTax)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Sec 87A Rebate</dt>
                      <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">-{INR.format(col.data.rebate87A)}</dd>
                    </div>
                    {col.isNew && regimeResult.newR.marginalRelief > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">Marginal Relief</dt>
                        <dd className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">-{INR.format(regimeResult.newR.marginalRelief)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Health &amp; Ed. Cess (4%)</dt>
                      <dd className="font-mono font-semibold text-[#00296b] dark:text-slate-200">{INR.format(col.data.cess)}</dd>
                    </div>
                    <div className="flex justify-between pt-3 border-t border-[#00296b]/10 dark:border-white/10 text-sm font-bold">
                      <dt className="text-[#00296b] dark:text-white font-display">Estimated Tax</dt>
                      <dd className="font-mono text-[#00296b] dark:text-white">{INR.format(col.data.totalTax)}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            {grossIncome > 5000000 && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs text-amber-800 dark:text-amber-200">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Surcharge applies on taxable income above ₹50 lakh and is excluded from this illustrative comparison.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 2: ADVANCE TAX CALCULATOR ── */}
      {activeTab === 'advance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 p-6 sm:p-7 space-y-5">
            <div className="pb-4 border-b border-[#00296b]/10 dark:border-white/10 space-y-1">
              <h2 className="text-base font-bold font-display text-[#00296b] dark:text-white">
                Advance Tax Inputs
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Applicable if net estimated tax liability is ₹10,000 or more.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#00296b] dark:text-slate-200">
                Estimated Annual Tax Liability (₹)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={estimatedTax}
                onChange={(e) => setEstimatedTax(Math.max(0, Number(e.target.value) || 0))}
                className={numInputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#00296b] dark:text-slate-200">
                Expected TDS / TCS Credits (₹)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                value={tdsDeducted}
                onChange={(e) => setTdsDeducted(Math.max(0, Number(e.target.value) || 0))}
                className={numInputClass}
              />
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={presumptive}
                onChange={(e) => setPresumptive(e.target.checked)}
                className="mt-0.5 accent-[#00296b]"
              />
              <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <strong className="text-[#00296b] dark:text-white block">Presumptive Taxation (Sec 44AD / 44ADA)</strong>
                Pay 100% in a single instalment on or before 15 March.
              </span>
            </label>

            <div className="pt-4 border-t border-[#00296b]/10 dark:border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Net Advance Tax Payable</span>
              <span className="text-xl font-bold font-mono text-[#00296b] dark:text-white tabular-nums">
                {INR.format(netAdvanceTax)}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 overflow-hidden">
            <div className="p-6 sm:p-7 border-b border-[#00296b]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold font-display text-[#00296b] dark:text-white">
                  Instalment Schedule
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {netAdvanceTax < 10000
                    ? 'Net tax is below ₹10,000 — advance tax is generally not mandatory.'
                    : 'Standard statutory instalments to avoid Sec 234B / 234C interest.'}
                </p>
              </div>
            </div>

            <div className="divide-y divide-[#00296b]/8 dark:divide-white/8">
              {advanceSchedule.map((row) => (
                <div key={row.date} className="p-5 sm:px-7 space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold font-display text-[#00296b] dark:text-white">
                        On or before {row.date}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Cumulative {row.cumulativePct}% ({INR.format(row.cumulative)}) · +{row.incrementalPct}% this quarter
                      </p>
                    </div>
                    <p className="text-base sm:text-lg font-bold font-mono text-[#00296b] dark:text-white tabular-nums">
                      {INR.format(row.installment)}
                    </p>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#F6F8FC] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#00296b] dark:bg-blue-300 transition-all duration-500"
                      style={{ width: `${row.cumulativePct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 3: DOCUMENT CHECKLISTS ── */}
      {activeTab === 'checklists' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
            {CHECKLISTS.map((cl) => {
              const active = cl.id === activeChecklist.id;
              return (
                <button
                  key={cl.id}
                  type="button"
                  onClick={() => setActiveChecklistId(cl.id)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#00296b] dark:bg-white border-[#00296b] dark:border-white text-white dark:text-[#00296b] shadow-sm'
                      : 'bg-white dark:bg-[#15171c] border-[#00296b]/10 dark:border-white/10 text-[#00296b] dark:text-white hover:border-[#003f88]/40'
                  }`}
                >
                  <p className="text-sm font-bold font-display">{cl.label}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      active ? 'text-blue-200 dark:text-[#003f88]' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {cl.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 overflow-hidden">
            <div className="p-6 sm:p-7 border-b border-[#00296b]/10 dark:border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold font-display text-[#00296b] dark:text-white">
                    {activeChecklist.label} Checklist
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {checkedCount} of {activeChecklist.items.length} documents gathered ({progressPct}%)
                  </p>
                </div>

                <div className="flex items-center gap-2 print:hidden">
                  <button
                    type="button"
                    onClick={resetActiveChecklist}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#00296b]/12 dark:border-white/12 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#00296b] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#00296b] dark:bg-white text-xs font-bold text-white dark:text-[#00296b] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    Print
                  </button>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[#F6F8FC] dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="divide-y divide-[#00296b]/8 dark:divide-white/8">
              {activeChecklist.items.map((item, idx) => {
                const key = `${activeChecklist.id}-${idx}`;
                const checked = Boolean(checkedMap[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleCheck(key)}
                    className="w-full px-6 py-4 flex items-start gap-3.5 text-left hover:bg-[#F6F8FC]/70 dark:hover:bg-white/[0.025] transition-colors cursor-pointer"
                  >
                    <span
                      className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-[#00296b]/25 dark:border-white/25 bg-white dark:bg-[#0d0e11]'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={`text-sm leading-relaxed transition-colors ${
                        checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-[#00296b] dark:text-slate-200'
                      }`}
                    >
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
