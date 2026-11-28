import fs from 'fs';
import path from 'path';

export interface FormSubmission {
  id: string;
  formId: string;
  data: Record<string, any>;
  status: 'NEW' | 'REVIEWED' | 'SPAM' | 'ARCHIVED';
  ipAddress: string;
  userAgent: string;
  referrer: string;
  createdAt: string;
}

function getStoreFilePath(): string {
  // If running inside apps/admin, process.cwd() is apps/admin or project root
  const candidates = [
    path.join(process.cwd(), 'src', 'data', 'form-submissions.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'form-submissions.json'),
    path.resolve(__dirname, '..', 'data', 'form-submissions.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

export function loadAllSubmissions(): Record<string, FormSubmission[]> {
  const filePath = getStoreFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading form submissions store:', err);
  }
  return {};
}

export function saveAllSubmissions(data: Record<string, FormSubmission[]>): boolean {
  const filePath = getStoreFilePath();
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing form submissions store:', err);
    return false;
  }
}

export function getSubmissionsForForm(formId: string): FormSubmission[] {
  const all = loadAllSubmissions();
  return all[formId] || [];
}

export function addSubmission(formId: string, sub: FormSubmission): FormSubmission {
  const all = loadAllSubmissions();
  if (!all[formId]) {
    all[formId] = [];
  }
  all[formId].unshift(sub);
  saveAllSubmissions(all);
  return sub;
}

export function updateSubmissionStatus(formId: string, submissionId: string, status: FormSubmission['status']): FormSubmission | null {
  const all = loadAllSubmissions();
  const list = all[formId] || [];
  const target = list.find((s) => s.id === submissionId);
  if (!target) return null;
  target.status = status;
  saveAllSubmissions(all);
  return target;
}
