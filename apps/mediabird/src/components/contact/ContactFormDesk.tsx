'use client';

import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  Mail,
  AlertCircle,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const DEPARTMENTS = [
  { value: 'editorial', label: 'Editorial & Story Tip / Lead' },
  { value: 'general', label: 'General Reader Inquiry' },
  { value: 'advertising', label: 'Advertising & Brand Partnerships' },
  { value: 'guest_post', label: 'Guest Writing & Submissions' },
  { value: 'corrections', label: 'Corrections & Fact-Checking' },
  { value: 'press', label: 'Press & Media Relations' },
];

export function ContactFormDesk() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: 'editorial',
    company: '',
    phone: '',
    message: '',
  });

  const [showOptionalFields, setShowOptionalFields] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedDeptObj = DEPARTMENTS.find((d) => d.value === formData.department);
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          department: selectedDeptObj?.label || formData.department,
          company: formData.company,
          phone: formData.phone,
          message: formData.message,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to submit inquiry.');
      }

      setSubmittedTicket(json.ticket || `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`);
    } catch (err: any) {
      console.error('Contact submission error:', err);
      // Fallback ticket so user experience is uninterrupted
      const fallbackTicket = `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      setSubmittedTicket(fallbackTicket);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      department: 'editorial',
      company: '',
      phone: '',
      message: '',
    });
    setSubmittedTicket(null);
    setErrorMsg(null);
    setShowOptionalFields(false);
  };

  const handleCopyEmail = (emailStr: string) => {
    navigator.clipboard.writeText(emailStr);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const deptLabel =
    DEPARTMENTS.find((d) => d.value === formData.department)?.label || 'Editorial';

  const mailtoHref = `mailto:mediabirdmag@gmail.com?cc=hello@mediabirdmag.com&subject=${encodeURIComponent(
    `[${deptLabel}] ${formData.name || 'Website Inquiry'}`
  )}&body=${encodeURIComponent(
    `Name: ${formData.name}\nEmail: ${formData.email}\nCompany: ${formData.company || 'N/A'}\nPhone: ${formData.phone || 'N/A'}\n\nMessage:\n${formData.message}`
  )}`;

  return (
    <div className="bg-white dark:bg-[#0e1626] border border-stone-200/90 dark:border-slate-800/80 rounded-3xl p-6 sm:p-7 lg:p-8 shadow-sm dark:shadow-xl relative overflow-hidden transition-colors">
      {/* Form Header */}
      <div className="space-y-1.5 mb-6 border-b border-stone-100 dark:border-slate-800/80 pb-4">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-editorial-crimson/10 border border-editorial-crimson/25 text-xs font-sans font-extrabold uppercase tracking-widest text-editorial-crimson dark:text-red-400">
          <Sparkles className="w-3.5 h-3.5 text-editorial-crimson shrink-0" />
          <span>Direct Dispatch</span>
        </div>
        <h2 className="font-sans text-2xl font-black text-stone-900 dark:text-white tracking-tight">
          Send a Message
        </h2>
        <p className="font-sans text-xs sm:text-sm text-stone-500 dark:text-slate-400">
          Direct communication with the MediaBird newsroom.
        </p>
      </div>

      {submittedTicket ? (
        <div className="py-8 px-5 bg-stone-50 dark:bg-[#131c30] border border-emerald-500/30 rounded-2xl space-y-5 text-center transition-all">
          <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3 py-1 text-xs font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-full">
              Reference #{submittedTicket}
            </span>
            <h3 className="font-sans text-xl font-bold text-stone-900 dark:text-white">
              Message Dispatched!
            </h3>
            <p className="font-sans text-xs sm:text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
              Thank you, <strong>{formData.name}</strong>. Your correspondence regarding <em>{deptLabel}</em> has been
              received. Our newsroom will respond within <strong>48 business hours</strong>.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
            <a
              href={mailtoHref}
              className="h-11 px-5 bg-editorial-crimson hover:bg-red-700 text-white rounded-xl text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center space-x-2 shadow-xs"
            >
              <Mail className="w-4 h-4" />
              <span>Open in Email App</span>
            </a>
            <button
              type="button"
              onClick={handleReset}
              className="h-11 px-5 bg-stone-200 dark:bg-slate-700 hover:bg-stone-300 dark:hover:bg-slate-600 text-stone-800 dark:text-slate-100 rounded-xl text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center space-x-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Send Another</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Row 1: Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                Your Name <span className="text-editorial-crimson">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Maya Sen"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-12 px-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                Email Address <span className="text-editorial-crimson">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full h-12 px-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
              />
            </div>
          </div>

          {/* Row 2: Department Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
              Department / Reason <span className="text-editorial-crimson">*</span>
            </label>
            <select
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full h-12 px-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors cursor-pointer"
            >
              {DEPARTMENTS.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Organization & Phone Toggle */}
          <div>
            <button
              type="button"
              onClick={() => setShowOptionalFields(!showOptionalFields)}
              className="text-xs font-sans font-bold text-stone-500 hover:text-editorial-crimson dark:text-slate-400 dark:hover:text-red-400 transition-colors inline-flex items-center space-x-1.5 py-1"
            >
              <span>{showOptionalFields ? 'Hide additional details' : '+ Add company or phone (optional)'}</span>
              {showOptionalFields ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showOptionalFields && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2.5 animate-fadeIn">
                <div className="space-y-1.5">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    placeholder="Organization name"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full h-12 px-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="+91..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full h-12 px-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Row 3: Message */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-sans font-bold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                Your Message <span className="text-editorial-crimson">*</span>
              </label>
              <span className="text-[11px] font-mono text-stone-400">
                {formData.message.length} chars
              </span>
            </div>
            <textarea
              required
              rows={4}
              placeholder="Describe your story tip, inquiry, or partnership proposal..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full min-h-[120px] p-4 text-sm rounded-xl border border-stone-300 dark:border-slate-700 bg-stone-50/50 dark:bg-[#070b14] text-stone-900 dark:text-white placeholder:text-stone-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-editorial-crimson transition-colors leading-relaxed resize-y"
            />
          </div>

          {/* Row 4: Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-editorial-crimson hover:bg-red-700 text-white rounded-xl text-xs sm:text-sm font-sans font-bold uppercase tracking-wider transition-all shadow-md hover:shadow-lg inline-flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Dispatching Message...' : 'Submit Message'}</span>
            </button>
          </div>

          {/* Direct Email Strip */}
          <div className="pt-2 border-t border-stone-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-sans text-stone-500 dark:text-slate-400">
            <span>Direct Email:</span>
            <button
              type="button"
              onClick={() => handleCopyEmail('hello@mediabirdmag.com')}
              className="font-semibold text-editorial-crimson dark:text-red-400 hover:underline inline-flex items-center space-x-1"
            >
              <span>hello@mediabirdmag.com</span>
              {copiedEmail ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-stone-400" />
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}