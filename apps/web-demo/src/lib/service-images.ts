/**
 * Illustration for each service, stored in /public/services.
 * Services without an entry fall back to an icon-only presentation.
 */
export const SERVICE_IMAGES: Record<string, string> = {
  'income-tax-advisory': '/services/income-tax-advisory.jpg',
  'gst-compliance': '/services/gst-compliance.jpg',
  'accounting-bookkeeping': '/services/accounting-bookkeeping.jpg',
  'audit-assurance': '/services/audit-assurance.jpg',
  'company-incorporation': '/services/company-incorporation.jpg',
  'roc-compliance': '/services/roc-compliance.jpg',
  'payroll-tds-compliance': '/services/payroll-tds-compliance.jpg',
  'financial-advisory': '/services/financial-advisory.jpg',
  'startup-sme-support': '/services/startup-sme-support.jpg',
};

export function getServiceImage(slug: string): string | null {
  return SERVICE_IMAGES[slug] ?? null;
}
