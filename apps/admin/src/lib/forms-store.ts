import fs from 'fs';
import path from 'path';
import { prisma } from '@headless/database';
import { resolveSiteContext } from '@/lib/site-context';

const DEFAULT_SITE_ID = 'site_default_01';

export interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'number';
  required: boolean;
  placeholder?: string;
  options?: string[];
  helpText?: string;
}

export interface FormItem {
  id: string;
  siteId: string;
  name: string;
  slug: string;
  description?: string | null;
  submitButtonText: string;
  successMessage: string;
  recipientEmail?: string | null;
  notificationEmail?: string | null;
  autoReplyEnabled: boolean;
  autoReplySubject?: string | null;
  autoReplyBody?: string | null;
  enableHoneypot: boolean;
  fields: FormField[];
  submissionCount: number;
  unreadCount: number;
  repliedCount: number;
  spamCount: number;
  conversionRate: number;
  status: 'ACTIVE' | 'PAUSED' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'NEW' | 'READ' | 'REPLIED' | 'SPAM' | 'ARCHIVED';

export interface FormSubmission {
  id: string;
  formId: string;
  siteId: string;
  data: Record<string, any>;
  status: SubmissionStatus;
  ipAddress: string;
  userAgent: string;
  referrer: string;
  sourceUrl?: string | null;
  notes?: string | null;
  emailSent: boolean;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_FORMS = [
  {
    id: 'form_contact',
    slug: 'contact',
    name: 'MediaBird Contact Desk & Reader Inquiries',
    description:
      'Direct communication desk for story tips, investigative leads, advertising, corrections, and general reader correspondence.',
    recipientEmail: 'mediabirdmag@gmail.com',
    autoReplyEnabled: true,
    autoReplySubject: 'We received your message — MediaBird Magazine',
    autoReplyBody:
      'Thank you for reaching out to MediaBird Magazine. Our editorial desk has logged your inquiry and will respond within 48 business hours.',
    fields: [
      { id: 'f_name', name: 'fullName', label: 'Full Name', type: 'text', required: true, placeholder: 'Jane Doe' },
      { id: 'f_email', name: 'workEmail', label: 'Email Address', type: 'email', required: true, placeholder: 'name@example.com' },
      {
        id: 'f_dept',
        name: 'department',
        label: 'Department / Inquiry Reason',
        type: 'select',
        required: true,
        options: [
          'Editorial & Story Tip / Lead',
          'General Reader Inquiry',
          'Advertising & Brand Partnerships',
          'Guest Writing & Submissions',
          'Corrections & Fact-Checking',
          'Press & Media Relations',
        ],
      },
      { id: 'f_company', name: 'company', label: 'Company / Organization', type: 'text', required: false, placeholder: 'Organization name' },
      { id: 'f_phone', name: 'phone', label: 'Phone Number', type: 'tel', required: false, placeholder: '+91...' },
      { id: 'f_message', name: 'message', label: 'Your Message', type: 'textarea', required: true, placeholder: 'Describe your inquiry...' },
    ],
  },
  {
    id: 'form_guest_submission',
    slug: 'guest-post',
    name: 'Guest Post Submission Pitches',
    description:
      'Editorial review queue for freelance essays, slow journalism reporting, and cultural critiques submitted via the Pitch Desk.',
    recipientEmail: 'mediabirdmag@gmail.com',
    autoReplyEnabled: true,
    autoReplySubject: 'Guest Post Pitch Received — MediaBird Magazine',
    autoReplyBody:
      'Thank you for pitching MediaBird Magazine! Our senior editors review incoming guest pitches within 48–72 business hours and will reply with feedback.',
    fields: [
      { id: 'fg_name', name: 'name', label: 'Writer Name', type: 'text', required: true, placeholder: 'Your byline' },
      { id: 'fg_email', name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'writer@domain.com' },
      { id: 'fg_vertical', name: 'vertical', label: 'Editorial Vertical', type: 'select', required: true, options: ['Culture', 'Leisure', 'Newscast', 'Odyssey', 'Rendezvous'] },
      { id: 'fg_headline', name: 'headline', label: 'Working Title', type: 'text', required: true, placeholder: 'Working headline...' },
      { id: 'fg_draft', name: 'draftUrl', label: 'Google Docs / Draft Link', type: 'text', required: false, placeholder: 'https://docs.google.com/...' },
      { id: 'fg_synopsis', name: 'synopsis', label: 'Pitch Synopsis', type: 'textarea', required: true, placeholder: 'Summary of your thesis...' },
      { id: 'fg_bio', name: 'bio', label: 'Author Bio', type: 'textarea', required: false, placeholder: 'Short author bio...' },
    ],
  },
  {
    id: 'form_advertising',
    slug: 'advertising',
    name: 'Advertising & Brand Partnerships',
    description:
      'Sponsorship inquiries, custom editorial collaborations, display advertising, and brand partnership briefs.',
    recipientEmail: 'mediabirdmag@gmail.com',
    autoReplyEnabled: true,
    autoReplySubject: 'Partnership Inquiry Received — MediaBird Magazine',
    autoReplyBody:
      'Thank you for your interest in partnering with MediaBird Magazine. Our commercial partnerships team will follow up with our media kit shortly.',
    fields: [
      { id: 'fa_name', name: 'fullName', label: 'Contact Name', type: 'text', required: true, placeholder: 'Alex Rivera' },
      { id: 'fa_email', name: 'email', label: 'Work Email', type: 'email', required: true, placeholder: 'alex@brand.com' },
      { id: 'fa_company', name: 'company', label: 'Brand / Agency', type: 'text', required: true, placeholder: 'Brand name' },
      { id: 'fa_budget', name: 'budget', label: 'Campaign Budget Range', type: 'select', required: false, options: ['Under $2,500', '$2,500 - $10,000', '$10,000 - $25,000', '$25,000+'] },
      { id: 'fa_message', name: 'message', label: 'Campaign Brief', type: 'textarea', required: true, placeholder: 'Tell us about your goals and timeline...' },
    ],
  },
];

const SLUG_ALIASES: Record<string, string> = {
  'contact-us': 'contact',
  'form_contact': 'contact',
  'guest-submissions': 'guest-post',
  'guest-submission': 'guest-post',
  'form_guest_submission': 'guest-post',
  'form_advertising': 'advertising',
  'partnerships': 'advertising',
};

let legacyMigrationAttempted = false;

async function resolveActiveSiteId(siteId?: string): Promise<string> {
  if (siteId && siteId.trim()) return siteId.trim();
  try {
    const site = await resolveSiteContext();
    if (site?.id) return site.id;
  } catch {
    // fallback
  }
  return DEFAULT_SITE_ID;
}

function getLegacySubmissionsFilePath(): string | null {
  const candidates = [
    path.join(process.cwd(), 'src', 'data', 'form-submissions.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'form-submissions.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

async function migrateLegacyJsonSubmissionsIfNeeded(siteId: string) {
  if (legacyMigrationAttempted) return;
  legacyMigrationAttempted = true;

  try {
    const filePath = getLegacySubmissionsFilePath();
    if (!filePath) return;

    const existingCount = await prisma.cmsFormSubmission.count({ where: { siteId } });
    if (existingCount > 0) return;

    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, any[]>;
    if (!parsed || typeof parsed !== 'object') return;

    for (const [legacyFormKey, items] of Object.entries(parsed)) {
      if (!Array.isArray(items) || items.length === 0) continue;
      const form = await findFormByIdOrSlug(legacyFormKey, siteId);
      if (!form) continue;

      for (const item of items) {
        const legacyStatus = item.status === 'REVIEWED' ? 'READ' : item.status || 'NEW';
        await prisma.cmsFormSubmission.create({
          data: {
            formId: form.id,
            siteId,
            data: (item.data || {}) as any,
            status: legacyStatus,
            ipAddress: item.ipAddress || null,
            userAgent: item.userAgent || null,
            sourceUrl: item.referrer || item.sourceUrl || null,
            emailSent: false,
            createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          },
        });
      }
    }
  } catch (err) {
    console.warn('[forms-store] Legacy JSON migration skipped:', err);
  }
}

export async function ensureDefaultForms(siteId?: string): Promise<string> {
  const resolvedSiteId = await resolveActiveSiteId(siteId);

  for (const def of DEFAULT_FORMS) {
    const existing = await prisma.cmsForm.findFirst({
      where: {
        siteId: resolvedSiteId,
        OR: [{ id: def.id }, { slug: def.slug }],
      },
    });
    if (!existing) {
      try {
        await prisma.cmsForm.create({
          data: {
            id: def.id,
            siteId: resolvedSiteId,
            slug: def.slug,
            name: def.name,
            description: def.description,
            fields: def.fields as any,
            recipientEmail: def.recipientEmail,
            autoReplyEnabled: def.autoReplyEnabled,
            autoReplySubject: def.autoReplySubject,
            autoReplyBody: def.autoReplyBody,
            status: 'ACTIVE',
          },
        });
      } catch {
        // Ignore race condition on unique slug
      }
    }
  }

  await migrateLegacyJsonSubmissionsIfNeeded(resolvedSiteId);
  return resolvedSiteId;
}

export async function findFormByIdOrSlug(idOrSlug: string, siteId?: string) {
  const resolvedSiteId = await ensureDefaultForms(siteId);
  const normalized = idOrSlug.trim();
  const aliasSlug = SLUG_ALIASES[normalized] || normalized;

  const form = await prisma.cmsForm.findFirst({
    where: {
      siteId: resolvedSiteId,
      OR: [
        { id: normalized },
        { slug: normalized },
        { slug: aliasSlug },
      ],
    },
  });

  if (form) return form;

  // Fallback across any site if ID matches directly
  return prisma.cmsForm.findFirst({
    where: {
      OR: [{ id: normalized }, { slug: normalized }, { slug: aliasSlug }],
    },
  });
}

function mapSubmission(row: any): FormSubmission {
  return {
    id: row.id,
    formId: row.formId,
    siteId: row.siteId,
    data: (row.data as Record<string, any>) || {},
    status: (row.status || 'NEW') as SubmissionStatus,
    ipAddress: row.ipAddress || '—',
    userAgent: row.userAgent || '',
    referrer: row.sourceUrl || '',
    sourceUrl: row.sourceUrl || null,
    notes: row.notes || null,
    emailSent: Boolean(row.emailSent),
    createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : String(row.createdAt),
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
  };
}

export async function listFormsWithStats(siteId?: string): Promise<FormItem[]> {
  const resolvedSiteId = await ensureDefaultForms(siteId);
  const forms = await prisma.cmsForm.findMany({
    where: { siteId: resolvedSiteId },
    include: {
      submissions: {
        select: { status: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  return forms.map((f: any) => {
    const subs: Array<{ status: string }> = f.submissions || [];
    const submissionCount = subs.length;
    const unreadCount = subs.filter((s: { status: string }) => s.status === 'NEW').length;
    const repliedCount = subs.filter((s: { status: string }) => s.status === 'REPLIED').length;
    const spamCount = subs.filter((s: { status: string }) => s.status === 'SPAM').length;

    return {
      id: f.id,
      siteId: f.siteId,
      name: f.name,
      slug: f.slug,
      description: f.description,
      submitButtonText: 'Submit',
      successMessage: 'Thank you! Your submission has been received.',
      recipientEmail: f.recipientEmail,
      notificationEmail: f.recipientEmail,
      autoReplyEnabled: f.autoReplyEnabled,
      autoReplySubject: f.autoReplySubject,
      autoReplyBody: f.autoReplyBody,
      enableHoneypot: true,
      fields: Array.isArray(f.fields) ? (f.fields as unknown as FormField[]) : [],
      submissionCount,
      unreadCount,
      repliedCount,
      spamCount,
      conversionRate: 0,
      status: (f.status || 'ACTIVE') as FormItem['status'],
      createdAt: f.createdAt.toISOString(),
      updatedAt: f.updatedAt.toISOString(),
    };
  });
}

export async function createForm(
  siteId: string | undefined,
  body: {
    name: string;
    slug?: string;
    description?: string;
    fields: FormField[];
    recipientEmail?: string;
    notificationEmail?: string;
    autoReplyEnabled?: boolean;
    autoReplySubject?: string;
    autoReplyBody?: string;
    status?: string;
  }
): Promise<FormItem> {
  const resolvedSiteId = await ensureDefaultForms(siteId);
  const slug =
    (body.slug || body.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `form-${Date.now()}`;

  const created = await prisma.cmsForm.create({
    data: {
      siteId: resolvedSiteId,
      name: body.name.trim(),
      slug,
      description: body.description || '',
      fields: (body.fields || []) as any,
      recipientEmail: body.recipientEmail || body.notificationEmail || null,
      autoReplyEnabled: body.autoReplyEnabled !== false,
      autoReplySubject: body.autoReplySubject || `We received your ${body.name} submission`,
      autoReplyBody:
        body.autoReplyBody ||
        'Thank you for getting in touch with MediaBird Magazine. Our team will review your submission shortly.',
      status: body.status || 'ACTIVE',
    },
  });

  return {
    id: created.id,
    siteId: created.siteId,
    name: created.name,
    slug: created.slug,
    description: created.description,
    submitButtonText: 'Submit',
    successMessage: 'Thank you! Your submission has been received.',
    recipientEmail: created.recipientEmail,
    notificationEmail: created.recipientEmail,
    autoReplyEnabled: created.autoReplyEnabled,
    autoReplySubject: created.autoReplySubject,
    autoReplyBody: created.autoReplyBody,
    enableHoneypot: true,
    fields: Array.isArray(created.fields) ? (created.fields as unknown as FormField[]) : [],
    submissionCount: 0,
    unreadCount: 0,
    repliedCount: 0,
    spamCount: 0,
    conversionRate: 0,
    status: created.status as FormItem['status'],
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function updateForm(
  id: string,
  body: Partial<{
    name: string;
    slug: string;
    description: string;
    fields: FormField[];
    recipientEmail: string;
    notificationEmail: string;
    autoReplyEnabled: boolean;
    autoReplySubject: string;
    autoReplyBody: string;
    status: string;
  }>
): Promise<FormItem | null> {
  const existing = await prisma.cmsForm.findUnique({ where: { id } });
  if (!existing) return null;

  const updated = await prisma.cmsForm.update({
    where: { id },
    data: {
      name: body.name !== undefined ? body.name.trim() : existing.name,
      slug: body.slug !== undefined ? body.slug.trim() : existing.slug,
      description: body.description !== undefined ? body.description : existing.description,
      fields: body.fields !== undefined ? (body.fields as any) : existing.fields,
      recipientEmail:
        body.recipientEmail !== undefined
          ? body.recipientEmail
          : body.notificationEmail !== undefined
          ? body.notificationEmail
          : existing.recipientEmail,
      autoReplyEnabled:
        typeof body.autoReplyEnabled === 'boolean' ? body.autoReplyEnabled : existing.autoReplyEnabled,
      autoReplySubject:
        body.autoReplySubject !== undefined ? body.autoReplySubject : existing.autoReplySubject,
      autoReplyBody: body.autoReplyBody !== undefined ? body.autoReplyBody : existing.autoReplyBody,
      status: body.status !== undefined ? body.status : existing.status,
    },
    include: {
      submissions: { select: { status: true } },
    },
  });

  const subs: Array<{ status: string }> = updated.submissions || [];
  return {
    id: updated.id,
    siteId: updated.siteId,
    name: updated.name,
    slug: updated.slug,
    description: updated.description,
    submitButtonText: 'Submit',
    successMessage: 'Thank you! Your submission has been received.',
    recipientEmail: updated.recipientEmail,
    notificationEmail: updated.recipientEmail,
    autoReplyEnabled: updated.autoReplyEnabled,
    autoReplySubject: updated.autoReplySubject,
    autoReplyBody: updated.autoReplyBody,
    enableHoneypot: true,
    fields: Array.isArray(updated.fields) ? (updated.fields as unknown as FormField[]) : [],
    submissionCount: subs.length,
    unreadCount: subs.filter((s: { status: string }) => s.status === 'NEW').length,
    repliedCount: subs.filter((s: { status: string }) => s.status === 'REPLIED').length,
    spamCount: subs.filter((s: { status: string }) => s.status === 'SPAM').length,
    conversionRate: 0,
    status: updated.status as FormItem['status'],
    createdAt: updated.createdAt.toISOString(),
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function deleteForm(id: string): Promise<boolean> {
  try {
    await prisma.cmsForm.delete({ where: { id } });
    return true;
  } catch {
    return false;
  }
}

export async function getSubmissionsForForm(
  idOrSlug: string,
  siteId?: string,
  filters?: { status?: string; q?: string }
): Promise<{
  submissions: FormSubmission[];
  total: number;
  unreadCount: number;
  repliedCount: number;
  spamCount: number;
}> {
  const form = await findFormByIdOrSlug(idOrSlug, siteId);
  if (!form) {
    return { submissions: [], total: 0, unreadCount: 0, repliedCount: 0, spamCount: 0 };
  }

  const allRows = await prisma.cmsFormSubmission.findMany({
    where: { formId: form.id },
    orderBy: { createdAt: 'desc' },
    take: 500,
  });

  const all: FormSubmission[] = allRows.map(mapSubmission);
  const statusFilter = filters?.status && filters.status !== 'ALL' ? filters.status : null;
  const query = (filters?.q || '').toLowerCase().trim();

  const filtered = all.filter((sub: FormSubmission) => {
    if (statusFilter && sub.status !== statusFilter) return false;
    if (query) {
      const serialized = `${JSON.stringify(sub.data)} ${sub.notes || ''}`.toLowerCase();
      if (!serialized.includes(query)) return false;
    }
    return true;
  });

  return {
    submissions: filtered,
    total: all.length,
    unreadCount: all.filter((s: FormSubmission) => s.status === 'NEW').length,
    repliedCount: all.filter((s: FormSubmission) => s.status === 'REPLIED').length,
    spamCount: all.filter((s: FormSubmission) => s.status === 'SPAM').length,
  };
}

export async function createSubmission(
  idOrSlug: string,
  siteId: string | undefined,
  payload: {
    data: Record<string, any>;
    status?: SubmissionStatus;
    ipAddress?: string;
    userAgent?: string;
    sourceUrl?: string;
  }
): Promise<{ form: NonNullable<Awaited<ReturnType<typeof findFormByIdOrSlug>>>; submission: FormSubmission } | null> {
  const form = await findFormByIdOrSlug(idOrSlug, siteId);
  if (!form) return null;

  const created = await prisma.cmsFormSubmission.create({
    data: {
      formId: form.id,
      siteId: form.siteId,
      data: payload.data as any,
      status: payload.status || 'NEW',
      ipAddress: payload.ipAddress || null,
      userAgent: payload.userAgent || null,
      sourceUrl: payload.sourceUrl || null,
      emailSent: false,
    },
  });

  return { form, submission: mapSubmission(created) };
}

export async function markSubmissionEmailSent(submissionId: string): Promise<void> {
  await prisma.cmsFormSubmission.update({
    where: { id: submissionId },
    data: { emailSent: true },
  });
}

export async function updateSubmission(
  submissionId: string,
  patch: { status?: SubmissionStatus; notes?: string }
): Promise<FormSubmission | null> {
  try {
    const updated = await prisma.cmsFormSubmission.update({
      where: { id: submissionId },
      data: {
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      },
    });
    return mapSubmission(updated);
  } catch {
    return null;
  }
}

export async function deleteSubmission(submissionId: string): Promise<boolean> {
  try {
    await prisma.cmsFormSubmission.delete({ where: { id: submissionId } });
    return true;
  } catch {
    return false;
  }
}
