const CMS_BASE_URL = (process.env.NEXT_PUBLIC_CMS_API_URL || process.env.CMS_BASE_URL || 'http://localhost:3000/api/v1').trim().replace(/\/+$/, '');
const CMS_API_KEY = process.env.CMS_API_KEY || 'cms_live_caadf19cfe32247af2e4bf793e445c135990f319b9398a99';

/** Resolves relative CMS media paths (e.g. /api/v1/media/...) against the CMS origin. */
export function resolveCmsMediaUrl(url?: string | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const origin = CMS_BASE_URL.replace(/\/api\/v1\/?$/i, '').replace(/\/+$/, '');
  return `${origin}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export async function fetchCmsApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${CMS_BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});
  headers.set('X-API-Key', CMS_API_KEY);
  headers.set('Content-Type', 'application/json');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      throw new Error(`CMS API Error ${res.status}: ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
}

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  featured?: boolean;
  targetAudience: string[];
  keyDeliverables: string[];
  processSteps: { title: string; description: string }[];
  complianceNotes: string[];
  faqs: { question: string; answer: string }[];
  seo: {
    title: string;
    description: string;
    keywords?: string[];
  };
}

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  publishedAt: string;
  updatedAt?: string;
  category: string;
  readTime: number;
  byline: string;
  authorRole: string;
  summary: string;
  coverImage?: string;
  taxonomies: { id: string; name: string; slug: string }[];
  content?: string;
  blocks: any[];
  seo: {
    title: string;
    description: string;
  };
}

export const DEEVARS_FIRM_INFO = {
  name: 'Deepesh Varshney & Co.',
  shortName: 'Deevars',
  fullName: 'Deepesh Varshney & Co., Chartered Accountants',
  designation: 'Practicing Chartered Accountants',
  status: 'Proprietorship Firm',
  frn: '032436N',
  founder: 'CA Deepesh Varshney',
  seniorPartner: 'CS Kavita Parmar',
  tagline: 'Trusted Financial Clarity, Strategic Taxation & Corporate Governance',
  registeredOffice: '74, 54-H/2, Molarband Ext., Badarpur, New Delhi - 110044',
  branchOfficeHaryana: '9, 1st Floor, Phase III, SLF Mall, Sector 30-33, Faridabad, Haryana - 121003',
  phonePrimary: '+91 95825 37692',
  phoneLandline: '0129-487 1303',
  phoneAlternate: '0129-488 7116',
  emailPrimary: 'deepesh.varshney@deevars.com',
  emailSecondary: 'ca.deepeshvarshney@gmail.com',
  emailAccounts: 'accounts@deevars.com',
  website: 'https://deevars.com',
  workingHours: 'Monday – Saturday: 9:30 AM to 6:30 PM (IST)',
  establishedLocation: 'New Delhi & NCR, India',
};

export const FALLBACK_SERVICES: ServiceItem[] = [
  {
    id: 'srv-income-tax',
    slug: 'income-tax-advisory',
    title: 'Income Tax & Tax Advisory',
    category: 'Direct Taxation',
    shortDescription: 'Comprehensive direct tax planning, annual return filing (ITR 1-7), advance tax computations, and faceless scrutiny representation.',
    fullDescription: 'Navigating India’s dynamic direct tax landscape requires both statutory precision and long-term strategic foresight. Deevars provides end-to-end income tax advisory for individuals, partnership firms, LLPs, and corporations. We ensure timely filing under Section 139, optimization of legitimate deductions under Chapter VI-A, capital gains structuring, and expert representation before tax authorities.',
    icon: 'Calculator',
    featured: true,
    targetAudience: [
      'Salaried individuals with complex capital gains or foreign assets',
      'High Net Worth Individuals (HNIs) & family offices',
      'Partnership firms, LLPs, and Private Limited Companies',
      'Non-Resident Indians (NRIs) managing Indian source income & DTAA benefits',
    ],
    keyDeliverables: [
      'Accurate filing of Income Tax Returns (ITR-1 through ITR-7)',
      'Quarterly Advance Tax calculation & verification',
      'Capital gains computations across equity, real estate & virtual digital assets',
      'Annual Information Statement (AIS) and Form 26AS comprehensive reconciliation',
      'Assistance in Section 143(1) intimation handling & rectifications',
      'Faceless assessment and penalty proceeding representation',
    ],
    processSteps: [
      { title: 'Information & Document Intake', description: 'Collection of Form 16, AIS/TIS, bank statements, ledger extracts, and investment proofs.' },
      { title: 'Reconciliation & Tax Computation', description: 'Rigorous cross-checking with 26AS and computation of tax liability under both Old and New Tax Regimes.' },
      { title: 'Client Review & Approval', description: 'Review draft computation with the client, highlighting potential deductions and advance tax adjustments.' },
      { title: 'E-Filing & Verification', description: 'Filing on the Income Tax Portal, followed by e-verification assistance and post-filing acknowledgment archiving.' },
    ],
    complianceNotes: [
      'Individuals/HUFs non-audit due date: 31st July of the Assessment Year.',
      'Corporate & audit entities due date: 31st October of the Assessment Year.',
      'Advance Tax installments: 15% by June 15, 45% by Sept 15, 75% by Dec 15, and 100% by March 15.',
    ],
    faqs: [
      {
        question: 'Which tax regime should I opt for — Old or New?',
        answer: 'Under the Finance Act, the New Tax Regime is the default option with revised slab rates and higher basic exemption. However, if you claim significant deductions like HRA, home loan interest (Sec 24), and Section 80C/80D, the Old Regime may still yield greater tax savings. We calculate your exact liability under both regimes before filing.',
      },
      {
        question: 'What happens if my AIS/TIS shows transactions I did not conduct?',
        answer: 'Discrepancies in AIS can trigger automated scrutiny notices. We help you submit online feedback on the portal and obtain reconciliation documentation from the reporting financial entities.',
      },
      {
        question: 'What documents are typically required before filing my Income Tax Return?',
        answer: 'Commonly required records include Form 16/16A, bank interest certificates, capital gains statements from brokers or registrars, home loan interest certificates, proof of deductions under Chapter VI-A (if opting for the Old Regime), and details of any foreign assets or directorships.',
      },
      {
        question: 'Who must pay Advance Tax, and what if an instalment is missed?',
        answer: 'If your estimated net tax liability for a financial year (after TDS/TCS) is ₹10,000 or more, Advance Tax is payable in four instalments — 15% by 15th June, 45% by 15th September, 75% by 15th December, and 100% by 15th March. Shortfalls or delays may attract interest under Sections 234B and 234C. Senior citizens without business or professional income are exempt.',
      },
      {
        question: 'How are capital gains on shares, mutual funds, and real estate reported?',
        answer: 'Gains are classified as short-term or long-term based on the holding period and asset class, and each carries distinct tax rates and indexation or exemption rules (such as Sections 54 and 54EC for property reinvestments). We reconcile broker and property statements accurately against AIS/TIS to prevent mismatches.',
      },
      {
        question: 'What should I do if I receive a Section 143(1) intimation or a Section 148 notice?',
        answer: 'First verify the notice on the Income Tax e-filing portal to confirm authenticity and note the response deadline. Section 143(1) intimations often stem from TDS or deduction mismatches that can be resolved via rectification, while Section 148 reassessment notices require a careful, evidence-backed written submission within the prescribed timeline.',
      },
      {
        question: 'Can I still file my return if I miss the 31st July due date?',
        answer: 'Yes. A belated return can generally be filed up to 31st December of the Assessment Year, subject to applicable late fees under Section 234F and interest on unpaid tax. Certain losses cannot be carried forward in a belated return. For earlier years, an Updated Return (ITR-U) may be available in eligible cases.',
      },
    ],
    seo: {
      title: 'Income Tax Advisory & ITR Filing Services in Delhi | Deevars',
      description: 'Professional Income Tax advisory, ITR filing, advance tax planning, and scrutiny representation by Deevars Chartered Accountants in New Delhi.',
      keywords: ['income tax filing', 'ITR filing Delhi', 'tax advisory', 'faceless scrutiny', 'advance tax computation'],
    },
  },
  {
    id: 'srv-gst-compliance',
    slug: 'gst-compliance',
    title: 'GST Registration, Returns & Compliance',
    category: 'Indirect Taxation',
    shortDescription: 'End-to-end Goods and Services Tax compliance, monthly GSTR-1 & GSTR-3B filings, annual GSTR-9/9C reconciliation, and ITC optimization.',
    fullDescription: 'Goods and Services Tax (GST) is characterized by stringent electronic tracking, mandatory invoice-level matching, and aggressive anti-evasion measures. Deevars provides end-to-end GST compliance services that ensure maximum Input Tax Credit (ITC) utilization, full compliance with Rule 37A and Rule 86B, and seamless audit-ready record keeping.',
    icon: 'Receipt',
    featured: true,
    targetAudience: [
      'Businesses crossing statutory aggregate turnover thresholds (₹20L / ₹40L)',
      'E-commerce operators and suppliers selling through digital marketplaces',
      'Manufacturers, traders, and service providers requiring monthly return management',
      'Companies facing GST notices regarding input tax credit mismatches',
    ],
    keyDeliverables: [
      'GST Registration, amendments, and cancellation processing',
      'Timely monthly/quarterly filing of GSTR-1, GSTR-3B, and CMP-08',
      'Comprehensive Input Tax Credit (ITC) reconciliation with GSTR-2B',
      'Preparation of Annual Return (GSTR-9) and Reconciliation Statement (GSTR-9C)',
      'E-invoicing integration and E-way bill advisory',
      'Drafting replies to GST inquiries, DRC-01, and DRC-01A notices',
    ],
    processSteps: [
      { title: 'Sales & Purchase Ingestion', description: 'Systematic extraction of monthly sales registers, purchase ledgers, and debit/credit notes.' },
      { title: 'GSTR-2B Matching', description: 'Rigorous algorithmic reconciliation of supplier invoices to claim eligible ITC and identify defaulting vendors.' },
      { title: 'Tax Payment & Offset', description: 'Calculation of net cash tax liability, utilization of electronic credit ledger, and challan generation.' },
      { title: 'Return Submission & Filing', description: 'Timely filing of GSTR-1 and GSTR-3B with digital signature (DSC) or EVC.' },
    ],
    complianceNotes: [
      'GSTR-1 due date: 11th of every month (monthly filers) or 13th of month following quarter (QRMP).',
      'GSTR-3B due date: 20th of every month for monthly taxpayers.',
      'Annual Return GSTR-9 due date: 31st December following the end of the financial year.',
    ],
    faqs: [
      {
        question: 'Can we claim ITC if the supplier has not filed their GSTR-1?',
        answer: 'No. Under Section 16(2)(aa) of the CGST Act, Input Tax Credit can only be availed if the details of the invoice have been furnished by the supplier in their GSTR-1 and communicated to the recipient in Form GSTR-2B.',
      },
      {
        question: 'When is GST audit or GSTR-9C required?',
        answer: 'GSTR-9 annual return is mandatory for taxpayers with aggregate turnover exceeding ₹2 Crores. Self-certified reconciliation statement in GSTR-9C is required for taxpayers whose turnover exceeds ₹5 Crores.',
      },
      {
        question: 'What is the QRMP scheme and who can opt for it?',
        answer: 'The Quarterly Return Monthly Payment (QRMP) scheme is available to registered taxpayers with aggregate annual turnover up to ₹5 Crores. It allows filing GSTR-1 and GSTR-3B quarterly while paying tax monthly through a simple challan (PMT-06).',
      },
      {
        question: 'When is GST registration mandatory for a business?',
        answer: 'In most states, GST registration is mandatory once annual aggregate turnover exceeds ₹40 Lakhs for goods or ₹20 Lakhs for services (lower thresholds apply in special category states). Registration is compulsory regardless of turnover for interstate taxable supplies of goods, e-commerce sellers, and certain notified categories.',
      },
      {
        question: 'What happens under Rule 37A if a supplier fails to file GSTR-3B?',
        answer: 'If a supplier reports an invoice in GSTR-1 but does not file GSTR-3B for that tax period by 30th September following the financial year, the recipient must reverse the corresponding ITC in their GSTR-3B by 30th November. Credit can be re-availed later once the supplier files the return.',
      },
      {
        question: 'How should we respond to a GST ASMT-10 or DRC-01 notice?',
        answer: 'Verify the discrepancy highlighted in the portal notice against your GSTR-1, GSTR-2B, GSTR-3B, and purchase register. A structured, documentary reply reconciling each variance should be submitted within the specified deadline to prevent escalation into an adjudication order.',
      },
    ],
    seo: {
      title: 'GST Registration, Return Filing & Audit Compliance | Deevars',
      description: 'Expert GST compliance services in India by Deevars Chartered Accountants. GSTR-1, GSTR-3B, GSTR-9C reconciliation, and Input Tax Credit optimization.',
      keywords: ['GST registration', 'GSTR-3B filing', 'GST reconciliation', 'GSTR-9C', 'GST consultant Delhi'],
    },
  },
  {
    id: 'srv-accounting-bookkeeping',
    slug: 'accounting-bookkeeping',
    title: 'Accounting, Bookkeeping & MIS Reporting',
    category: 'Corporate Finance',
    shortDescription: 'Cloud-enabled bookkeeping, double-entry ledger maintenance, statutory bank reconciliations, and executive monthly MIS reporting.',
    fullDescription: 'Accurate books of accounts are the bedrock of compliant operations and informed executive decision-making. Deevars provides disciplined, double-entry bookkeeping services aligned with Indian Accounting Standards (Ind AS) and ICAI Guidance Notes. From daily ledger maintenance to custom monthly MIS packs, we keep your business financially transparent and audit-ready at all times.',
    icon: 'BookOpen',
    featured: true,
    targetAudience: [
      'Growing startups seeking outsourced accounting teams',
      'Small and Medium Enterprises wanting institutional-grade financial oversight',
      'Trading and manufacturing entities requiring rigorous stock and ledger management',
      'Subsidiaries of multi-location firms requiring periodic branch reconciliations',
    ],
    keyDeliverables: [
      'Regular ledger maintenance on modern platforms (Tally Prime, Zoho Books, QuickBooks)',
      'Bank, credit card, and payment gateway reconciliations',
      'Accounts Payable (AP) and Accounts Receivable (AR) age-wise tracking',
      'Monthly Profit & Loss, Balance Sheet, and Cash Flow Statement generation',
      'Executive MIS dashboard highlighting key performance ratios and cash burn',
      'Preparation of audit-ready schedules and trial balances for statutory auditors',
    ],
    processSteps: [
      { title: 'Workflow & Chart of Accounts Setup', description: 'Design standardized chart of accounts customized to your industry and tax reporting needs.' },
      { title: 'Source Document Processing', description: 'Regular ingestion of bank feeds, purchase bills, sales invoices, and expense vouchers.' },
      { title: 'Month-End Close', description: 'Depreciation calculation, prepayment amortization, accruals, and inter-company reconciliations.' },
      { title: 'Executive Review & MIS Delivery', description: 'Delivery of consolidated financial package with actionable commentary on margins and liquidity.' },
    ],
    complianceNotes: [
      'Mandatory maintenance of books of account as per Section 128 of the Companies Act 2013.',
      'Requirement of audit trail (edit log) feature in accounting software from April 1, 2023.',
      'Retention of accounting records for a minimum statutory period of 8 preceding financial years.',
    ],
    faqs: [
      {
        question: 'Does Deevars support cloud accounting software like Zoho Books and Tally?',
        answer: 'Yes, our team is proficient with Tally Prime (including audit trail compliance), Zoho Books, QuickBooks, and customized ERP systems, ensuring seamless remote collaboration.',
      },
      {
        question: 'What is included in a monthly MIS report?',
        answer: 'Our standard MIS package includes a Profit & Loss statement, Balance Sheet, Cash Flow summary, aged debtors/creditors analysis, budget vs. actual variance, and statutory compliance status.',
      },
      {
        question: 'What is the MCA audit trail (edit log) rule for accounting software?',
        answer: 'Since 1st April 2023, every company using accounting software to maintain books of account must ensure the software records a non-editable audit trail (edit log) of every transaction and change made, and that this log is preserved as part of statutory records.',
      },
      {
        question: 'How long must a company retain its accounting records?',
        answer: 'Under Section 128 of the Companies Act, 2013, books of account together with relevant vouchers must be preserved in good order for a period of not less than 8 immediately preceding financial years.',
      },
      {
        question: 'Can you clean up backlog or unreconciled books from previous months?',
        answer: 'Yes. We routinely reconstruct and reconcile historical ledgers, bank statements, GST returns, and TDS records to bring books up to date and ready for statutory or tax audits.',
      },
      {
        question: 'How often will our books and reconciliations be updated?',
        answer: 'Depending on transaction volume, we can maintain entries on a weekly, bi-weekly, or monthly schedule, with formal bank, gateway, and statutory reconciliations closed after every month-end.',
      },
    ],
    seo: {
      title: 'Professional Accounting, Bookkeeping & MIS Services | Deevars',
      description: 'Institutional-grade bookkeeping, ledger maintenance, bank reconciliation, and executive MIS reporting by Deevars Chartered Accountants.',
      keywords: ['bookkeeping services', 'accounting firm Delhi', 'MIS reporting', 'Tally Prime accounting', 'outsourced accounting'],
    },
  },
  {
    id: 'srv-audit-assurance',
    slug: 'audit-assurance',
    title: 'Audit, Assurance & Internal Controls',
    category: 'Assurance & Governance',
    shortDescription: 'Statutory audits under Companies Act 2013, Tax Audits under Section 44AB, internal control evaluations, and risk assurance.',
    fullDescription: 'Independent audit and assurance services are essential for safeguarding stakeholder trust, ensuring regulatory adherence, and evaluating operational risk. Deevars conducts meticulous, risk-based audits adhering strictly to ICAI Standards on Auditing (SAs). We evaluate the truth and fairness of financial statements while providing practical recommendations to strengthen internal financial controls (IFC).',
    icon: 'ShieldCheck',
    featured: false,
    targetAudience: [
      'Private Limited Companies and public entities requiring statutory audit',
      'Businesses and professionals crossing turnover thresholds for Tax Audit (Sec 44AB)',
      'Organizations wanting an objective review of internal controls and standard operating procedures',
      'Financial institutions and investors demanding audited financial statements',
    ],
    keyDeliverables: [
      'Statutory Audit of financial statements under Companies Act 2013',
      'Tax Audit and preparation of Form 3CA/3CB and Form 3CD under Section 44AB',
      'Review of Internal Financial Controls over Financial Reporting (ICFR / IFC)',
      'Physical verification of inventory and fixed asset register verification',
      'Compilation of Management Representation Letters (MRL) and Audit Reports',
      'Identification of operational vulnerabilities and internal control improvement letters',
    ],
    processSteps: [
      { title: 'Audit Planning & Risk Assessment', description: 'Understanding client business models, accounting policies, and identifying key audit risk areas.' },
      { title: 'Substantive Testing & Verification', description: 'Vouching, sample verification, bank confirmations, third-party balance circularization.' },
      { title: 'Review of Statutory Disclosures', description: 'Ensuring full compliance with Schedule III, CARO 2020, and relevant accounting standards.' },
      { title: 'Issuance of Independent Audit Report', description: 'Discussion of findings with management and issuance of formal, unbiased audit opinion.' },
    ],
    complianceNotes: [
      'Tax Audit threshold under Section 44AB: ₹1 Crore for businesses (extended to ₹10 Crores if 95%+ transactions are digital).',
      'Tax Audit due date: 30th September of the Assessment Year.',
      'Statutory Audit report mandatory for annual AGM and filing with ROC in Form AOC-4.',
    ],
    faqs: [
      {
        question: 'When is a Tax Audit mandatory for professionals in India?',
        answer: 'For professionals (doctors, engineers, lawyers, consultants, etc.), Tax Audit under Section 44AB is mandatory if gross receipts exceed ₹50 Lakhs in a financial year (or ₹75 Lakhs under presumptive taxation Sec 44ADA if digital cash receipts are within 5%).',
      },
      {
        question: 'What is CARO 2020 and does it apply to all companies?',
        answer: 'The Companies (Auditor’s Report) Order (CARO 2020) applies to all companies except one-person companies, small companies (turnover under ₹40 Cr, paid-up capital under ₹4 Cr), banking/insurance companies, and Section 8 companies.',
      },
      {
        question: 'What is the difference between Statutory Audit and Tax Audit?',
        answer: 'A Statutory Audit under the Companies Act, 2013 examines whether the financial statements give a true and fair view for shareholders and ROC filings. A Tax Audit under Section 44AB of the Income Tax Act verifies accounting records and tax disclosures in Form 3CA/3CB-3CD for income tax compliance.',
      },
      {
        question: 'When does the ₹10 Crore Tax Audit threshold apply for businesses?',
        answer: 'For businesses, the Section 44AB tax audit limit increases from ₹1 Crore to ₹10 Crores provided both aggregate cash receipts and aggregate cash payments do not exceed 5% of total receipts and total payments respectively during the financial year.',
      },
      {
        question: 'What is a UDIN and why is it mandatory on audit reports?',
        answer: 'The Unique Document Identification Number (UDIN) is an 18-digit number generated by a practicing Chartered Accountant on the ICAI portal for every audit report and certificate. It verifies authenticity and ensures traceability of certified documents.',
      },
      {
        question: 'What records should management prepare before an audit begins?',
        answer: 'Key documents include the final trial balance, general ledger dumps, bank statements and reconciliations, fixed asset register, inventory valuation, loan agreements, GST and TDS returns with reconciliations, and statutory board minutes.',
      },
    ],
    seo: {
      title: 'Statutory Audit & Tax Audit Under Section 44AB | Deevars',
      description: 'Independent statutory audits, Tax Audits under Section 44AB, and internal assurance services in Delhi by Deevars Chartered Accountants.',
      keywords: ['tax audit 44AB', 'statutory audit', 'ICAI auditing standards', 'CARO 2020', 'audit firm Delhi'],
    },
  },
  {
    id: 'srv-company-incorporation',
    slug: 'company-incorporation',
    title: 'Company Incorporation & Business Setup',
    category: 'Corporate Structuring',
    shortDescription: 'Seamless entity formation in India: Private Limited Company, LLP, OPC, Section 8, and partnership setup with full post-incorporation compliance.',
    fullDescription: 'Starting a new business requires selecting the right legal structure to protect personal assets, facilitate venture funding, and optimize statutory compliance. Deevars guides entrepreneurs and international investors through the entire setup lifecycle — from name reservation on the Ministry of Corporate Affairs (MCA) SPICe+ portal to obtaining PAN, TAN, GST, and initial bank opening.',
    icon: 'Building2',
    featured: true,
    targetAudience: [
      'First-time entrepreneurs and technology founders starting a venture',
      'Sole proprietorships and partnerships looking to convert into Private Limited / LLP',
      'Foreign corporations looking to establish wholly-owned subsidiaries or liaison offices in India',
      'Social enterprises setting up Section 8 non-profit organizations',
    ],
    keyDeliverables: [
      'Digital Signature Certificates (DSC) and Director Identification Numbers (DIN)',
      'RUN / SPICe+ Part A Name Reservation assistance and availability checks',
      'Drafting customized Memorandum of Association (MOA) and Articles of Association (AOA)',
      'Incorporation filing via SPICe+ Part B, AGILE-PRO-S, and e-form INC-9',
      'Certificate of Incorporation (COI), PAN, TAN, EPFO, ESIC, and Professional Tax setup',
      'Commencement of Business certificate (Form INC-20A) filing within 180 days',
    ],
    processSteps: [
      { title: 'Entity Structuring Consultation', description: 'Assessing founder goals, liability, funding plans, and advising between Pvt Ltd, LLP, or OPC.' },
      { title: 'Digital Credentials & Name Approval', description: 'Procurement of DSCs and submission of preferred business names adhering to MCA naming rules.' },
      { title: 'Charter Drafting & Submission', description: 'Drafting tailored MOA/AOA object clauses and submitting SPICe+ comprehensive bundle.' },
      { title: 'Issuance of COI & Bank Assistance', description: 'Receipt of MCA Certificate of Incorporation, PAN/TAN generation, and corporate account opening.' },
    ],
    complianceNotes: [
      'Filing of Form INC-20A (Declaration of Commencement of Business) mandatory within 180 days of incorporation.',
      'First Board Meeting must be held within 30 days of incorporation.',
      'Appointment of first statutory auditor in Form ADT-1 must be completed within 30 days of registration.',
    ],
    faqs: [
      {
        question: 'What is the minimum capital required to incorporate a Private Limited Company?',
        answer: 'Under current MCA regulations, there is no minimum paid-up capital requirement to register a Private Limited Company in India. You can begin with as little as ₹1,000.',
      },
      {
        question: 'How long does the entire incorporation process take?',
        answer: 'With proper KYC documents in order, the end-to-end incorporation generally takes between 5 to 10 working days, subject to MCA portal processing timelines.',
      },
      {
        question: 'Should I choose a Private Limited Company, LLP, or OPC?',
        answer: 'A Private Limited Company suits founders planning to raise equity funding or issue ESOPs. An LLP works well for service firms and joint ventures seeking lower compliance overhead and no dividend distribution complexities. An OPC suits a solo founder who wants limited liability without co-founders.',
      },
      {
        question: 'What documents are required for directors and the registered office?',
        answer: 'Directors need PAN, Aadhaar, a recent passport-size photograph, and identity/address proof (such as a passport, driving licence, or latest bank statement). For the registered office, a recent electricity/utility bill, rent agreement (if rented), and a signed No Objection Certificate (NOC) from the property owner are required.',
      },
      {
        question: 'What mandatory filings are required right after incorporation?',
        answer: 'Within 30 days, the company must hold its first Board Meeting and appoint its first statutory auditor (Form ADT-1). Within 180 days, subscribers must deposit share capital into the company bank account and file Form INC-20A (Commencement of Business) before starting operations.',
      },
      {
        question: 'Can foreign nationals or NRIs incorporate a company in India?',
        answer: 'Yes. Foreign nationals and NRIs can be shareholders and directors of an Indian company, provided at least one director is a resident in India (having stayed in India for at least 182 days during the financial year). Foreign KYC documents generally require apostilling or notarisation.',
      },
    ],
    seo: {
      title: 'Company Incorporation & Business Setup in India | Deevars',
      description: 'Register your Private Limited Company, LLP, or OPC in India with Deevars Chartered Accountants. Fast, compliant, end-to-end incorporation advisory.',
      keywords: ['company registration', 'incorporate private limited', 'LLP registration', 'SPICe+ MCA', 'business setup Delhi'],
    },
  },
  {
    id: 'srv-roc-compliance',
    slug: 'roc-compliance',
    title: 'ROC & Corporate Law Compliance',
    category: 'Corporate Governance',
    shortDescription: 'Annual ROC filings (AOC-4, MGT-7), Director KYC, Board secretarial documentation, and statutory register maintenance.',
    fullDescription: 'The Companies Act 2013 mandates stringent annual and event-based secretarial filings. Defaulting on ROC deadlines attracts heavy per-day penalties and director disqualification risks. Deevars provides proactive corporate secretarial services, ensuring your statutory registers, resolutions, and MCA filings remain strictly up to date.',
    icon: 'Briefcase',
    featured: false,
    targetAudience: [
      'Active Private Limited and Public Limited Companies',
      'LLPs requiring Annual Return (Form 11) and Financial Statement (Form 8) filings',
      'Company Directors requiring annual DIR-3 KYC updates',
      'Companies undergoing structural changes (director appointments, capital expansion, address shifts)',
    ],
    keyDeliverables: [
      'Annual Financial Statement filing in Form AOC-4 / AOC-4 XBRL',
      'Annual Return filing in Form MGT-7 / MGT-7A',
      'Annual Director KYC verification (DIR-3 KYC web / e-form)',
      'LLP Form 11 (Annual Return) and LLP Form 8 (Statement of Accounts)',
      'Preparation of AGM notices, Directors’ Report, and Board Resolutions',
      'Event-based filings: Director change (DIR-12), Capital increase (SH-7), Charge creation (CHG-1)',
    ],
    processSteps: [
      { title: 'Annual Financial Closure', description: 'Reviewing audited financial statements and board approval minutes.' },
      { title: 'Drafting Directors’ Report & Notices', description: 'Compiling statutory board report disclosures, secretarial records, and shareholder notices.' },
      { title: 'Form Compilation & Validation', description: 'Preparing XML/XBRL data for AOC-4, MGT-7, attaching auditor reports and certification.' },
      { title: 'MCA Portal Submission', description: 'Affixing Director and Practicing Professional DSCs, fee payment, and SRN tracking.' },
    ],
    complianceNotes: [
      'AOC-4 due date: Within 30 days of the Annual General Meeting (typically 29th/30th October).',
      'MGT-7 due date: Within 60 days of the AGM (typically 29th November).',
      'DIR-3 KYC due date: 30th September of each financial year.',
      'LLP Form 11 due: 30th May; LLP Form 8 due: 30th October.',
    ],
    faqs: [
      {
        question: 'What are the penalties for late filing of AOC-4 and MGT-7?',
        answer: 'Late filing attracts a statutory additional fee of ₹100 per day of delay per form, with no upper cap, alongside potential penal proceedings against the company and defaulting directors.',
      },
      {
        question: 'Is DIR-3 KYC required even if a director holds no active directorship?',
        answer: 'Yes. Any individual holding an approved DIN (Director Identification Number) must complete annual DIR-3 KYC by 30th September, even if they currently do not hold a directorship.',
      },
      {
        question: 'What are the annual ROC filings required for an LLP?',
        answer: 'Every registered LLP must file Form 11 (Annual Return) by 30th May and Form 8 (Statement of Account & Solvency) by 30th October each year, even if there was no business activity during the year.',
      },
      {
        question: 'What is Form DPT-3 and who needs to file it?',
        answer: 'Form DPT-3 is an annual return filed by companies (except government companies) by 30th June to disclose deposits as well as exempted loans, advances, and outstanding receipts not treated as deposits as at 31st March.',
      },
      {
        question: 'How many Board Meetings must a Private Limited Company hold every year?',
        answer: 'Generally, a Private Limited Company must hold at least 4 Board Meetings per financial year with a maximum gap of 120 days between two consecutive meetings. Small companies, OPCs, and dormant companies may hold at least one meeting in each half of a calendar year with a minimum gap of 90 days.',
      },
      {
        question: 'Are ROC filings required for a company with zero turnover?',
        answer: 'Yes. Even a non-operational or zero-revenue company must maintain statutory compliance — including appointing an auditor, conducting the AGM, and filing annual forms such as AOC-4, MGT-7/7A, and DIR-3 KYC — unless it obtains dormant status or completes strike-off.',
      },
    ],
    seo: {
      title: 'ROC Filing & Corporate Secretarial Compliance | Deevars',
      description: 'Reliable ROC annual filings, AOC-4, MGT-7, DIR-3 KYC, and corporate law advisory by Deevars Chartered Accountants in Delhi.',
      keywords: ['ROC compliance', 'AOC-4 filing', 'MGT-7 filing', 'DIR-3 KYC', 'corporate secretarial services'],
    },
  },
  {
    id: 'srv-payroll-tds-compliance',
    slug: 'payroll-tds-compliance',
    title: 'Payroll, TDS & Statutory Deductions',
    category: 'Statutory Compliance',
    shortDescription: 'Monthly payroll processing, salary tax structuring, quarterly TDS returns (24Q, 26Q), Form 16 issuance, and PF/ESIC compliance.',
    fullDescription: 'Managing an organization’s human capital requires flawless statutory deductor compliance. Deevars provides end-to-end payroll administration combined with rigorous Tax Deducted at Source (TDS) compliance under the Income Tax Act. We safeguard employers against interest under Section 201, late fee penalties under Section 234E, and employee grievances.',
    icon: 'Users',
    featured: false,
    targetAudience: [
      'Employers with 5 to 500+ employees needing structured payroll & TDS management',
      'Entities making contractual, professional, or rent payments subject to TDS under Sec 194C, 194J, 194I',
      'Companies needing automated Form 16 and Form 16A generation from TRACES',
      'Startups needing tax-optimized salary structures for key team members',
    ],
    keyDeliverables: [
      'Monthly payroll calculation, salary slips, and attendance reconciliation',
      'Tax-efficient salary component restructuring (Basic, HRA, LTA, Reimbursements)',
      'Monthly deposit of TDS via Challan ITNS 281 by the 7th of the following month',
      'Preparation and filing of Quarterly TDS Returns (Form 24Q, Form 26Q, Form 27Q)',
      'Downloading and issuance of digitally signed Form 16 (Part A & B) and Form 16A from TRACES',
      'Resolution of TRACES tax demand notices and justification reports',
    ],
    processSteps: [
      { title: 'Monthly Salary Data Verification', description: 'Reviewing employee declarations, investment proofs, variable pay, and leaves.' },
      { title: 'TDS Deduction & Deposit', description: 'Computing exact tax deductions under employee chosen regimes and remitting TDS before the 7th.' },
      { title: 'Quarterly Return Generation', description: 'FVU validation, challan matching with OLTAS, and submission on the Protean (NSDL) portal.' },
      { title: 'Certificate Issuance', description: 'Generating authenticated Form 16 / 16A directly from TRACES for seamless recipient matching.' },
    ],
    complianceNotes: [
      'Monthly TDS deposit deadline: 7th of the following month (30th April for March deductions).',
      'Quarterly TDS Return deadlines: Q1 (31st July), Q2 (31st October), Q3 (31st January), Q4 (31st May).',
      'Late filing fee under Section 234E: ₹200 per day of default until the return is submitted.',
    ],
    faqs: [
      {
        question: 'What is the consequence of not depositing TDS deducted from an employee or contractor?',
        answer: 'Failure to deposit deducted TDS attracts interest at 1.5% per month under Section 201(1A), disallowance of 30% of the expenditure under Section 40(a)(ia), and rigorous prosecution risk under Section 276B.',
      },
      {
        question: 'Can TDS returns be revised if there is an error in PAN or challan amount?',
        answer: 'Yes, correction statements can be filed on the TRACES portal for PAN updates, challan corrections, and addition of unmapped deductees.',
      },
      {
        question: 'What is the difference between Form 24Q, Form 26Q, and Form 27Q?',
        answer: 'Form 24Q reports TDS deducted on employee salaries, Form 26Q covers non-salary payments to Indian residents (such as professional fees, rent, and contractor payments), and Form 27Q reports TDS on specified payments made to non-residents.',
      },
      {
        question: 'When must Form 16 and Form 16A be issued?',
        answer: 'Employers must issue Form 16 (Parts A and B) to employees by 15th June following the financial year. Form 16A for non-salary TDS deductions must be issued within 15 days from the due date of furnishing the corresponding quarterly TDS return.',
      },
      {
        question: 'What is the late fee for delayed quarterly TDS return filing?',
        answer: 'Under Section 234E, delayed filing of a quarterly TDS return attracts a mandatory late fee of ₹200 per day of default until the return is filed, capped at the total TDS amount for that return. Additional penalties under Section 271H may also apply for prolonged non-filing.',
      },
      {
        question: 'Do you handle TDS defaults and short-deduction notices on TRACES?',
        answer: 'Yes. We download and analyse justification reports from TRACES, identify short-deduction, interest, or unconsumed challan mismatches, file correction statements, and help close pending demand notices accurately.',
      },
    ],
    seo: {
      title: 'TDS Return Filing (24Q & 26Q) and Payroll Services | Deevars',
      description: 'Accurate payroll processing, salary tax structuring, and quarterly TDS return filing by Deevars Chartered Accountants in Delhi.',
      keywords: ['TDS return filing', 'Form 24Q', 'Form 26Q', 'payroll services Delhi', 'Form 16 generation'],
    },
  },
  {
    id: 'srv-financial-advisory',
    slug: 'financial-advisory',
    title: 'Financial Advisory, Valuation & Due Diligence',
    category: 'Strategic Advisory',
    shortDescription: 'Business valuation, project reports, bank CMA data, financial due diligence, and capital structuring for investments.',
    fullDescription: 'Strategic business growth, external funding, and debt syndication demand uncompromising financial analytical rigor. Deevars delivers institutional-grade financial modeling, Credit Monitoring Arrangement (CMA) data for bank financing, and independent business valuations adhering to Internationally accepted valuation standards and ICAI guidelines.',
    icon: 'TrendingUp',
    featured: false,
    targetAudience: [
      'Enterprises seeking working capital limits, term loans, or cash credit from commercial banks',
      'Founders raising Angel, Seed, or Series rounds requiring defensible DCF valuation reports',
      'Investors conducting financial and tax due diligence before acquiring a stake in a target firm',
      'Businesses planning restructuring, partner buyouts, or joint ventures',
    ],
    keyDeliverables: [
      'Preparation of comprehensive Detailed Project Reports (DPR) and Bank CMA Data',
      'Business Valuation Reports using Discounted Cash Flow (DCF) & Net Asset Value (NAV)',
      'Financial Due Diligence (FDD) uncovering hidden tax liabilities and historical inaccuracies',
      'Cash flow projections, sensitivity analysis, and debt-service coverage ratio (DSCR) modeling',
      'Advisory on FEMA and RBI compliance for foreign direct investment (FDI / Form FC-GPR)',
      'Transaction advisory and cap table restructuring',
    ],
    processSteps: [
      { title: 'Discovery & Historical Analysis', description: 'Deep audit of 3-5 years historical financial statements, tax filings, and operational metrics.' },
      { title: 'Financial Modeling', description: 'Building rigorous, assumption-tested 3-statement financial models with dynamic sensitivity.' },
      { title: 'Independent Report Compilation', description: 'Drafting defensible valuation report or comprehensive due diligence dossier.' },
      { title: 'Stakeholder & Lender Presentation', description: 'Representing financial presentations before bank credit committees or investment boards.' },
    ],
    complianceNotes: [
      'Valuation reports for equity issuance under Section 56(2)(viib) must be issued by a registered valuer / qualified accountant.',
      'FDI inflows require filing of Form FC-GPR on the RBI FIRMS portal within 30 days of share allotment.',
    ],
    faqs: [
      {
        question: 'What is CMA Data and why do banks require it?',
        answer: 'Credit Monitoring Arrangement (CMA) data is a standardized analysis of past performance and future projected financial statements required by Indian banks to evaluate working capital and term loan requests.',
      },
      {
        question: 'How is business valuation determined for startup fundraising?',
        answer: 'For statutory compliance under Section 56(2)(viib) of the Income Tax Act and Rule 11UA, the Discounted Cash Flow (DCF) method is widely utilized to establish the fair market value of shares.',
      },
      {
        question: 'What is the difference between a DPR and CMA Data?',
        answer: 'A Detailed Project Report (DPR) outlines the business model, market opportunity, capital expenditure, promoters, and execution roadmap for a project or term loan. CMA Data focuses specifically on structured historical and projected financial statements, working capital cycles, and key banking ratios.',
      },
      {
        question: 'When is financial due diligence (FDD) recommended?',
        answer: 'FDD is typically undertaken before an equity investment, business acquisition, or partner buyout. It validates the quality of earnings, working capital health, contingent liabilities, and tax or statutory compliance risks so stakeholders negotiate on verified numbers.',
      },
      {
        question: 'What FEMA compliance applies when receiving foreign equity investment?',
        answer: 'Foreign Direct Investment (FDI) must comply with sectoral caps and pricing guidelines supported by a valuation certificate. Once shares are allotted, Form FC-GPR must be filed on the RBI FIRMS portal within 30 days of allotment to avoid compounding penalties.',
      },
      {
        question: 'What documents are needed to start a valuation or CMA engagement?',
        answer: 'Typically we review 3–5 years of audited financial statements, latest provisional financials, income tax and GST filings, loan sanction letters, cap table details, and realistic business assumptions for revenue and operating costs.',
      },
    ],
    seo: {
      title: 'Financial Advisory, CMA Data & Business Valuation | Deevars',
      description: 'Strategic financial modeling, bank CMA data preparation, business valuation, and due diligence by Deevars Chartered Accountants.',
      keywords: ['CMA data for bank loan', 'business valuation Delhi', 'financial due diligence', 'DCF valuation report', 'financial advisor'],
    },
  },
  {
    id: 'srv-startup-sme-support',
    slug: 'startup-sme-support',
    title: 'Startup & SME Compliance Support',
    category: 'Startup Advisory',
    shortDescription: 'Tailored 360° advisory for early-stage and growth ventures: DPIIT recognition, 80-IAC tax exemption, ESOP design, and Virtual CFO services.',
    fullDescription: 'Early-stage founders must balance rapid product iteration with uncompromising statutory compliance. Falling behind on basic tax or ROC filings can derail future venture funding. Deevars acts as your dedicated fractional finance and compliance department — guiding ventures through DPIIT recognition, Section 80-IAC tax exemptions, ESOP scheme design, and ongoing financial hygiene.',
    icon: 'Rocket',
    featured: true,
    targetAudience: [
      'Early-stage tech startups from ideation to Series A',
      'High-growth SMEs looking for Virtual CFO (vCFO) oversight without hiring a full-time finance executive',
      'Bootstrapped businesses aiming to formalize financial systems for bankability',
      'Founders introducing employee stock option schemes (ESOPs)',
    ],
    keyDeliverables: [
      'DPIIT Startup India Recognition and certification filing',
      'Section 80-IAC 3-year income tax holiday application advisory',
      'Angel Tax exemption verification and compliance documentation',
      'ESOP policy drafting, grant letters, and vesting schedule tracking',
      'Virtual CFO oversight: monthly budget vs. actuals, runway modeling, and unit economics',
      'Consolidated compliance calendar covering GST, TDS, Advance Tax, and MCA filings',
    ],
    processSteps: [
      { title: 'Onboarding & Diagnostic Review', description: 'Reviewing current incorporation status, cap table, tax filings, and outstanding liabilities.' },
      { title: 'Compliance Regularization', description: 'Cleaning up any legacy lapses, aligning books, and establishing automated filing alerts.' },
      { title: 'Incentive Capture', description: 'Applying for eligible government incentives, Startup India benefits, and MSME registrations.' },
      { title: 'Ongoing Virtual CFO Partnership', description: 'Monthly executive reviews to optimize cash burn, runway, and maintain investor-ready books.' },
    ],
    complianceNotes: [
      'Section 80-IAC allows 100% tax exemption for 3 consecutive years out of 10 years for eligible DPIIT recognized startups.',
      'MSME registration (Udyam) provides access to priority bank lending and delayed payment protection under the MSMED Act.',
    ],
    faqs: [
      {
        question: 'What is the Virtual CFO service and what does it cover?',
        answer: 'Our Virtual CFO service provides high-level financial leadership on a fractional basis. We handle financial strategy, cash flow management, investor reporting, budgeting, and statutory governance without the overhead of an in-house full-time CFO.',
      },
      {
        question: 'How does DPIIT Startup recognition benefit my company?',
        answer: 'DPIIT recognized startups receive access to fast-track patent applications, self-certification under labor and environmental laws, eligibility for 80-IAC tax holidays, and exemption from angel tax regulations.',
      },
      {
        question: 'Who is eligible for the Section 80-IAC 3-year tax exemption?',
        answer: 'A Private Limited Company or LLP incorporated on or after 1st April 2016 (within the applicable sunset window), recognised by DPIIT, with turnover not exceeding ₹100 Crores, and certified by the Inter-Ministerial Board (IMB) as an innovative venture may claim a 100% tax deduction on profits for 3 consecutive assessment years out of its first 10 years.',
      },
      {
        question: 'When should a startup put an ESOP policy in place?',
        answer: 'Putting a formal ESOP scheme in place before key senior hires or a priced funding round ensures clean cap-table hygiene, clear vesting and cliff rules, and proper board/shareholder approval under the Companies Act, 2013.',
      },
      {
        question: 'Is Udyam (MSME) registration helpful for startups?',
        answer: 'Yes. Udyam registration is free, quick, and gives eligible startups and SMEs access to priority lending frameworks, government tender relaxations, and delayed-payment protection under the MSMED Act.',
      },
      {
        question: 'How do monthly founder reviews work under Virtual CFO support?',
        answer: 'We close monthly books and deliver a concise executive MIS pack covering revenue, burn rate, cash runway, receivables aging, and upcoming statutory deadlines—followed by a focused review call with the founding team.',
      },
    ],
    seo: {
      title: 'Startup Advisory, DPIIT Recognition & Virtual CFO | Deevars',
      description: 'End-to-end finance, tax, and governance support for Indian startups and SMEs by Deevars Chartered Accountants. Startup India, 80-IAC, and Virtual CFO.',
      keywords: ['startup CA firm', 'DPIIT registration', 'virtual CFO services', 'Section 80-IAC exemption', 'SME financial consultant'],
    },
  },
];

export const FALLBACK_ARTICLES: ArticleItem[] = [
  {
    id: 'art-new-vs-old-tax-regime',
    slug: 'navigating-new-vs-old-tax-regime-guide',
    title: 'New vs. Old Tax Regime in India: A Practical Decision Framework for Individuals & Professionals',
    publishedAt: '2026-03-15T10:00:00.000Z',
    category: 'Income Tax',
    readTime: 6,
    byline: 'Deepesh Varshney, FCA',
    authorRole: 'Founder & Principal, Deevars',
    summary: 'An objective analysis of India’s revised default New Tax Regime versus the deduction-heavy Old Tax Regime, with concrete break-even calculations for FY 2025-26.',
    taxonomies: [
      { id: 't1', name: 'Income Tax', slug: 'income-tax' },
      { id: 't2', name: 'Tax Planning', slug: 'tax-planning' },
      { id: 't3', name: 'Personal Finance', slug: 'personal-finance' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Tax Advisory Insight',
          title: 'New vs. Old Tax Regime in India: A Practical Decision Framework',
          subtitle: 'With the New Tax Regime serving as the statutory default, choosing between both paths requires precise computation of your genuine deductible investments.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'India’s direct taxation framework has undergone structural realignment over recent Finance Acts. The New Tax Regime under Section 115BAC is now the statutory default tax regime for individuals, Hindu Undivided Families (HUFs), Association of Persons (AOPs), and Body of Individuals (BOIs). While the New Regime features streamlined, lower slab rates and a standard deduction of ₹75,000 for salaried employees, it removes traditional exemptions including House Rent Allowance (HRA under Sec 10(13A)), Leave Travel Concession (Sec 10(5)), Chapter VI-A deductions (Sec 80C, 80D), and home loan interest on self-occupied property (Sec 24(b)).',
        },
      },
      {
        id: 'b3',
        type: 'heading',
        data: { text: 'The Mathematical Break-Even Analysis', level: 2 },
      },
      {
        id: 'b4',
        type: 'paragraph',
        data: {
          text: 'Determining the optimal regime is not a matter of guesswork; it is a straightforward mathematical breakeven calculation. If your total eligible deductions (80C, 80D, HRA, Section 24b home loan interest) exceed the breakeven threshold for your income bracket — typically around ₹3.75 Lakhs to ₹4.25 Lakhs for incomes between ₹15 Lakhs and ₹25 Lakhs — the Old Tax Regime will yield a lower tax liability. Conversely, if your deductions are modest, the New Tax Regime unambiguously saves tax while eliminating the cumbersome paperwork of investment proof verification.',
        },
      },
      {
        id: 'b5',
        type: 'quote',
        data: {
          quote: 'Never default to a tax regime based on peer advice. A structured computational comparison before filing is the only way to avoid leaving money on the table.',
          author: 'Deepesh Varshney, FCA',
          role: 'Principal Partner, Deevars',
        },
      },
      {
        id: 'b6',
        type: 'heading',
        data: { text: 'Key Considerations for Business & Professional Taxpayers', level: 2 },
      },
      {
        id: 'b7',
        type: 'list',
        data: {
          ordered: false,
          items: [
            'Salaried individuals can choose between the Old and New Regime each financial year at the time of filing their return under Section 139(1).',
            'Individuals and HUFs with business or professional income (e.g., consultants, freelancers, doctors, proprietary businesses) must file Form 10-IEA prior to the ITR due date to opt for the Old Regime.',
            'Once a business taxpayer opts out of the default New Regime, they can opt back into the New Regime only once in their lifetime, after which they can never return to the Old Regime unless they cease to have business income.',
          ],
        },
      },
      {
        id: 'b8',
        type: 'cta',
        data: {
          title: 'Need a Personalized Tax Regime Evaluation?',
          description: 'Consult with our direct tax practice to calculate your optimal regime and identify compliant tax savings.',
          buttonText: 'Book a Tax Advisory Consultation',
          buttonUrl: '/contact',
        },
      },
    ],
    seo: {
      title: 'New vs Old Tax Regime Guide FY 2025-26 | Deevars CA Firm',
      description: 'Comprehensive analysis of New vs Old Tax Regime in India with breakeven calculations and business taxpayer rules by Deevars Chartered Accountants.',
    },
  },
  {
    id: 'art-gst-itc-reconciliation',
    slug: 'gst-input-tax-credit-reconciliation-rules',
    title: 'Input Tax Credit (ITC) Compliance Under GST: Mastering Rule 37A and GSTR-2B Matching',
    publishedAt: '2026-02-20T11:30:00.000Z',
    category: 'GST Compliance',
    readTime: 7,
    byline: 'Tax Practice Team',
    authorRole: 'Indirect Tax Advisory, Deevars',
    summary: 'A deep dive into statutory conditions for claiming GST Input Tax Credit in India, automated GSTR-2B matching, and handling supplier default under Rule 37A.',
    taxonomies: [
      { id: 't4', name: 'GST', slug: 'gst' },
      { id: 't5', name: 'Compliance', slug: 'compliance' },
      { id: 't6', name: 'Indirect Tax', slug: 'indirect-tax' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Indirect Tax Compliance',
          title: 'Input Tax Credit Compliance Under GST: Rule 37A & GSTR-2B',
          subtitle: 'The GST ecosystem allows zero tolerance for unreflected credits. Proactive vendor reconciliation is now a non-negotiable operational discipline.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'Under India’s Goods and Services Tax law, Input Tax Credit (ITC) is not an entitlement; it is a statutory benefit contingent upon strict fulfillment of the four cumulative conditions stipulated under Section 16(2) of the CGST Act. The insertion of clause (aa) in Section 16(2) definitively linked credit eligibility to the supplier reflecting the corresponding invoice in their outward statement (GSTR-1), which in turn populates the recipient’s auto-drafted Form GSTR-2B.',
        },
      },
      {
        id: 'b3',
        type: 'heading',
        data: { text: 'The Reversal Mandate Under Rule 37A', level: 2 },
      },
      {
        id: 'b4',
        type: 'paragraph',
        data: {
          text: 'A frequent operational pitfall arises when a supplier files their GSTR-1 (allowing the invoice to appear in GSTR-2B), but subsequently defaults on filing GSTR-3B and paying the tax to the Government. Under Rule 37A, if a supplier does not furnish their GSTR-3B for the tax period by 30th September following the end of the financial year, the recipient must reverse the availed ITC on or before 30th November of that subsequent financial year. Failing to reverse by this deadline attracts mandatory interest liability under Section 50.',
        },
      },
      {
        id: 'b5',
        type: 'list',
        data: {
          ordered: false,
          items: [
            'Maintain monthly automated reconciliation between the Purchase Register and auto-populated GSTR-2B.',
            'Categorize mismatches: Missing in 2B (unfiled by vendor), Tax Amount Mismatches, and Ineligible Blocked Credits under Section 17(5).',
            'Institute vendor payment withholding clauses until invoice reflection is verified in GSTR-2B.',
            'Reclaim reversed ITC under Rule 37A in the month the defaulting supplier eventually pays the tax via GSTR-3B.',
          ],
        },
      },
      {
        id: 'b6',
        type: 'cta',
        data: {
          title: 'Resolve GST Notice & ITC Discrepancies',
          description: 'Our indirect tax specialists help businesses automate 2B reconciliations and respond to departmental scrutiny.',
          buttonText: 'Schedule GST Advisory',
          buttonUrl: '/contact',
        },
      },
    ],
    seo: {
      title: 'GST ITC Reconciliation & Rule 37A Guide | Deevars',
      description: 'Understanding Input Tax Credit rules, GSTR-2B reconciliation, and Rule 37A reversal timelines by Deevars Chartered Accountants in India.',
    },
  },
  {
    id: 'art-audit-readiness-checklist',
    slug: 'statutory-audit-readiness-checklist-private-limited',
    title: 'Statutory Audit Readiness: A Practical Year-End Checklist for Indian Private Limited Companies',
    publishedAt: '2026-01-28T09:15:00.000Z',
    category: 'Audit & Assurance',
    readTime: 5,
    byline: 'Deepesh Varshney, FCA',
    authorRole: 'Founder & Principal, Deevars',
    summary: 'Key statutory audit prep steps under the Companies Act 2013: audit trail logs, CARO 2020 reporting, MSME payment disclosures, and statutory reconciliations.',
    taxonomies: [
      { id: 't7', name: 'Statutory Audit', slug: 'statutory-audit' },
      { id: 't8', name: 'Companies Act', slug: 'companies-act' },
      { id: 't9', name: 'Corporate Governance', slug: 'corporate-governance' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Audit & Assurance',
          title: 'Statutory Audit Readiness for Private Limited Companies',
          subtitle: 'A proactive year-end audit checklist eliminates last-minute discrepancies, qualifies reports, and ensures strict adherence to Schedule III and CARO 2020.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'Every company registered in India, regardless of its turnover or profitability, is mandated by the Companies Act 2013 to undergo an annual statutory audit by an independent Chartered Accountant. With regulatory oversight increasingly powered by automated cross-checking between MCA and Income Tax databases, corporate entities must maintain rigorous documentation throughout the fiscal year.',
        },
      },
      {
        id: 'b3',
        type: 'heading',
        data: { text: 'Key Areas of Auditor Focus for FY 2025-26', level: 2 },
      },
      {
        id: 'b4',
        type: 'list',
        data: {
          ordered: false,
          items: [
            'Audit Trail Compliance: Verifying that accounting software operated an uninterrupted edit log feature enabled throughout the entire financial year without tampering.',
            'MSME Payment Verification (Section 43B(h)): Ensuring payments to Micro and Small enterprises registered under Udyam were executed within 45 days (written agreement) or 15 days (no agreement) to avoid tax disallowance.',
            'Related Party Transactions: Cross-verifying transactions against Section 188 provisions and ensuring requisite Board/Shareholder approvals are documented in minute books.',
            'Fixed Assets & Inventory: Reconciling physical verification reports against the Fixed Asset Register and stock valuation records.',
            'Statutory Dues Reconciliation: Verifying that PF, ESIC, Professional Tax, GST, and TDS liabilities were discharged within statutory timeframes.',
          ],
        },
      },
      {
        id: 'b5',
        type: 'cta',
        data: {
          title: 'Prepare Your Company for Annual Audit',
          description: 'Deevars helps companies organize audit files, draft Schedule III financial statements, and satisfy statutory scrutiny.',
          buttonText: 'Speak with an Auditor',
          buttonUrl: '/contact',
        },
      },
    ],
    seo: {
      title: 'Statutory Audit Readiness Checklist for Companies | Deevars',
      description: 'Prepare for annual statutory audit under Companies Act 2013 with Deevars Chartered Accountants. Audit trail, CARO 2020, and MSME payment rules.',
    },
  },
  {
    id: 'art-startup-dpiit-80iac',
    slug: 'dpiit-startup-india-tax-exemption-guide',
    title: 'Startup India DPIIT Recognition & Section 80-IAC Tax Exemption: Complete Eligibility & Process',
    publishedAt: '2026-01-10T14:00:00.000Z',
    category: 'Startup Advisory',
    readTime: 6,
    byline: 'Startup Practice Group',
    authorRole: 'Venture & Corporate Advisory, Deevars',
    summary: 'A definitive guide for founders on obtaining DPIIT recognition, securing the 3-year Section 80-IAC tax holiday, and establishing angel tax exemptions.',
    taxonomies: [
      { id: 't10', name: 'Startups', slug: 'startups' },
      { id: 't11', name: 'Tax Exemption', slug: 'tax-exemption' },
      { id: 't12', name: 'DPIIT', slug: 'dpiit' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Startup Advisory',
          title: 'Startup India DPIIT Recognition & Section 80-IAC Tax Exemption',
          subtitle: 'Unlocking government incentives, Angel Tax safe harbors, and 3-year corporate income tax holidays for emerging innovative enterprises in India.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'India’s startup ecosystem is supported by government policies designed to foster innovative business models and job creation. Central to these incentives is the Startup India Initiative administered by the Department for Promotion of Industry and Internal Trade (DPIIT). Achieving formal DPIIT recognition is the gateway to unlocking major statutory benefits, most notably the 100% tax holiday under Section 80-IAC of the Income Tax Act.',
        },
      },
      {
        id: 'b3',
        type: 'heading',
        data: { text: 'Eligibility Criteria for Section 80-IAC 3-Year Tax Exemption', level: 2 },
      },
      {
        id: 'b4',
        type: 'list',
        data: {
          ordered: false,
          items: [
            'Entity Type: Must be incorporated as a Private Limited Company or Limited Liability Partnership (LLP).',
            'Incorporation Date: Formed on or after April 1, 2016.',
            'Turnover Ceiling: Total annual turnover must not exceed ₹100 Crores in any financial year since inception.',
            'Innovation Test: Must be working towards innovation, development, or commercialization of new products, processes, or services driven by technology or intellectual property, or possess a scalable business model with high employment potential.',
            'Not Formed by Splitting Up: Must not be created through the reconstruction or division of an existing business entity.',
          ],
        },
      },
      {
        id: 'b5',
        type: 'cta',
        data: {
          title: 'Accelerate Your Startup Compliance',
          description: 'Consult with Deevars to verify 80-IAC eligibility, draft DPIIT pitch presentations, and structure investor-ready finances.',
          buttonText: 'Consult Startup Advisors',
          buttonUrl: '/contact',
        },
      },
    ],
    seo: {
      title: 'Startup India DPIIT Recognition & Section 80-IAC Exemption | Deevars',
      description: 'Complete guide to DPIIT recognition and Section 80-IAC 3-year tax exemption for startups in India by Deevars Chartered Accountants.',
    },
  },
  {
    id: 'art-corporate-governance-secretarial-audit',
    slug: 'corporate-governance-secretarial-audit-mca-guidelines',
    title: 'Corporate Governance & Secretarial Vigilance: Navigating Board Disclosures, Related Party Transactions & Annual MCA Filings',
    publishedAt: '2026-03-01T10:00:00.000Z',
    category: 'Corporate Laws',
    readTime: 7,
    byline: 'CS Kavita Parmar',
    authorRole: 'Partner – Corporate Laws & Secretarial Practice, Deevars',
    summary: 'A practitioner’s analysis of Section 188 related party approvals, board report disclosures, secretarial audit compliance under Section 204, and annual ROC filing mandates for Indian corporations.',
    taxonomies: [
      { id: 't13', name: 'Corporate Laws', slug: 'corporate-laws' },
      { id: 't14', name: 'Secretarial Audit', slug: 'secretarial-audit' },
      { id: 't15', name: 'MCA & ROC', slug: 'mca-roc' },
    ],
    blocks: [
      {
        id: 'b1',
        type: 'hero',
        data: {
          badge: 'Corporate Law Advisory',
          title: 'Corporate Governance & Secretarial Vigilance in Indian Companies',
          subtitle: 'With MCA V3 automated scrutiny and strict penalty provisions under the Companies Act 2013, secretarial compliance is now a cornerstone of enterprise risk management.',
        },
      },
      {
        id: 'b2',
        type: 'paragraph',
        data: {
          text: 'The regulatory enforcement posture of the Ministry of Corporate Affairs (MCA) has shifted from passive document receipt to active digital surveillance through the MCA21 V3 platform. Corporate entities, whether private, unlisted public, or subsidiaries of listed entities, face rigorous scrutiny regarding board compositions, timely disclosures of Director interests (Form MBP-1), and strict adherence to secretarial standards issued by the Institute of Company Secretaries of India (ICSI).',
        },
      },
      {
        id: 'b3',
        type: 'heading',
        data: { text: 'Key Focus: Related Party Transactions Under Section 188', level: 2 },
      },
      {
        id: 'b4',
        type: 'paragraph',
        data: {
          text: 'Transactions with related parties require meticulous advance planning. In accordance with Section 188 of the Companies Act 2013 read with Rule 15 of Companies (Meetings of Board and its Powers) Rules, contracts or arrangements entered into without board approval or prior audit committee consent (where applicable) face risk of invalidation, director disqualification, and penal consequences. Ensuring that all transactions are strictly on an ‘arm’s length basis’ supported by transfer pricing or independent benchmark valuation is paramount.',
        },
      },
      {
        id: 'b5',
        type: 'quote',
        data: {
          quote: 'Corporate governance is not a ceremonial compliance box to tick once a year; it is the fiduciary framework that safeguards board members, secures investor trust, and preserves enterprise valuation.',
          author: 'CS Kavita Parmar',
          role: 'Partner – Corporate Laws, Deevars (Ex-Head CS / CS, Central PSUs)',
        },
      },
      {
        id: 'b6',
        type: 'heading',
        data: { text: 'Annual Secretarial & ROC Filing Milestones', level: 2 },
      },
      {
        id: 'b7',
        type: 'list',
        data: {
          ordered: false,
          items: [
            'Form AOC-4 / AOC-4 XBRL: Filing of annual financial statements within 30 days of the Annual General Meeting (AGM).',
            'Form MGT-7 / MGT-7A: Annual return filing reflecting shareholding patterns, directorship tenures, and board meeting frequencies within 60 days of AGM.',
            'Form DIR-3 KYC: Mandatory annual director identification number verification before 30th September.',
            'Form DPT-3: Annual return of deposits and outstanding loans/receipts not treated as deposits before 30th June.',
            'Form MSME-1: Semi-annual returns detailing outstanding payments to Micro and Small enterprises.',
          ],
        },
      },
      {
        id: 'b8',
        type: 'cta',
        data: {
          title: 'Strengthen Your Board Governance & Secretarial Health',
          description: 'Consult with CS Kavita Parmar and our corporate law practice for end-to-end secretarial audits, board resolutions, and MCA compliance.',
          buttonText: 'Consult Corporate Law Practice',
          buttonUrl: '/contact',
        },
      },
    ],
    seo: {
      title: 'Corporate Governance & Secretarial Audit Guide | Deevars',
      description: 'Expert guide to MCA compliance, Section 188 related party transactions, and secretarial audits by CS Kavita Parmar at Deevars.',
    },
  },
];

export const FALLBACK_HOME = {
  id: 'home_page_entry',
  slug: 'home',
  title: 'Deevars — Chartered Accountants',
  seo: {
    title: 'Deevars | Chartered Accountants — Premium Tax, Audit & Advisory Services in Delhi',
    description: 'Deevars is a professional Chartered Accountancy firm in New Delhi providing income tax advisory, GST compliance, statutory audit, company incorporation, and financial advisory.',
  },
  blocks: [
    {
      id: 'blk_hero',
      type: 'hero',
      data: {
        badge: 'ICAI Aligned Practice • Established in New Delhi',
        title: 'Rigorous Financial Clarity & Strategic Tax Advisory for Modern Enterprises',
        subtitle: 'Deevars provides corporate and individual clients with institutional-grade direct taxation, GST compliance, statutory audit, and corporate governance solutions built on accuracy, confidentiality, and technical mastery.',
        primaryCta: { label: 'Book a Consultation', url: '/contact' },
        secondaryCta: { label: 'Explore Practice Areas', url: '/services' },
      },
    },
    {
      id: 'blk_stats',
      type: 'stats',
      data: {
        items: [
          { number: '9+', label: 'Core Practice Disciplines', description: 'Comprehensive coverage from direct tax to corporate structuring' },
          { number: '100%', label: 'Statutory Confidentiality', description: 'Strict adherence to ICAI Code of Ethics and client privacy' },
          { number: 'Zero', label: 'Compliance Oversight', description: 'Proactive tracking of Indian direct & indirect tax deadlines' },
          { number: 'Delhi NCR', label: 'Registered Presence', description: 'Headquartered in Badarpur, New Delhi serving pan-India clients' },
        ],
      },
    },
    {
      id: 'blk_services_overview',
      type: 'cards',
      data: {
        badge: 'Practice Areas',
        title: 'Comprehensive Accounting, Taxation & Governance Capabilities',
        subtitle: 'Our multi-disciplinary practice delivers precision and compliance peace of mind across every stage of the business lifecycle.',
        columns: 3,
        items: FALLBACK_SERVICES.slice(0, 6).map((s) => ({
          title: s.title,
          category: s.category,
          description: s.shortDescription,
          url: `/services/${s.slug}`,
          icon: s.icon,
        })),
      },
    },
    {
      id: 'blk_audience',
      type: 'audience',
      data: {
        badge: 'Who We Serve',
        title: 'Tailored Financial Architecture for Every Enterprise Scale',
        subtitle: 'We align our technical expertise with the specific compliance, reporting, and strategic demands of diverse stakeholders.',
        items: [
          {
            title: 'Salaried Professionals & HNIs',
            description: 'Strategic personal tax planning, capital gains optimization, overseas asset reporting, and defense in scrutiny assessments.',
            icon: 'UserCheck',
          },
          {
            title: 'Startups & Emerging Founders',
            description: 'Seamless entity incorporation, DPIIT recognition, Section 80-IAC exemptions, cap table structuring, and Virtual CFO partnership.',
            icon: 'Rocket',
          },
          {
            title: 'Small & Medium Enterprises (SMEs)',
            description: 'Disciplined cloud bookkeeping, monthly GST filings, input tax credit optimization, payroll TDS, and timely tax audits.',
            icon: 'Building',
          },
          {
            title: 'Established Corporations & LLPs',
            description: 'Statutory audits under Companies Act 2013, internal control evaluations (IFC), ROC secretarial governance, and transactional due diligence.',
            icon: 'Landmark',
          },
        ],
      },
    },
    {
      id: 'blk_why_deevars',
      type: 'features',
      data: {
        badge: 'The Deevars Advantage',
        title: 'Why Leading Businesses Rely on Deevars for Financial Governance',
        subtitle: 'We combine traditional professional prudence with modern technological efficiency to eliminate surprises.',
        items: [
          {
            title: 'Technical Precision & Zero Assumptions',
            description: 'Every computation and filing is rigorously cross-referenced against the latest statutory amendments, notifications, and case law.',
            icon: 'CheckCircle2',
          },
          {
            title: 'Uncompromising Confidentiality',
            description: 'Client records, financial statements, and business data are protected with strict professional secrecy protocols and secure digital infrastructure.',
            icon: 'Lock',
          },
          {
            title: 'Proactive Calendar Management',
            description: 'We track every upcoming advance tax, GST, TDS, and ROC deadline well in advance, protecting your business from penalties and interest.',
            icon: 'CalendarCheck',
          },
          {
            title: 'Accessible Principal Leadership',
            description: 'Direct access to experienced qualified professionals who take the time to understand your unique business context and strategic goals.',
            icon: 'Users2',
          },
        ],
      },
    },
    {
      id: 'blk_process',
      type: 'process',
      data: {
        badge: 'Our Engagement Model',
        title: 'A Structured, Transparent Client Journey',
        subtitle: 'From initial scoping to ongoing advisory, our workflow is transparent, responsive, and predictable.',
        steps: [
          {
            step: '01',
            title: 'Requirement Discovery',
            description: 'We conduct a thorough preliminary discussion to understand your business model, financial requirements, and urgent compliance priorities.',
          },
          {
            step: '02',
            title: 'Compliance & Gap Assessment',
            description: 'Our team reviews historical filings, accounting ledgers, and documentation to pinpoint vulnerabilities and opportunities for tax optimization.',
          },
          {
            step: '03',
            title: 'Execution & Filing',
            description: 'Preparation of precise reconciliations, financial statements, or statutory returns with double-layer verification before submission.',
          },
          {
            step: '04',
            title: 'Ongoing Advisory & Monitoring',
            description: 'Continuous oversight, advance tax alerts, regulatory update briefings, and strategic financial guidance as your enterprise expands.',
          },
        ],
      },
    },
    {
      id: 'blk_quote',
      type: 'quote',
      data: {
        quote: 'Integrity in financial reporting is not merely a statutory obligation — it is the single most valuable asset an enterprise possesses when navigating competitive markets.',
        author: 'Deepesh Varshney, FCA',
        role: 'Founder & Principal, Deevars Chartered Accountants',
      },
    },
    {
      id: 'blk_accordion',
      type: 'accordion',
      data: {
        badge: 'Frequently Asked Questions',
        title: 'Answers to Common Taxation & Compliance Inquiries',
        items: [
          {
            title: 'Where is Deevars located and how can we initiate an engagement?',
            content: 'Our registered office is located at 74, Street No.54, H-2, Block E-3, Badarpur, New Delhi 110044. You can initiate an engagement by scheduling a consultation via our contact page, calling us at +91 95825 37692, or emailing deepesh.varshney@deevars.com. We support both in-person and secure digital consultations for clients across India.',
          },
          {
            title: 'Does Deevars provide ongoing accounting and monthly compliance support?',
            content: 'Yes. We provide complete outsourced accounting, monthly GST filing, payroll processing with TDS compliance, and executive MIS reporting packages for SMEs, startups, and growing enterprises.',
          },
          {
            title: 'How does Deevars handle notices from the Income Tax or GST departments?',
            content: 'Our experienced tax practice analyzes the exact nature of the departmental notice, conducts forensic ledger reconciliations against portal records (AIS/TIS or GSTR-2B), and drafts legally sound, evidence-backed submissions for submission through official faceless portals.',
          },
          {
            title: 'Can you help our early-stage venture incorporate as a Private Limited Company?',
            content: 'Absolutely. We manage the entire lifecycle: DSC issuance, name approval on the SPICe+ portal, customized MOA/AOA drafting, incorporation, PAN/TAN generation, bank account opening, and subsequent commencement of business (INC-20A) filings.',
          },
        ],
      },
    },
    {
      id: 'blk_cta',
      type: 'cta',
      data: {
        title: 'Ready for Clear, Dependable Financial Partnership?',
        description: 'Connect with Deevars to review your corporate or personal tax posture, optimize compliance, and build lasting financial confidence.',
        buttonText: 'Schedule a Professional Consultation',
        buttonUrl: '/contact',
      },
    },
  ],
};

export const cmsClient = {
  async getEntries(type?: string, q?: string) {
    try {
      const params = new URLSearchParams();
      if (type) params.set('type', type);
      if (q) params.set('q', q);
      const res = await fetchCmsApi<{ data: any[]; meta: any }>(`/content?${params.toString()}`);
      if (res.data && res.data.length > 0) return res;
      if (type === 'articles') return { data: FALLBACK_ARTICLES, meta: { total: FALLBACK_ARTICLES.length } };
      if (type === 'services') return { data: FALLBACK_SERVICES, meta: { total: FALLBACK_SERVICES.length } };
      return { data: FALLBACK_ARTICLES, meta: { total: FALLBACK_ARTICLES.length } };
    } catch {
      if (type === 'articles') return { data: FALLBACK_ARTICLES, meta: { total: FALLBACK_ARTICLES.length } };
      if (type === 'services') return { data: FALLBACK_SERVICES, meta: { total: FALLBACK_SERVICES.length } };
      return { data: FALLBACK_ARTICLES, meta: { total: FALLBACK_ARTICLES.length } };
    }
  },

  async getEntry(idOrSlug: string, previewToken?: string) {
    try {
      const params = new URLSearchParams();
      if (previewToken) params.set('previewToken', previewToken);
      const res = await fetchCmsApi<{ data: any }>(`/content/${idOrSlug}?${params.toString()}`);
      if (res.data) return res;
      throw new Error('Not found');
    } catch {
      if (idOrSlug === 'home') return { data: FALLBACK_HOME };
      const foundArticle = FALLBACK_ARTICLES.find((a) => a.slug === idOrSlug || a.id === idOrSlug);
      if (foundArticle) return { data: foundArticle };
      const foundService = FALLBACK_SERVICES.find((s) => s.slug === idOrSlug || s.id === idOrSlug);
      if (foundService) return { data: foundService };
      throw new Error(`Entry ${idOrSlug} not found`);
    }
  },

  async getServices(): Promise<ServiceItem[]> {
    try {
      const res = await this.getEntries('services');
      if (res.data && res.data.length > 0 && res.data[0].keyDeliverables) {
        return res.data as ServiceItem[];
      }
      return FALLBACK_SERVICES;
    } catch {
      return FALLBACK_SERVICES;
    }
  },

  async getService(slug: string): Promise<ServiceItem | null> {
    try {
      const res = await this.getEntry(slug);
      if (res.data) return res.data as ServiceItem;
      return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
    } catch {
      return FALLBACK_SERVICES.find((s) => s.slug === slug) || null;
    }
  },

  async getArticles(): Promise<ArticleItem[]> {
    try {
      const res = await this.getEntries('articles');
      // Only use CMS articles if they appear to be Deevars CA content
      // (check for Indian taxation keywords to distinguish from generic demo content)
      if (res.data && res.data.length > 0) {
        const looksLikeCaContent = res.data.some((a: any) => {
          const title = (a.title || '').toLowerCase();
          const summary = (a.data?.summary || a.summary || '').toLowerCase();
          return title.includes('tax') || title.includes('gst') || title.includes('income') ||
                 title.includes('audit') || title.includes('tds') || title.includes('compliance') ||
                 summary.includes('tax') || summary.includes('gst') || summary.includes('deevars');
        });
        if (looksLikeCaContent) return res.data as ArticleItem[];
      }
      return FALLBACK_ARTICLES;
    } catch {
      return FALLBACK_ARTICLES;
    }
  },

  async getArticle(slug: string): Promise<ArticleItem | null> {
    try {
      const res = await this.getEntry(slug);
      if (res.data) return res.data as ArticleItem;
      return FALLBACK_ARTICLES.find((a) => a.slug === slug) || null;
    } catch {
      return FALLBACK_ARTICLES.find((a) => a.slug === slug) || null;
    }
  },

  async getNavigation(slug = 'main-navigation') {
    try {
      const res = await fetchCmsApi<{ data: any }>(`/navigation/${slug}`);
      if (res.data?.items && res.data.items.length > 0) return res;
      return { data: { items: this.getFallbackNav(slug) } };
    } catch {
      return { data: { items: this.getFallbackNav(slug) } };
    }
  },

  getFallbackNav(slug: string) {
    if (slug === 'footer-navigation') {
      return [
        { title: 'Home', url: '/' },
        { title: 'Services', url: '/services' },
        { title: 'About Firm', url: '/about' },
        { title: 'Insights', url: '/insights' },
        { title: 'Contact', url: '/contact' },
        { title: 'Privacy Policy', url: '/privacy' },
        { title: 'Terms of Use', url: '/terms' },
        { title: 'Regulatory Disclaimer', url: '/disclaimer' },
      ];
    }
    return [
      { title: 'Home', url: '/' },
      { title: 'Services', url: '/services' },
      { title: 'About', url: '/about' },
      { title: 'Insights', url: '/insights' },
      { title: 'Contact', url: '/contact' },
    ];
  },

  async getSettings() {
    try {
      const res = await fetchCmsApi<{
        site?: { name?: string; domain?: string; branding?: { logoUrl?: string; logoDarkUrl?: string; faviconUrl?: string; primaryColor?: string } };
        branding?: { logoUrl?: string; logoDarkUrl?: string; faviconUrl?: string; primaryColor?: string };
        settings?: Record<string, any>;
      }>('/settings');
      return res;
    } catch {
      return {
        site: {
          name: DEEVARS_FIRM_INFO.name,
          domain: 'deevars.com',
          branding: {
            logoUrl: '' as string | undefined,
            logoDarkUrl: '' as string | undefined,
            faviconUrl: '' as string | undefined,
            primaryColor: '#0B132B',
            accentColor: '#D4AF37',
          },
        },
        branding: {
          logoUrl: '' as string | undefined,
          logoDarkUrl: '' as string | undefined,
          faviconUrl: '' as string | undefined,
          primaryColor: '#0B132B',
          accentColor: '#D4AF37',
        },
        settings: {
          site_title: 'Deevars | Chartered Accountants',
          site_tagline: DEEVARS_FIRM_INFO.tagline,
          site_logo: '',
          site_logo_dark: '',
          office_address: DEEVARS_FIRM_INFO.registeredOffice,
          phone: DEEVARS_FIRM_INFO.phonePrimary,
          email: DEEVARS_FIRM_INFO.emailPrimary,
        } as Record<string, any>,
      };
    }
  },

  async submitContactForm(formData: {
    fullName: string;
    email: string;
    phone: string;
    serviceCategory: string;
    entityType?: string;
    message: string;
    _honeypot?: string;
    website_url_hp?: string;
  }) {
    return await fetchCmsApi<{ success: boolean; message: string; submissionId?: string; referenceId?: string }>(
      '/forms/form_contact/submissions',
      {
        method: 'POST',
        body: JSON.stringify(formData),
      }
    );
  },
};
