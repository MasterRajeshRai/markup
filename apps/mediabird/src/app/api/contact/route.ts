import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, department, company, phone, message } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 10) {
      return NextResponse.json({ error: 'Message must be at least 10 characters' }, { status: 400 });
    }

    const ticketNumber = `MB-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const submissionPayload = {
      fullName: name.trim(),
      workEmail: email.trim(),
      department: department || 'Editorial & Story Tip / Lead',
      company: (company || '').trim(),
      phone: (phone || '').trim(),
      message: message.trim(),
      ticketNumber,
      source: 'MediaBird Web Contact Desk (/contact)',
    };

    // 1. Try sending to Admin API
    const adminBaseUrl =
      process.env.CMS_BASE_URL?.replace(/\/api\/v1\/?$/, '') ||
      'http://localhost:3000';

    let dispatchedToAdmin = false;
    try {
      const adminRes = await fetch(
        `${adminBaseUrl}/api/v1/forms/form_contact/submissions`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submissionPayload),
          signal: AbortSignal.timeout(3000),
        }
      );
      if (adminRes.ok) {
        dispatchedToAdmin = true;
      }
    } catch (fetchErr) {
      // Admin might be on a different port or cold starting
    }

    // 2. Direct file persistence fallback if admin HTTP was not reachable
    if (!dispatchedToAdmin) {
      try {
        const candidatePaths = [
          path.resolve(process.cwd(), '..', 'admin', 'src', 'data', 'form-submissions.json'),
          path.resolve(process.cwd(), 'apps', 'admin', 'src', 'data', 'form-submissions.json'),
        ];
        for (const filePath of candidatePaths) {
          if (fs.existsSync(filePath)) {
            const raw = fs.readFileSync(filePath, 'utf8');
            const data = JSON.parse(raw);
            if (!data.form_contact) data.form_contact = [];
            data.form_contact.unshift({
              id: `sub_${Date.now()}`,
              formId: 'form_contact',
              data: submissionPayload,
              status: 'NEW',
              ipAddress: req.headers.get('x-forwarded-for') || '127.0.0.1',
              userAgent: req.headers.get('user-agent') || 'Unknown',
              referrer: req.headers.get('referer') || '',
              createdAt: new Date().toISOString(),
            });
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
            dispatchedToAdmin = true;
            break;
          }
        }
      } catch (fileErr) {
        console.error('File fallback error:', fileErr);
      }
    }

    return NextResponse.json({
      success: true,
      ticket: ticketNumber,
      message: 'Inquiry received and logged to newsroom queue.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal server error while processing inquiry' },
      { status: 500 }
    );
  }
}
