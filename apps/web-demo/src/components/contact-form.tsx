'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  Video,
  Phone,
  Building2,
  Copy,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { cmsClient, FALLBACK_SERVICES } from '@/lib/cms-client';

const ENTITY_TYPES = [
  'Individual / Salaried Professional',
  'Startup Founder / Emerging Business',
  'Proprietorship / Partnership Firm',
  'Small & Medium Enterprise (SME)',
  'Private Limited / Public Limited Company',
  'Limited Liability Partnership (LLP)',
  'Non-Resident Indian (NRI) / Foreign Firm',
];

type ConsultationMode = 'Video Consultation' | 'Phone Call' | 'In-Person (Delhi NCR)';

const MODE_OPTIONS: {
  value: ConsultationMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { value: 'Video Consultation', label: 'Video Call', icon: Video },
  { value: 'Phone Call', label: 'Phone Call', icon: Phone },
  { value: 'In-Person (Delhi NCR)', label: 'In-Person', icon: Building2 },
];

export function ContactForm({ preselectedService = '' }: { preselectedService?: string }) {
  const serviceOptions = useMemo(() => {
    const base = [
      ...FALLBACK_SERVICES.map((s) => s.title),
      'General Financial Advisory Consultation',
    ];
    if (preselectedService && !base.includes(preselectedService)) {
      return [preselectedService, ...base];
    }
    return base;
  }, [preselectedService]);

  const initialService =
    preselectedService && serviceOptions.includes(preselectedService)
      ? preselectedService
      : serviceOptions[0];

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    entityType: 'Private Limited / Public Limited Company',
    serviceCategory: initialService,
    consultationMode: 'Video Consultation' as ConsultationMode,
    message: '',
    _honeypot: '',
    website_url_hp: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }
    const cleanPhone = formData.phone.replace(/[\s\-+()]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      errs.phone = 'Please provide a valid contact number.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = 'Please share a brief outline of your requirement (min 10 characters).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('loading');
    setFeedbackMessage('');

    try {
      const enrichedMessage = `[Preferred Mode: ${formData.consultationMode}]\n\n${formData.message.trim()}`;
      const res = await cmsClient.submitContactForm({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        serviceCategory: formData.serviceCategory,
        entityType: formData.entityType,
        message: enrichedMessage,
        _honeypot: formData._honeypot,
        website_url_hp: formData.website_url_hp,
      });

      if (res.success) {
        setStatus('success');
        setReferenceId(res.referenceId || '');
        setFeedbackMessage(
          res.message || 'Your inquiry has been securely received by our practice desk.'
        );
      } else {
        setStatus('error');
        setFeedbackMessage(
          res.message || 'We could not submit your request at the moment. Please contact our office directly.'
        );
      }
    } catch {
      setStatus('error');
      setFeedbackMessage(
        'A network error occurred while submitting your request. Please call or email our office directly.'
      );
    }
  };

  const handleCopyRef = async () => {
    if (!referenceId) return;
    try {
      await navigator.clipboard.writeText(referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const baseInputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-[#F6F8FC]/80 dark:bg-[#0d0e11] border text-[13.5px] text-[#00296b] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#111318] focus:outline-none focus:ring-4 transition-all';

  const getFieldClass = (hasError: boolean) =>
    `${baseInputClass} ${
      hasError
        ? 'border-red-400 dark:border-red-500/80 focus:border-red-500 focus:ring-red-500/10'
        : 'border-[#00296b]/12 dark:border-white/10 hover:border-[#00296b]/25 dark:hover:border-white/20 focus:border-[#003f88] dark:focus:border-blue-400 focus:ring-[#003f88]/10 dark:focus:ring-blue-400/10'
    }`;

  if (status === 'success') {
    return (
      <div className="p-8 sm:p-10 rounded-2xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/12 dark:border-white/10 text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-emerald-500/12 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold text-[#00296b] dark:text-white font-display">
            Inquiry Received
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
            {feedbackMessage}
          </p>
        </div>
        {referenceId && (
          <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#15171c] border border-[#00296b]/12 dark:border-white/10 text-xs font-mono text-slate-600 dark:text-slate-300">
            <span>
              Ref ID: <strong className="text-[#00296b] dark:text-white">{referenceId}</strong>
            </span>
            <button
              type="button"
              onClick={handleCopyRef}
              className="p-1 rounded-md hover:bg-[#F6F8FC] dark:hover:bg-white/10 text-slate-500 dark:text-slate-300 transition-colors cursor-pointer"
              title="Copy reference ID"
            >
              {copiedRef ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Preferred mode:{' '}
          <span className="font-semibold text-[#00296b] dark:text-slate-200">
            {formData.consultationMode}
          </span>
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setReferenceId('');
              setFormData({
                fullName: '',
                email: '',
                phone: '',
                entityType: 'Private Limited / Public Limited Company',
                serviceCategory: initialService,
                consultationMode: 'Video Consultation',
                message: '',
                _honeypot: '',
                website_url_hp: '',
              });
            }}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-[#00296b]/15 dark:border-white/15 bg-white dark:bg-[#15171c] text-xs font-bold text-[#00296b] dark:text-white hover:bg-[#E8EFF7] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  const messageLen = formData.message.trim().length;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Hidden honeypots for bot mitigation */}
      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="_honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={formData._honeypot}
          onChange={(e) => setFormData({ ...formData, _honeypot: e.target.value })}
        />
        <input
          type="text"
          name="website_url_hp"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_url_hp}
          onChange={(e) => setFormData({ ...formData, website_url_hp: e.target.value })}
        />
      </div>

      {status === 'error' && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Segmented Single-Track Consultation Mode Toggle */}
      <div className="space-y-2">
        <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          Meeting Preference
        </span>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F6F8FC] dark:bg-[#0d0e11] border border-[#00296b]/10 dark:border-white/10">
          {MODE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = formData.consultationMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setFormData({ ...formData, consultationMode: option.value })}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#00296b] dark:bg-white text-white dark:text-[#00296b] shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#00296b] dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
            Full Name <span className="text-[#00509d] dark:text-blue-300">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            placeholder="Rajesh Sharma"
            value={formData.fullName}
            onChange={(e) => {
              setFormData({ ...formData, fullName: e.target.value });
              clearFieldError('fullName');
            }}
            className={getFieldClass(Boolean(errors.fullName))}
          />
          {errors.fullName && (
            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{errors.fullName}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
            Email Address <span className="text-[#00509d] dark:text-blue-300">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="rajesh@company.com"
            value={formData.email}
            onChange={(e) => {
              setFormData({ ...formData, email: e.target.value });
              clearFieldError('email');
            }}
            className={getFieldClass(Boolean(errors.email))}
          />
          {errors.email && (
            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{errors.email}</p>
          )}
        </div>
      </div>

      {/* Phone & Entity Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="phone" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
            Phone Number <span className="text-[#00509d] dark:text-blue-300">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={(e) => {
              setFormData({ ...formData, phone: e.target.value });
              clearFieldError('phone');
            }}
            className={getFieldClass(Boolean(errors.phone))}
          />
          {errors.phone && (
            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{errors.phone}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="entityType" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
            Entity Profile
          </label>
          <div className="relative">
            <select
              id="entityType"
              value={formData.entityType}
              onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
              className={`${getFieldClass(false)} appearance-none pr-9 cursor-pointer`}
            >
              {ENTITY_TYPES.map((type, idx) => (
                <option key={idx} value={type} className="bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white">
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Practice Area */}
      <div className="space-y-1.5">
        <label htmlFor="serviceCategory" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
          Practice Area
        </label>
        <div className="relative">
          <select
            id="serviceCategory"
            value={formData.serviceCategory}
            onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
            className={`${getFieldClass(false)} appearance-none pr-9 cursor-pointer`}
          >
            {serviceOptions.map((srv, idx) => (
              <option key={idx} value={srv} className="bg-white dark:bg-[#15171c] text-[#00296b] dark:text-white">
                {srv}
              </option>
            ))}
          </select>
          <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Requirement Brief */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="message" className="block text-xs font-semibold text-[#00296b] dark:text-slate-200">
            Requirement Brief <span className="text-[#00509d] dark:text-blue-300">*</span>
          </label>
          <span
            className={`text-[10.5px] font-medium tabular-nums ${
              messageLen >= 10
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {messageLen >= 10 ? 'Ready to send' : `${messageLen}/10 min`}
          </span>
        </div>
        <textarea
          id="message"
          rows={4}
          required
          placeholder="Briefly describe your notice reference, audit timeline, incorporation plan, or compliance query..."
          value={formData.message}
          onChange={(e) => {
            setFormData({ ...formData, message: e.target.value });
            clearFieldError('message');
          }}
          className={`${getFieldClass(Boolean(errors.message))} resize-y min-h-[112px]`}
        />
        {errors.message && (
          <p className="text-[11px] font-medium text-red-600 dark:text-red-400">{errors.message}</p>
        )}
      </div>

      {/* Submit + Confidentiality Row */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
          <ShieldCheck className="h-3.5 w-3.5 text-[#003f88] dark:text-blue-300 shrink-0 mt-0.5" />
          <span>Handled strictly under the ICAI Code of Ethics &amp; client confidentiality.</span>
        </p>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="group shrink-0 inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold bg-[#00296b] hover:bg-[#003f88] dark:bg-white dark:hover:bg-slate-100 text-white dark:text-[#00296b] shadow-[0_8px_24px_rgba(0,41,107,0.18)] dark:shadow-none hover:-translate-y-0.5 transition-all cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed disabled:translate-y-0"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <span>Request Consultation</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
