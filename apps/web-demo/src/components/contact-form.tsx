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
        'Unable to submit inquiry at this time. Please contact us directly at deepesh.varshney@deevars.com or +91 95825 37692.'
      );
    }
  };

  if (status === 'success') {
    return (
      <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-4">
        <div className="h-12 w-12 rounded-full bg-[#66AC4C] text-white flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-xl font-bold text-[#023C6C]">Inquiry Transmitted Successfully</h3>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            {feedbackMessage}
          </p>
        </div>
        {referenceId && (
          <div className="inline-block px-3 py-1.5 rounded-lg bg-white border border-emerald-200 text-xs font-mono font-bold text-[#023C6C]">
            Reference ID: {referenceId}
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
            className="text-xs font-bold text-[#66AC4C] hover:underline"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {status === 'error' && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50 flex items-start gap-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
          <p>{feedbackMessage}</p>
        </div>
      )}

      {/* Invisible Anti-spam Honeypots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="_honeypot">Leave blank</label>
        <input
          id="_honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData._honeypot}
          onChange={(e) => setFormData({ ...formData, _honeypot: e.target.value })}
        />
        <input
          id="website_url_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_url_hp}
          onChange={(e) => setFormData({ ...formData, website_url_hp: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div className="space-y-1">
          <label htmlFor="fullName" className="block text-xs font-bold text-[#023C6C]">
            Full Name <span className="text-[#66AC4C]">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            required
            placeholder="e.g. Rajesh Sharma"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#023C6C] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.fullName ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#66AC4C]'
            }`}
          />
          {errors.fullName && <p className="text-[11px] text-red-500">{errors.fullName}</p>}
        </div>

        {/* Email Address */}
        <div className="space-y-1">
          <label htmlFor="email" className="block text-xs font-bold text-[#023C6C]">
            Email Address <span className="text-[#66AC4C]">*</span>
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="name@company.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#023C6C] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.email ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#66AC4C]'
            }`}
          />
          {errors.email && <p className="text-[11px] text-red-500">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Contact Phone */}
        <div className="space-y-1">
          <label htmlFor="phone" className="block text-xs font-bold text-[#023C6C]">
            Phone / Mobile Number <span className="text-[#66AC4C]">*</span>
          </label>
          <input
            id="phone"
            type="tel"
            required
            placeholder="+91 98765 43210"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#023C6C] placeholder-gray-400 focus:outline-none transition-colors ${
              errors.phone ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#66AC4C]'
            }`}
          />
          {errors.phone && <p className="text-[11px] text-red-500">{errors.phone}</p>}
        </div>

        {/* Entity / Client Type */}
        <div className="space-y-1">
          <label htmlFor="entityType" className="block text-xs font-bold text-[#023C6C]">
            Entity / Client Profile
          </label>
          <select
            id="entityType"
            value={formData.entityType}
            onChange={(e) => setFormData({ ...formData, entityType: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-[#023C6C] focus:outline-none focus:border-[#66AC4C] transition-colors"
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
        <label htmlFor="serviceCategory" className="block text-xs font-bold text-[#023C6C]">
          Primary Practice Area of Inquiry
        </label>
        <select
          id="serviceCategory"
          value={formData.serviceCategory}
          onChange={(e) => setFormData({ ...formData, serviceCategory: e.target.value })}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm text-[#023C6C] focus:outline-none focus:border-[#66AC4C] transition-colors"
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
        <label htmlFor="message" className="block text-xs font-bold text-[#023C6C]">
          Requirement Details &amp; Background <span className="text-[#66AC4C]">*</span>
        </label>
        <textarea
          id="message"
          rows={4}
          required
          placeholder="Brief details regarding your tax notice, statutory audit requirements, incorporation structuring, or pending filings..."
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-xs sm:text-sm text-[#023C6C] placeholder-gray-400 focus:outline-none transition-colors ${
            errors.message ? 'border-red-400 focus:border-red-500' : 'border-gray-200 focus:border-[#66AC4C]'
          }`}
        />
        {errors.message && <p className="text-[11px] text-red-500">{errors.message}</p>}
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={status === 'loading'}
          className="btn-green w-full justify-center !py-3.5 !text-sm cursor-pointer disabled:opacity-70 flex items-center gap-2 shadow-md shadow-[#66AC4C]/20"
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
