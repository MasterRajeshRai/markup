'use client';

import React, { useState } from 'react';
import {
  Send,
  Copy,
  Check,
  Mail,
  ExternalLink,
  Sparkles,
  FileText,
  User,
  Link as LinkIcon,
  HelpCircle,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    question: 'How long does it take for editors to review a submission?',
    answer:
      'We typically review all incoming pitches and complete drafts within 48 to 72 business hours. If your piece is accepted or if we need revisions, an editor will contact you via email with detailed notes.',
  },
  {
    question: 'Can I pitch an article idea before writing the full piece?',
    answer:
      'Yes, absolutely! We encourage pitching first. Send a 2-paragraph synopsis explaining your central thesis, why this topic matters right now, and outline 3–4 key sub-headings you plan to cover.',
  },
  {
    question: 'Are guest contributions paid?',
    answer:
      'Media Bird Magazine operates a dedicated guest contributor program for independent thinkers, industry practitioners, and specialized writers seeking an authoritative editorial platform with dofollow author attribution. For commissioned investigative journalism fellowships, pitch our primary newsroom at mediabirdmag@gmail.com.',
  },
  {
    question: 'Do you accept AI-generated submissions?',
    answer:
      'No. In line with our “Telling It Slow, Saying It Right!” ethos, all submissions must be written by humans with genuine expertise and verifiable primary sourcing. Automated boilerplate or raw AI-generated content is automatically rejected.',
  },
  {
    question: 'Can I republish my article on my personal blog or Medium later?',
    answer:
      'We require a 30-day exclusive publication window starting from the date of publication on Media Bird Magazine. After 30 days, you may republish on your personal site with a mandatory canonical link citing Media Bird Magazine as the original source.',
  },
];

export function GuestPostPitchDesk() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    vertical: 'Culture',
    headline: '',
    draftUrl: '',
    synopsis: '',
    bio: '',
  });

  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [ticketNumber, setTicketNumber] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const headlineLen = formData.headline.length;
  const isHeadlineLong = headlineLen > 65;

  const generatedPitchText = `Subject: [Guest Post Pitch] ${formData.headline || 'Proposed Title'} - ${formData.vertical}

Dear Media Bird Editorial Team,

I would like to submit an editorial guest pitch for Media Bird Magazine's ${formData.vertical} vertical.

• Propose Title: ${formData.headline || '[Your Working Title]'}
• Author: ${formData.name || '[Your Name]'} (${formData.email || '[Your Email]'})
• Target Vertical: ${formData.vertical}
• Google Docs / Draft URL: ${formData.draftUrl || '[Insert Google Docs link with comment access]'}

Pitch Synopsis:
${formData.synopsis || '[Summary of the thesis, core argument, and why it matters now for Media Bird readers.]'}

Author Bio & Links:
${formData.bio || '[Short 50-100 word bio and links to portfolio / social profiles]'}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedPitchText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const mailtoHref = `mailto:hello@mediabirdmag.com?cc=mediabirdmag@gmail.com&subject=${encodeURIComponent(
    `[Guest Post Pitch] ${formData.headline || 'Proposed Title'} - ${formData.vertical}`
  )}&body=${encodeURIComponent(generatedPitchText)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!formData.name.trim() || !formData.email.trim() || !formData.headline.trim()) {
      setSubmitError('Please fill out your Name, Email, and Working Title.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formSlug: 'guest-post',
          name: formData.name.trim(),
          email: formData.email.trim(),
          vertical: formData.vertical,
          headline: formData.headline.trim(),
          draftUrl: formData.draftUrl.trim(),
          synopsis: formData.synopsis.trim(),
          bio: formData.bio.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setSubmitError(data?.error || 'Could not submit your pitch. Please try again.');
        return;
      }
      setTicketNumber(data.ticket || null);
      setSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || 'Network error submitting pitch. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* 1. INTERACTIVE PITCH & SUBMISSION DESK */}
      <div
        id="pitch-desk"
        className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-sm dark:shadow-xl relative overflow-hidden transition-colors"
      >
        <div className="max-w-3xl space-y-3 mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
            <Sparkles className="w-3.5 h-3.5 text-editorial-crimson shrink-0" />
            <span>Interactive Pitch Desk</span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 dark:text-white tracking-tight">
            Craft &amp; Submit Your Pitch
          </h2>
          <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-400 leading-relaxed">
            Fill out the details below to format your editorial pitch. You can submit it directly through our desk,
            copy the formatted template, or launch your prefilled email client in one click.
          </p>
        </div>

        {submitted ? (
          <div className="p-8 bg-stone-50 dark:bg-[#131c30] border border-emerald-500/30 rounded-2xl space-y-5 text-center max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="font-sans text-xl font-bold text-stone-900 dark:text-white">
                Pitch Recorded Successfully!
              </h3>
              <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-300">
                Thank you, <strong>{formData.name}</strong>. Your pitch for <em>&ldquo;{formData.headline}&rdquo;</em> in{' '}
                <strong>{formData.vertical}</strong> has been logged in our editorial queue
                {ticketNumber ? (
                  <>
                    {' '}under ticket <span className="font-mono font-bold text-editorial-crimson">{ticketNumber}</span>
                  </>
                ) : null}
                . Our editors have been notified via email and will review your pitch within 48&ndash;72 hours.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <a
                href={mailtoHref}
                className="px-5 py-2.5 bg-editorial-crimson hover:bg-red-700 text-white rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-2"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Pitch Email Now</span>
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 bg-stone-200 dark:bg-slate-700 hover:bg-stone-300 dark:hover:bg-slate-600 text-stone-800 dark:text-slate-100 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors"
              >
                Edit Details
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Form Column */}
            <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                    Editorial Vertical *
                  </label>
                  <select
                    value={formData.vertical}
                    onChange={(e) => setFormData({ ...formData, vertical: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  >
                    <option value="Culture">Culture (Art, Literature, Film)</option>
                    <option value="Leisure">Leisure (Slow Living, Coffee, Design)</option>
                    <option value="Newscast">Newscast (Public Policy, Reforms)</option>
                    <option value="Odyssey">Odyssey (Science, AI Ethics, Future)</option>
                    <option value="Rendezvous">Rendezvous (Profiles, Changemakers)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                      Working Title *
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        isHeadlineLong ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-stone-400'
                      }`}
                    >
                      {headlineLen}/55 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Short, punchy headline (< 55 chars)"
                    value={formData.headline}
                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                  {isHeadlineLong && (
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 flex items-center space-x-1">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>Guideline suggests under 55 characters for optimal social engagement.</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                  Google Docs / Draft Link (with comment access)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://docs.google.com/document/d/..."
                    value={formData.draftUrl}
                    onChange={(e) => setFormData({ ...formData, draftUrl: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                  <LinkIcon className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                  Pitch Thesis &amp; Synopsis (Why this story matters now)
                </label>
                <textarea
                  rows={4}
                  placeholder="Summarize your central argument, evidence, sources, and outline 3-4 subheadings..."
                  value={formData.synopsis}
                  onChange={(e) => setFormData({ ...formData, synopsis: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                  Author Bio &amp; Portfolio Links (50–100 words)
                </label>
                <textarea
                  rows={2}
                  placeholder="Short bio, publications you have written for, and links to your website/social profiles..."
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                />
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-editorial-crimson hover:bg-red-700 disabled:opacity-60 text-white rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg inline-flex items-center space-x-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting Pitch...' : 'Submit Pitch Directly'}</span>
                </button>

                <a
                  href={mailtoHref}
                  className="px-5 py-3 bg-[#052c54] hover:bg-[#083b6e] text-white rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-2"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Open in Email Client</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-3 bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-stone-800 dark:text-slate-200 rounded-full text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center space-x-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-emerald-600 dark:text-emerald-400">Template Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Template</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Live Template Preview Column */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4 bg-stone-50 dark:bg-[#070b14] border border-stone-200 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-sans font-extrabold uppercase tracking-widest text-stone-500 dark:text-slate-400 flex items-center space-x-1.5">
                    <FileText className="w-3.5 h-3.5 text-editorial-crimson" />
                    <span>Live Pitch Preview</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-stone-200 dark:bg-slate-800 text-stone-700 dark:text-slate-300">
                    hello@mediabirdmag.com
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-[#0e1626] border border-stone-200/80 dark:border-slate-800 font-mono text-[11px] sm:text-xs text-stone-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap overflow-y-auto max-h-[380px] shadow-xs select-all">
                  {generatedPitchText}
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 dark:border-slate-800 text-xs font-sans text-stone-500 dark:text-slate-400 space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-editorial-crimson shrink-0" />
                  <span>Auto-formats subject line with vertical and working title</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-editorial-crimson shrink-0" />
                  <span>Dispatches to both hello@mediabirdmag.com &amp; newsroom</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. FREQUENTLY ASKED QUESTIONS ACCORDION */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <div className="inline-flex items-center space-x-1.5 text-xs font-sans font-bold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Contributor FAQ</span>
          </div>
          <h2 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400">
            Everything you need to know before submitting a guest post to Media Bird Magazine.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.question}
                className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full text-left px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between space-x-4 hover:bg-stone-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <span className="font-sans text-sm sm:text-base font-bold text-stone-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-stone-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'transform rotate-180 text-editorial-crimson dark:text-red-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm font-sans text-stone-600 dark:text-slate-300 leading-relaxed border-t border-stone-100 dark:border-slate-800/60 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}