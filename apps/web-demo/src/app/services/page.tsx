import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Phone, Mail, MapPin, Clock, MessageSquare, FileSearch, ClipboardCheck } from 'lucide-react';
import { cmsClient, DEEVARS_FIRM_INFO } from '@/lib/cms-client';
import { getServiceImage } from '@/lib/service-images';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { ServicesFilter } from '@/components/services-filter';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Chartered Accountancy Practice Areas & Services | Deevars',
  description:
    'Chartered Accountancy services in New Delhi: income tax advisory, GST compliance, audit, accounting, company incorporation, ROC filings, payroll and TDS, financial advisory and startup support.',
  openGraph: {
    title: 'Chartered Accountancy Practice Areas & Services | Deevars',
    description:
      'Explore the practice areas of Deevars & Co., Chartered Accountants: taxation, audit, corporate compliance and business advisory.',
    url: 'https://deevars.com/services',
  },
  alternates: { canonical: 'https://deevars.com/services' },
};

const STEPS = [
  { icon: MessageSquare, title: 'Tell us what you need', desc: 'Call, email or use the enquiry form. Share your situation in plain words.' },
  { icon: FileSearch, title: 'We review and scope', desc: 'We look at your records and agree what work is required and what information we need.' },
  { icon: ClipboardCheck, title: 'We deliver and support', desc: 'We carry out the work and remain available for queries as the engagement continues.' },
];

export default async function ServicesPage() {
  const services = await cmsClient.getServices();
  const heroImages = services
    .map((s) => ({ slug: s.slug, title: s.title, src: getServiceImage(s.slug) }))
    .filter((s) => s.src)
    .slice(0, 3);

  return (
    <div className="bg-[#F6F8FC] dark:bg-[#0d0e11] text-[#00296b] dark:text-[#f1f0fb] transition-colors duration-300">
      {/* HERO */}
      <section className="bg-white dark:bg-[#0d0e11] border-b border-[#00296b]/10 dark:border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 dot-grid opacity-30 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <Breadcrumbs tone="light" items={[{ label: 'Services' }]} />
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center pt-6 pb-16 lg:pb-20">
            <div className="space-y-6">
              <span className="section-label">Our Services</span>
              <h1 className="text-[26px] sm:text-[32px] lg:text-[38px] xl:text-[42px] font-medium tracking-[-0.018em] leading-[1.22] text-[#00296b] dark:text-white font-display">
                Tax, audit and compliance,{' '}
                <em className="font-editorial font-semibold text-[1.09em] bg-gradient-to-r from-[#00296b] via-[#003f88] to-[#00509d] dark:from-white dark:via-blue-100 dark:to-blue-200 bg-clip-text text-transparent pr-1 block mt-1">
                  under one roof
                </em>
              </h1>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
                From return filing to statutory audit, Deevars supports individuals, startups and
                businesses with {services.length} practice areas. Choose a service to see what we do,
                who it is for and how we work.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" className="btn-primary !px-7 !py-3.5">
                  Book a Consultation <ArrowRight className="h-4 w-4" />
                </Link>
                <a href={`tel:${DEEVARS_FIRM_INFO.phonePrimary.replace(/\s+/g, '')}`} className="btn-outline !px-7 !py-3.5">
                  <Phone className="h-4 w-4" /> {DEEVARS_FIRM_INFO.phonePrimary}
                </a>
              </div>
            </div>

            {/* Image collage */}
            <div className="relative h-[22rem] sm:h-[26rem] hidden md:block" aria-hidden="true">
              {heroImages.map((img, i) => (
                <div
                  key={img.slug}
                  className="absolute rounded-2xl overflow-hidden shadow-2xl border-4 border-white dark:border-[#15171c] bg-[#E8EFF7] dark:bg-[#15171c]"
                  style={{
                    width: i === 0 ? '62%' : '52%',
                    aspectRatio: '4 / 3',
                    top: ['0%', '34%', '58%'][i],
                    left: ['0%', '46%', '8%'][i],
                    transform: `rotate(${[-3, 3, -2][i]}deg)`,
                    zIndex: 3 - i,
                  }}
                >
                  <Image src={img.src!} alt="" fill sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover" priority={i === 0} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* GRID */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto">
            <span className="section-label">Practice Areas</span>
            <h2 className="heading-lg mt-2 font-display">Find the service you need</h2>
          </div>
          <ServicesFilter services={services} />
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-white dark:bg-[#0d0e11] py-16 px-4 sm:px-6 border-y border-[#00296b]/10 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="section-label">How it works</span>
            <h2 className="heading-lg mt-2 font-display dark:text-white">Getting started is simple</h2>
          </div>
          <ol className="grid md:grid-cols-3 gap-6">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="rounded-2xl bg-[#F6F8FC] dark:bg-[#15171c] border border-[#00296b]/10 dark:border-white/10 p-7 relative">
                  <span className="absolute top-5 right-6 text-5xl font-black text-[#00296b]/[0.06] dark:text-white/[0.06] select-none leading-none font-display">0{i + 1}</span>
                  <div className="h-12 w-12 rounded-2xl bg-white dark:bg-white/[0.06] border border-[#00296b]/10 dark:border-white/10 flex items-center justify-center text-[#00296b] dark:text-blue-200 mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg mb-1.5 font-display text-[#00296b] dark:text-white">{s.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto rounded-3xl bg-[#040e23] p-8 sm:p-12 relative overflow-hidden shadow-2xl border border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#00509d_0%,#003f88_28%,#00296b_58%,#040e23_100%)] opacity-95 pointer-events-none" aria-hidden="true" />
          <div className="relative grid lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-5">
              <span className="section-label !text-blue-200 before:!bg-gradient-to-r before:!from-blue-200 before:!to-[#00509d]">Not sure where to start?</span>
              <h2 className="heading-lg !text-white font-display">Tell us your requirement and we will point you to the right service.</h2>
              <p className="text-sm text-blue-100/80 leading-relaxed max-w-md">
                If your needs span several areas, we can scope a combined engagement for you.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/contact" style={{ backgroundColor: '#ffffff', color: '#00296b' }} className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold shadow-md hover:-translate-y-0.5 transition-all">Request a Consultation <ArrowRight className="h-4 w-4" /></Link>
                <a href={`mailto:${DEEVARS_FIRM_INFO.emailPrimary}`} className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold border border-white/25 text-white hover:bg-white/10 transition-colors">
                  <Mail className="h-4 w-4" /> Email Us
                </a>
              </div>
            </div>
            <ul className="space-y-4 text-sm text-blue-100/90">
              <li className="flex gap-3"><Phone className="h-4 w-4 text-blue-200 mt-0.5 shrink-0" /> {DEEVARS_FIRM_INFO.phonePrimary} · {DEEVARS_FIRM_INFO.phoneLandline}</li>
              <li className="flex gap-3"><Mail className="h-4 w-4 text-blue-200 mt-0.5 shrink-0" /> {DEEVARS_FIRM_INFO.emailPrimary}</li>
              <li className="flex gap-3"><MapPin className="h-4 w-4 text-blue-200 mt-0.5 shrink-0" /> {DEEVARS_FIRM_INFO.registeredOffice}</li>
              <li className="flex gap-3"><Clock className="h-4 w-4 text-blue-200 mt-0.5 shrink-0" /> {DEEVARS_FIRM_INFO.workingHours}</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
