import { NextRequest, NextResponse } from 'next/server';
import { guard } from '@/lib/security/guard';
import { loadAllSubmissions } from '@/lib/forms-store';

export interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select' | 'checkbox' | 'number';
  required: boolean;
  placeholder?: string;
  options?: string[]; // for select
  helpText?: string;
}

export interface FormItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  submitButtonText: string;
  successMessage: string;
  redirectUrl?: string;
  notificationEmail?: string;
  enableHoneypot: boolean;
  fields: FormField[];
  submissionCount: number;
  unreadCount: number;
  conversionRate: number; // percentage
  status: 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
}

const MOCK_FORMS: FormItem[] = [
  {
    id: 'form_contact',
    name: 'MediaBird Contact Desk & Reader Inquiries',
    slug: 'contact-us',
    description: 'Direct communication desk for story tips, investigative leads, guest pitches, advertising, corrections, and general reader correspondence.',
    submitButtonText: 'Submit Message',
    successMessage: 'Thank you for reaching out to MediaBird Magazine. Our newsroom will respond within 48 business hours.',
    notificationEmail: 'hello@mediabirdmag.com',
    enableHoneypot: true,
    submissionCount: 48,
    unreadCount: 5,
    conversionRate: 9.4,
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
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
      { id: 'f_message', name: 'message', label: 'Your Message', type: 'textarea', required: true, placeholder: 'Describe your story tip, inquiry, or partnership proposal...' },
    ],
  },
  {
    id: 'form_newsletter',
    name: 'MediaBird Weekly Briefing Subscription',
    slug: 'developer-newsletter',
    description: 'Weekly digest covering slow journalism, investigative culture, arts, and long-form essays.',
    submitButtonText: 'Subscribe to Weekly Digest',
    successMessage: 'Welcome to our reading community! Check your inbox to confirm your subscription.',
    notificationEmail: 'editor@mediabirdmag.com',
    enableHoneypot: true,
    submissionCount: 312,
    unreadCount: 0,
    conversionRate: 14.2,
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
    fields: [
      { id: 'fn_email', name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'reader@example.com' },
      {
        id: 'fn_role',
        name: 'primaryInterest',
        label: 'Editorial Vertical',
        type: 'select',
        required: false,
        options: ['Culture', 'Leisure', 'Newscast', 'Odyssey', 'Rendezvous'],
      },
    ],
  },
  {
    id: 'form_guest_submission',
    name: 'Guest Post Submission Pitches',
    slug: 'guest-submissions',
    description: 'Editorial review queue for freelance essays, slow journalism reporting, and cultural critiques.',
    submitButtonText: 'Submit Pitch for Review',
    successMessage: 'Thank you for submitting your essay pitch. Our senior editors review submissions every Tuesday and Thursday.',
    notificationEmail: 'submissions@mediabirdmag.com',
    enableHoneypot: true,
    submissionCount: 19,
    unreadCount: 3,
    conversionRate: 6.8,
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(),
    fields: [
      { id: 'fg_name', name: 'name', label: 'Writer Name', type: 'text', required: true, placeholder: 'Your byline' },
      { id: 'fg_email', name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'writer@domain.com' },
      { id: 'fg_topic', name: 'topic', label: 'Proposed Article Topic', type: 'text', required: true, placeholder: 'Working headline or topic...' },
      { id: 'fg_notes', name: 'notes', label: 'Pitch Summary & Angle', type: 'textarea', required: true, placeholder: 'Provide 2-3 paragraphs explaining your thesis, target sources, and perspective.' },
    ],
  },
];

export async function GET(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.read' });
  if (!sec.ok) return sec.response;
  const allSubmissions = loadAllSubmissions();
  const formsWithCounts = MOCK_FORMS.map((form) => {
    const list = allSubmissions[form.id] || [];
    if (list.length > 0) {
      return {
        ...form,
        submissionCount: list.length,
        unreadCount: list.filter((s) => s.status === 'NEW').length,
      };
    }
    return form;
  });

  return NextResponse.json({
    success: true,
    forms: formsWithCounts,
  });
}

export async function POST(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const { name, slug, description, submitButtonText, successMessage, fields, notificationEmail, enableHoneypot } = body;

    if (!name || !fields || !Array.isArray(fields) || fields.length === 0) {
      return NextResponse.json({ error: 'Name and at least one field are required' }, { status: 400 });
    }

    const newForm: FormItem = {
      id: `form_${Date.now()}`,
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: description || '',
      submitButtonText: submitButtonText || 'Submit',
      successMessage: successMessage || 'Thank you! Your submission has been received.',
      notificationEmail: notificationEmail || '',
      enableHoneypot: enableHoneypot !== false,
      fields,
      submissionCount: 0,
      unreadCount: 0,
      conversionRate: 0,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    MOCK_FORMS.push(newForm);

    return NextResponse.json({
      success: true,
      form: newForm,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to create form' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const { id, name, slug, description, submitButtonText, successMessage, fields, notificationEmail, enableHoneypot } = body;

    const target = MOCK_FORMS.find((f) => f.id === id);
    if (!target) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    if (name) target.name = name;
    if (slug) target.slug = slug;
    if (description !== undefined) target.description = description;
    if (submitButtonText) target.submitButtonText = submitButtonText;
    if (successMessage) target.successMessage = successMessage;
    if (notificationEmail !== undefined) target.notificationEmail = notificationEmail;
    if (enableHoneypot !== undefined) target.enableHoneypot = enableHoneypot;
    if (fields) target.fields = fields;

    return NextResponse.json({ success: true, form: target });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update form' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const sec = await guard(req, { permission: 'forms.manage' });
  if (!sec.ok) return sec.response;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Form ID is required' }, { status: 400 });
    }

    const idx = MOCK_FORMS.findIndex((f) => f.id === id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    MOCK_FORMS.splice(idx, 1);

    return NextResponse.json({ success: true, message: 'Form deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to delete form' }, { status: 500 });
  }
}
