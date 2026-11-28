import fs from 'fs';
import path from 'path';

export interface AdminProfileData {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  roleName: string;
}

const DEFAULT_PROFILE: AdminProfileData = {
  id: 'usr_admin',
  name: 'Ankita Mishra',
  email: 'mediabirdmag@gmail.com',
  avatarUrl: null,
  role: 'super_admin',
  roleName: 'Super Administrator',
};

function getProfileFilePath(): string {
  const candidates = [
    path.join(process.cwd(), 'src', 'data', 'admin-profile.json'),
    path.join(process.cwd(), 'apps', 'admin', 'src', 'data', 'admin-profile.json'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

export function getAdminProfile(): AdminProfileData {
  const filePath = getProfileFilePath();
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf8');
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('Error reading admin profile store:', e);
  }
  return DEFAULT_PROFILE;
}

export function updateAdminProfile(updates: Partial<AdminProfileData>): AdminProfileData {
  const current = getAdminProfile();
  const next: AdminProfileData = {
    ...current,
    ...updates,
  };
  const filePath = getProfileFilePath();
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(next, null, 2), 'utf8');
  } catch (e) {
    console.error('Error writing admin profile store:', e);
  }
  return next;
}
