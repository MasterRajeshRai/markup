'use client';

import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { cmsClient } from '@/lib/cms-client';

const SERVICE_OPTIONS = [
  'Income Tax & Tax Advisory',
  'GST Registration & Monthly Compliance',
  'Accounting, Bookkeeping & MIS Reporting',
  'Statutory Audit & Tax Audit (Sec 44AB)',
  'Company Incorporation & Business Setup',
  'ROC Annual Filing & Corporate Secretarial',
  'Payroll, TDS Filing & Statutory Deductions',
  'Financial Advisory & Business Valuation',
  'Startup Support & DPIIT Recognition',
  'General Financial Advisory Consultation',
];

const ENTITY_TYPES = [
  'Individual / Salaried Professional',
  'Startup Founder / Emerging Business',
  'Proprietorship / Partnership Firm',
  'Small & Medium Enterprise (SME)',
  'Private Limited / Public Limited Company',
  'Limited Liability Partnership (LLP)',
  'Non-Resident Indian (NRI) / Foreign Firm',
];

export function ContactForm({ preselectedService = '' }: { preselectedService?: string }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    entityType: 'Private Limited / Public Limited Company',
    serviceCategory: preselectedService || SERVICE_OPTIONS[0],
    message: '',
    _honeypot: '',
    website_url_hp: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }
    const cleanPhone = formData.phone.replace(/[\s\-\+\(\)]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      errs.phone = 'Please provide a valid contact number.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errs.message = 'Please provide brief details of your requirement (min 10 characters).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setStatus('loading');
    setFeedbackMessage('');

    try {
      const res = await cmsClient.submitContactForm({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        serviceCategory: formData.serviceCategory,
        entityType: formData.entityType,
        message: formData.message.trim(),
        _honeypot: formData._honeypot,
        website_url_hp: formData.website_url_hp,
      });

      if (res.success) {
        setStatus('success');
        setReferenceId(res.referenceId || '');
        setFeedbackMessage(
          res.message || 'Your inquiry has been successfully transmitted to our practice partners.'
        );
      } else {
        setStatus('error');
        setFeedbackMessage(
          res.message || 'An error occurred while transmitting your request. Please call our office directly.'
        );
      }
    } catch {
      setStatus('error');
      setFeedbackMessage(
        'A network connection error occurred. Please contact us directly at our office phone numbers.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
        <div className="h-14 w-14 rounded-full bg-[#10B981] text-white flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-gray-900 font-display">Inquiry Successfully Received</h3>
          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-md mx-auto">
            {feedbackMessage}
          </p>
        </div>
        {referenceId && (
          <div className="p-3 rounded-xl bg-white border border-emerald-200 inline-block text-xs font-mono text-gray-700">
            Reference Tracking ID: <strong className="text-[#3a0ca3]">{referenceId}</strong>
          </div>
        )}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setFormData({
                fullName: '',
                email: '',
                phone: '',
                entityType: 'Private Limited / Public Limited Company',
                serviceCategory: preselectedService || SERVICE_OPTIONS[0],
                message: '',
                _honeypot: '',
                website_url_hp: '',
              });
            }}
            className="text-xs font-bold text-[#3a0ca3] hover:underline"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Full Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label htmlFor="fullName" className="block text-xs font-bold text-[#1e1045]">
            Full Name <span className="text-[#3f37c9]">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            placeholder="e.g. Rajesh Sharma"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#1e1045] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.fullName ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#3f37c9]'
            }`}
          />
          {errors.fullName && <p className="text-[11px] text-red-500">{errors.fullName}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="block text-xs font-bold text-[#1e1045]">
            Work / Personal Email <span className="text-[#3f37c9]">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="e.g. rajesh@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#1e1045] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.email ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#3f37c9]'
            }`}
          />
          {errors.email && <p className="text-[11px] text-red-500">{errors.email}</p>}
        </div>
      </div>

      {/* Phone & Entity Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label htmlFor="phone" className="block text-xs font-bold text-[#1e1045]">
            Contact Phone <span className="text-[#3f37c9]">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="e.g. +91 98765 43210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#1e1045] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.phone ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#3f37c9]'
            }`}
          />
          {errors.phone && <p className="text-[11px] text-red-500">{errors.phone}</p>}
        </div>

        <div className="space-y-1">
          <label htmlFor="entityType" className="block text-xs font-bold text-[#1e1045]">
            Entity / Client Profile
          </label>
          <select
            id="entityType"
            value={formData.entityType}
            onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-[#1e1045] focus:outline-none focus:border-[#3f37c9] transition-colors"
          >
            {ENTITY_TYPES.map((type, idx) => (
              <option key={idx} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Practice Area Selection */}
      <div className="space-y-1">
        <label htmlFor="serviceCategory" className="block text-xs font-bold text-[#1e1045]">
          Primary Practice Area of Inquiry
        </label>
        <select
          id="serviceCategory"
          value={formData.serviceCategory}
          onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-[#1e1045] focus:outline-none focus:border-[#3f37c9] transition-colors"
        >
          {SERVICE_OPTIONS.map((srv, idx) => (
            <option key={idx} value={srv}>
              {srv}
            </option>
          ))}
        </select>
      </div>

      {/* Message / Brief */}
      <div className="space-y-1">
        <label htmlFor="message" className="block text-xs font-bold text-[#1e1045]">
          Requirement Details &amp; Background <span className="text-[#3f37c9]">*</span>
        </label>
        <textarea
          id="message"
          rows={4}
          required
          placeholder="Brief details regarding your tax notice, statutory audit requirements, incorporation structuring, or pending filings..."
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#1e1045] placeholder-gray-400 focus:outline-none transition-colors ${
            errors.message ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#3f37c9]'
          }`}
        />
        {errors.message && <p className="text-[11px] text-red-500">{errors.message}</p>}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={status === 'loading'}
          className="btn-primary w-full justify-center !py-3.5 !text-sm cursor-pointer disabled:opacity-70 flex items-center gap-2"
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Transmitting Consultation Request...</span>
            </>
          ) : (
            <>
              <span>Schedule Professional Consultation</span>
              <Send className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <p className="text-[11px] text-gray-500 text-center pt-1">
        Under strict ICAI Code of Ethics, all shared records and information remain confidential.
      </p>
    </form>
  );
}
