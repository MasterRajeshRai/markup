import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck, CheckCircle2, Lock, MapPin, Phone, Mail, ArrowRight,
  Award, Users2, Scale, Building, Landmark, Briefcase, FileCheck,
  Compass, Eye, HeartHandshake, Globe2, ChevronRight, Check
} from 'lucide-react';
import { DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Us | Deepesh Varshney & Co. (Deevars) Chartered Accountants',
  description:
    'Deepesh Varshney & Co. (FRN: 032436N) is an ICAI-registered Chartered Accountancy firm in Delhi & NCR. Led by CA Deepesh Varshney and CS Kavita Parmar, offering statutory audit, Ind AS advisory, corporate laws, and taxation.',
  openGraph: {
    title: 'About Us | Deepesh Varshney & Co. Chartered Accountants',
    description:
      'Firm profile, ICAI registration, core values, and comprehensive leadership profiles of CA Deepesh Varshney, CS Kavita Parmar, and the senior professional team.',
    url: 'https://deevars.com/about',
  },
};

const SECTORS = [
  'FinTech & Banking', 'AgriTech & EdTech', 'Real Estate & Infrastructure',
  'Manufacturing & Heavy Industries', 'FMCG & Retail', 'E-Commerce & Marketplaces',
  'Healthcare & Pharmaceuticals', 'Telecom & Information Technology', 'NGOs, Societies & Trusts',
  'Startups & Venture Backed SMEs', 'Insurance & NBFCs', 'Export-Import Businesses'
];

export default function AboutPage() {
  return (
    <div className="bg-[#F8F9FE] text-[#1e1045] pb-16">
      {/* ── 1. HERO SECTION ── */}
      <section className="bg-white border-b border-purple-100 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-20 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-14 lg:pb-16 relative">
          <Breadcrumbs tone="light" items={[{ label: 'About Us' }]} />

          <div className="max-w-3xl space-y-4 pt-4">
            <span className="section-label">ICAI Firm Reg. No: {DEEVARS_FIRM_INFO.frn}</span>
            <h1 className="heading-xl text-[#1e1045] font-display">
              About Deepesh Varshney &amp; Co.{' '}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#3a0ca3] via-[#3f37c9] to-[#4361ee]">
                Chartered Accountants
              </span>
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-normal">
              Registered with The Institute of Chartered Accountants of India (ICAI), Deepesh Varshney &amp; Co. delivers institutional-grade statutory audit, direct and indirect taxation, corporate secretarial governance, and Ind AS advisory.
            </p>
          </div>

          {/* Firm Registry Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8">
            <div className="bg-[#F8F9FE] p-4 rounded-xl border border-purple-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Profession</span>
              <span className="text-sm font-extrabold text-[#1e1045]">{DEEVARS_FIRM_INFO.designation}</span>
            </div>
            <div className="bg-[#F8F9FE] p-4 rounded-xl border border-purple-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Registration</span>
              <span className="text-sm font-extrabold text-[#3a0ca3]">FRN: {DEEVARS_FIRM_INFO.frn}</span>
            </div>
            <div className="bg-[#F8F9FE] p-4 rounded-xl border border-purple-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Status</span>
              <span className="text-sm font-extrabold text-[#1e1045]">{DEEVARS_FIRM_INFO.status}</span>
            </div>
            <div className="bg-[#F8F9FE] p-4 rounded-xl border border-purple-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Locations</span>
              <span className="text-sm font-extrabold text-[#1e1045]">Delhi &amp; Haryana</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. FIRM OVERVIEW & PHOTO ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div className="space-y-5">
            <span className="section-label">Firm Overview</span>
            <h2 className="heading-lg font-display">Steady Approach to High-Quality Professional Services</h2>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Deepesh Varshney &amp; Co. is a team of young, passionate, and energetic professionals committed to high-standard execution. We combine big-firm rigor with the personalized attention of an agile advisory practice.
            </p>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              We believe in a steady, systematic approach that builds long-term mutual trust. Through transparent business dealings, cutting-edge financial technology, and strict adherence to ICAI standards, we offer a completely confidential and secure environment for our clients&apos; data.
            </p>

            <div className="pt-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#1e1045] mb-3">Our Responsibilities Towards the Nation</h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-white p-4 rounded-xl border border-purple-100">
                Today, India stands as a global priority destination for business and investment. When foreign and domestic investors establish enterprises in India, they rely on ethical professionals. As responsible citizens and statutory custodians, we uphold national values and present India&apos;s financial ecosystem with utmost credibility.
              </p>
            </div>
          </div>

          {/* Group Photo */}
          <div className="relative">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-purple-50">
              <Image
                src="/team/team-group.jpg"
                alt="Deepesh Varshney & Co. Leadership and Team"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="glass-pill p-4 rounded-xl shadow-lg mt-3 text-center text-xs font-bold text-[#1e1045] border border-purple-100">
              Partners &amp; Key Professionals of Deepesh Varshney &amp; Co.
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. CORE VALUES: MISSION, VISION, ETHICS ── */}
      <section className="bg-white py-16 px-4 sm:px-6 border-y border-purple-100">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Foundation</span>
            <h2 className="heading-lg mt-1.5 font-display">Our Core Values &amp; Guiding Philosophy</h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="dv-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] flex items-center justify-center mb-4">
                  <Compass className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base text-[#1e1045] mb-2 font-display">Our Mission</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  To provide reliable professional services with uncompromised integrity, technical excellence, and strict confidentiality tailored to each client&apos;s statutory requirements.
                </p>
              </div>
            </div>

            <div className="dv-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-purple-50 text-[#3f37c9] flex items-center justify-center mb-4">
                  <Eye className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base text-[#1e1045] mb-2 font-display">Our Vision</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  To establish a comprehensive, single-window platform for clients for all their accounting, taxation, audit, and corporate governance needs while advancing the CA profession.
                </p>
              </div>
            </div>

            <div className="dv-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#4361ee] flex items-center justify-center mb-4">
                  <Scale className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base text-[#1e1045] mb-2 font-display">Our Beliefs</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  We believe deeply in moral grounding and accept that there are no shortcuts to delivering enduring, high-quality professional accounting and advisory services.
                </p>
              </div>
            </div>

            <div className="dv-card p-6 rounded-2xl flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-[#EDE9FE] text-[#3a0ca3] flex items-center justify-center mb-4">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="font-bold text-base text-[#1e1045] mb-2 font-display">Our Ethics</h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  We never compromise on the regulatory code of conduct. We strictly abide by professional ethics and restrain from any act that might discredit the profession.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. LEADERSHIP PROFILES (HIGHLIGHTING CA DEEPESH VARSHNEY & CS KAVITA PARMAR) ── */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Firm Leadership</span>
            <h2 className="heading-lg mt-1.5 font-display">Distinguished Partners &amp; Practice Leaders</h2>
            <p className="text-sm text-gray-600 mt-2">
              Combining Big-Four audit acumen with central PSU secretarial governance experience.
            </p>
          </div>

          {/* KEY PROFILE 1: CA DEEPESH VARSHNEY */}
          <div className="dv-card rounded-3xl p-8 sm:p-12 border-2 border-purple-100 shadow-xl overflow-hidden grid lg:grid-cols-[300px_1fr] gap-10 items-start">
            <div className="space-y-4 text-center lg:text-left">
              <div className="relative aspect-[4/5] w-64 max-w-full mx-auto rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-purple-50">
                <Image
                  src="/team/ca-deepesh-varshney.jpg"
                  alt="CA Deepesh Varshney, Founder & Managing Partner"
                  fill
                  sizes="300px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-black text-2xl text-[#1e1045] font-display">CA Deepesh Varshney</h3>
                <p className="text-xs font-bold text-[#3f37c9] uppercase tracking-wider mt-0.5">FCA · Founder &amp; Managing Partner</p>
                <p className="text-xs text-gray-500 font-medium mt-1">B.Com (Hons), MFC, FCA (2010 Batch)</p>
              </div>
              <div className="flex justify-center lg:justify-start gap-2 pt-1">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">15+ Years Exp.</span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-blue-100 text-[#3a0ca3]">Ex-Price Waterhouse</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="prose text-xs sm:text-sm text-gray-600 leading-relaxed space-y-3">
                <p>
                  A Fellow member of <strong>The Institute of Chartered Accountants of India (ICAI)</strong> since 2010, CA Deepesh Varshney is an Honors Graduate in Commerce from <strong>Aligarh Muslim University (2005)</strong> and holds a post-graduate <strong>Master of Finance &amp; Control (MFC)</strong> degree (2007).
                </p>
                <p>
                  He completed his foundational articleship with <strong>R. Kothari &amp; Company</strong>, before joining the core Assurance Practice of <strong>Price Waterhouse (PW)</strong> — one of the world&apos;s leading Big Four firms — where he served for more than five years. At PW, he managed the statutory audits of prominent Indian conglomerates and multinational entities. He later associated with <strong>Ravi Rajan &amp; Company</strong>, further expanding his statutory audit and corporate advisory practice.
                </p>
                <p>
                  Leading Deepesh Varshney &amp; Co. since 2018, he advises clients extensively on <strong>Indian Accounting Standards (Ind AS)</strong> implementation, transition from Indian GAAP, group financial consolidation, and Internal Financial Controls (IFC) design gaps.
                </p>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1e1045] mb-2.5">Key Areas of Practice</h4>
                <div className="grid sm:grid-cols-2 gap-2 text-xs text-gray-700">
                  {[
                    'Statutory, Internal & Tax Audits (Sec 44AB)',
                    'Ind AS Implementation & Group Reporting',
                    'Internal Financial Controls (IFC) & Risk Matrix',
                    'Direct Taxation & Scrutiny Representation',
                    'Lender Financial Advisor (LFA) for Financing Cos',
                    'Forensic Audits & Certifications for Listed Cos',
                  ].map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* KEY PROFILE 2: CS KAVITA PARMAR */}
          <div className="dv-card rounded-3xl p-8 sm:p-12 border-2 border-purple-100 shadow-xl overflow-hidden grid lg:grid-cols-[300px_1fr] gap-10 items-start">
            <div className="space-y-4 text-center lg:text-left">
              <div className="relative aspect-[4/5] w-64 max-w-full mx-auto rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-purple-50">
                <Image
                  src="/team/cs-kavita-parmar.jpg"
                  alt="CS Kavita Parmar, Partner - Corporate Laws & Secretarial Services"
                  fill
                  sizes="300px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-black text-2xl text-[#1e1045] font-display">CS Kavita Parmar</h3>
                <p className="text-xs font-bold text-[#3f37c9] uppercase tracking-wider mt-0.5">Partner – Corporate Laws &amp; Secretarial</p>
                <p className="text-xs text-gray-500 font-medium mt-1">Associate Member, ICSI (2010 Batch)</p>
              </div>
              <div className="flex justify-center lg:justify-start gap-2 pt-1">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#3a0ca3] border border-[#3f37c9]/20">15+ Years Exp.</span>
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-purple-100 text-[#3a0ca3]">Ex-PSU Head CS</span>
              </div>
            </div>

            <div className="space-y-5">
              <div className="prose text-xs sm:text-sm text-gray-600 leading-relaxed space-y-3">
                <p>
                  CS Kavita Parmar is an Associate Member of <strong>The Institute of Company Secretaries of India (ICSI)</strong>, having qualified in 2010, with over 15 years of distinguished professional experience in corporate laws, secretarial practice, and governance.
                </p>
                <p>
                  Prior to joining Deepesh Varshney &amp; Co., she served as <strong>Head – Company Secretary / Company Secretary</strong> across prestigious Central and State Public Sector Undertakings (PSUs), including:
                </p>
                <ul className="text-xs text-gray-600 space-y-1 pl-4 list-disc">
                  <li><strong>NHPTL:</strong> JV of NTPC, POWERGRID, NHPC, CPRI and DVC.</li>
                  <li><strong>NHIDCL:</strong> Ministry of Road Transport &amp; Highways, Govt. of India.</li>
                  <li><strong>DTIDC:</strong> Govt. of NCT of Delhi Undertaking.</li>
                  <li><strong>WAPCOS Limited:</strong> Ministry of Jal Shakti, Govt. of India.</li>
                </ul>
                <p>
                  She possesses hands-on experience in <strong>IPO processes up to Draft Red Herring Prospectus (DRHP) filing with SEBI</strong>, Mergers &amp; Acquisitions (M&amp;A) due diligence, and direct liaison with Government Ministries, Ministry of Power, and the Comptroller &amp; Auditor General of India (CAG).
                </p>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-[#1e1045] mb-2.5">Key Areas of Practice</h4>
                <div className="grid sm:grid-cols-2 gap-2 text-xs text-gray-700">
                  {[
                    'Corporate Law Advisory under Companies Act 2013',
                    'IPO Advisory & SEBI Capital Market Compliance',
                    'Mergers & Acquisitions (M&A) Due Diligence',
                    'Board/General Meetings, Agendas & Minutes',
                    'ROC & XBRL Filings, Statutory Registers',
                    'Vigil Mechanism (Whistle Blower) Implementation',
                  ].map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#3f37c9] shrink-0" />
                      <span>{skill}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* REST OF THE SENIOR TEAM */}
          <div className="space-y-6 pt-4">
            <h3 className="heading-md text-[#1e1045] font-display">Senior Professional Team</h3>
            <div className="grid md:grid-cols-2 gap-8">
              {/* CA HIMANSHU GUPTA */}
              <div className="dv-card rounded-2xl p-6 flex flex-col sm:flex-row gap-6 items-start">
                <div className="relative aspect-[3/4] w-28 shrink-0 rounded-xl overflow-hidden shadow-md bg-purple-50 border border-purple-100">
                  <Image
                    src="/team/ca-himanshu-gupta.jpg"
                    alt="CA Himanshu Gupta"
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <div>
                    <h4 className="font-bold text-lg text-[#1e1045] font-display">CA Himanshu Gupta</h4>
                    <p className="text-xs font-bold text-[#3f37c9]">FCA · 2011 Batch (14 Years Exp.)</p>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Fellow member of ICAI with 14 years in assurance, audit, and tax. Handled internal audits of print media giants (Times of India, Business Standard), manufacturing (Jai Pee Group), and logistics (VRL Logistics).
                  </p>
                  <p className="text-[11px] font-semibold text-gray-500">
                    Expertise: Statutory &amp; Bank Audits, ABC Print Media Certification, SOP Drafting, IFC.
                  </p>
                </div>
              </div>

              {/* CA VIKAS MITTAL */}
              <div className="dv-card rounded-2xl p-6 flex flex-col sm:flex-row gap-6 items-start">
                <div className="relative aspect-[3/4] w-28 shrink-0 rounded-xl overflow-hidden shadow-md bg-purple-50 border border-purple-100">
                  <Image
                    src="/team/ca-vikas-mittal.jpg"
                    alt="CA Vikas Mittal"
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-2">
                  <div>
                    <h4 className="font-bold text-lg text-[#1e1045] font-display">CA Vikas Mittal</h4>
                    <p className="text-xs font-bold text-[#3f37c9]">ACA · 2015 Batch (10 Years Exp.)</p>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Associate member of ICAI with a decade of expertise in accounting, taxation, and assurance. Conducted internal audits and physical stock verification of manufacturing units and service sectors.
                  </p>
                  <p className="text-[11px] font-semibold text-gray-500">
                    Expertise: Tax Audits, Bank Statutory Audits, Stock Audits, Company Incorporation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. SECTOR EXPERIENCE ── */}
      <section className="bg-white py-16 px-4 sm:px-6 border-t border-purple-100">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Multi-Industry Exposure</span>
            <h2 className="heading-lg mt-1.5 font-display">Sectors We Specialize In</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Deep professional acumen across fast-growing startup sectors and established traditional industries.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {SECTORS.map((sec, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl bg-[#F8F9FE] border border-purple-100 hover:border-[#3f37c9] hover:bg-[#EDE9FE] transition-all flex items-center gap-2.5 text-xs font-bold text-[#1e1045]"
              >
                <div className="h-2 w-2 rounded-full bg-[#3a0ca3]" />
                <span>{sec}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. OFFICE LOCATIONS & CTA ── */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#1e1045] via-[#240046] to-[#1e1045] p-8 sm:p-12 text-white grid lg:grid-cols-2 gap-10 items-center shadow-2xl">
          <div className="space-y-4">
            <span className="section-label !text-[#4cc9f0] before:!bg-gradient-to-r before:!from-[#4cc9f0] before:!to-[#3f37c9]">Two NCR Offices</span>
            <h2 className="heading-lg !text-white leading-tight font-display">Visit Us or Request a Consultation</h2>
            <p className="text-xs sm:text-sm text-purple-200/80 leading-relaxed max-w-md">
              We provide both in-person consultations at our offices in Delhi &amp; Haryana and seamless digital advisory for clients across India.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link href="/contact" className="btn-primary">
                Book a Consultation <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !border-white/30 !text-white !bg-transparent hover:!bg-white/10">
                Call {DEEVARS_FIRM_INFO.phonePrimary}
              </a>
            </div>
          </div>

          <div className="space-y-4 text-xs sm:text-sm text-purple-200/90 border-t lg:border-t-0 lg:border-l border-white/15 pt-6 lg:pt-0 lg:pl-10">
            <div>
              <p className="font-extrabold text-[#4cc9f0] uppercase tracking-wider mb-1">Delhi Head Office</p>
              <p className="leading-relaxed">{DEEVARS_FIRM_INFO.registeredOffice}</p>
            </div>
            <div className="pt-2">
              <p className="font-extrabold text-[#4cc9f0] uppercase tracking-wider mb-1">Haryana Branch Office</p>
              <p className="leading-relaxed">{DEEVARS_FIRM_INFO.branchOfficeHaryana}</p>
            </div>
            <div className="pt-2 flex flex-col gap-1 text-purple-300/70">
              <p>Direct: {DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</p>
              <p>Email: {DEEVARS_FIRM_INFO.emailPrimary}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
