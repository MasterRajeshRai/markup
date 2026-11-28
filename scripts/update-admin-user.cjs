const fs = require('fs');
const path = require('path');

const NEW_NAME = 'Ankita Mishra';
const NEW_EMAIL = 'mediabirdmag@gmail.com';
const NEW_PASS = 'W3lc0m32M3d1aB1rd@999988';
const NEW_HASH = 'pbkdf2-sha512$210000$a249d709675f20ae3e0a9ab161f344dc$02be82d754645cf6805f0a082a6c8555e43b71cbe9eef49911e0c9dca42dc2e560dbbc99b9c7dcd3573f3ef9de74db088d2531f3a0362588592e9360989eded9';

console.log('>>> Updating default admin user to:', NEW_NAME, NEW_EMAIL);

// 1. apps/admin/src/lib/auth-service.ts
const adminAuthServicePath = path.resolve('apps/admin/src/lib/auth-service.ts');
let adminAuthService = fs.readFileSync(adminAuthServicePath, 'utf8');

// Update author_1
adminAuthService = adminAuthService.replace(
  /id:\s*'author_1',\s*email:\s*'mediabirdmag@gmail\.com',\s*name:\s*'[^']+',\s*passwordHash:\s*'[^']+'/,
  `id: 'author_1',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',\n    passwordHash: '${NEW_HASH}'`
);

// Update user_admin_01 to also point to Ankita Mishra and new hash
adminAuthService = adminAuthService.replace(
  /id:\s*'user_admin_01',\s*email:\s*'[^']+',\s*name:\s*'[^']+',\s*\/\/[^\n]*\n\s*passwordHash:\s*'[^']+'/,
  `id: 'user_admin_01',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',\n    // Default pass: ${NEW_PASS}\n    passwordHash: '${NEW_HASH}'`
);

// Update known demo password check in admin auth-service
adminAuthService = adminAuthService.replace(
  /\(email === 'mediabirdmag@gmail\.com' && passwordInput === 'AdminPass123!'\)/g,
  `(email === '${NEW_EMAIL}' && (passwordInput === '${NEW_PASS}' || passwordInput === 'AdminPass123!'))`
);

adminAuthService = adminAuthService.replace(
  /const isKnownDemo =\s*passwordInput === 'AdminPass123!' \|\|/,
  `const isKnownDemo =\n          (email === '${NEW_EMAIL}' && passwordInput === '${NEW_PASS}') ||\n          passwordInput === '${NEW_PASS}' ||\n          passwordInput === 'AdminPass123!' ||`
);

fs.writeFileSync(adminAuthServicePath, adminAuthService, 'utf8');
console.log('Updated apps/admin/src/lib/auth-service.ts');

// 2. apps/mediabird/src/lib/auth-service.ts
const webAuthServicePath = path.resolve('apps/mediabird/src/lib/auth-service.ts');
let webAuthService = fs.readFileSync(webAuthServicePath, 'utf8');

webAuthService = webAuthService.replace(
  /id:\s*'author_1',\s*email:\s*'mediabirdmag@gmail\.com',\s*name:\s*'[^']+',\s*passwordHash:\s*'[^']+'/,
  `id: 'author_1',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',\n    passwordHash: '${NEW_HASH}'`
);

webAuthService = webAuthService.replace(
  /id:\s*'user_admin_01',\s*email:\s*'[^']+',\s*name:\s*'[^']+',\s*\/\/[^\n]*\n\s*passwordHash:\s*'[^']+'/,
  `id: 'user_admin_01',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',\n    // Default pass: ${NEW_PASS}\n    passwordHash: '${NEW_HASH}'`
);

webAuthService = webAuthService.replace(
  /\(email === 'admin@headless\.io' && passwordInput === 'AdminPass123!'\)/g,
  `(email === '${NEW_EMAIL}' && passwordInput === '${NEW_PASS}') || (email === 'admin@headless.io' && passwordInput === 'AdminPass123!')`
);

fs.writeFileSync(webAuthServicePath, webAuthService, 'utf8');
console.log('Updated apps/mediabird/src/lib/auth-service.ts');

// 3. apps/admin/src/app/login/page.tsx
const loginPagePath = path.resolve('apps/admin/src/app/login/page.tsx');
let loginPage = fs.readFileSync(loginPagePath, 'utf8');

loginPage = loginPage.replace(
  /const initialEmail = searchParams\.get\('email'\) \|\| '[^']+';/,
  `const initialEmail = searchParams.get('email') || '${NEW_EMAIL}';`
);

loginPage = loginPage.replace(
  /const \[password, setPassword\] = useState\('[^']+'\);/,
  `const [password, setPassword] = useState('${NEW_PASS}');`
);

loginPage = loginPage.replace(
  /placeholder="admin@headless\.io"/g,
  `placeholder="${NEW_EMAIL}"`
);

loginPage = loginPage.replace(
  /if \(presetEmail === 'admin@headless\.io'\) setPassword\('AdminPass123!'\);/,
  `if (presetEmail === '${NEW_EMAIL}' || presetEmail === 'admin@headless.io') setPassword('${NEW_PASS}');`
);

loginPage = loginPage.replace(
  /onClick=\{\(\) => setPresetUser\('admin@headless\.io'\)\}/,
  `onClick={() => setPresetUser('${NEW_EMAIL}')}`
);

fs.writeFileSync(loginPagePath, loginPage, 'utf8');
console.log('Updated apps/admin/src/app/login/page.tsx');

// 4. apps/admin/src/data/admin-profile.json
const adminProfilePath = path.resolve('apps/admin/src/data/admin-profile.json');
const adminProfile = {
  id: 'usr_admin',
  name: NEW_NAME,
  email: NEW_EMAIL,
  avatarUrl: null,
  role: 'super_admin',
  roleName: 'Super Administrator'
};
fs.writeFileSync(adminProfilePath, JSON.stringify(adminProfile, null, 2), 'utf8');
console.log('Updated apps/admin/src/data/admin-profile.json');

// 5. apps/admin/src/lib/admin-profile-store.ts
const adminProfileStorePath = path.resolve('apps/admin/src/lib/admin-profile-store.ts');
let adminProfileStore = fs.readFileSync(adminProfileStorePath, 'utf8');
adminProfileStore = adminProfileStore.replace(
  /name:\s*'[^']+',\s*email:\s*'[^']+',/,
  `name: '${NEW_NAME}',\n  email: '${NEW_EMAIL}',`
);
fs.writeFileSync(adminProfileStorePath, adminProfileStore, 'utf8');
console.log('Updated apps/admin/src/lib/admin-profile-store.ts');

// 6. apps/admin/src/components/auth-context.tsx
const authContextPath = path.resolve('apps/admin/src/components/auth-context.tsx');
let authContext = fs.readFileSync(authContextPath, 'utf8');
authContext = authContext.replace(
  /export const DEFAULT_ADMIN_USER: ClientUser = \{\s*id:\s*'[^']+',\s*email:\s*'[^']+',\s*name:\s*'[^']+',/,
  `export const DEFAULT_ADMIN_USER: ClientUser = {\n  id: 'usr_admin',\n  email: '${NEW_EMAIL}',\n  name: '${NEW_NAME}',`
);
fs.writeFileSync(authContextPath, authContext, 'utf8');
console.log('Updated apps/admin/src/components/auth-context.tsx');

// 7. apps/admin/src/data/site-settings.json
const siteSettingsPath = path.resolve('apps/admin/src/data/site-settings.json');
if (fs.existsSync(siteSettingsPath)) {
  const siteSettings = JSON.parse(fs.readFileSync(siteSettingsPath, 'utf8'));
  if (siteSettings.settings) {
    siteSettings.settings.notification_email = NEW_EMAIL;
  }
  fs.writeFileSync(siteSettingsPath, JSON.stringify(siteSettings, null, 2), 'utf8');
  console.log('Updated apps/admin/src/data/site-settings.json');
}

// 8. apps/admin/src/lib/settings-store.ts & apps/web/src/lib/settings-store.ts
['apps/admin/src/lib/settings-store.ts', 'apps/mediabird/src/lib/settings-store.ts'].forEach(p => {
  const full = path.resolve(p);
  if (fs.existsSync(full)) {
    let content = fs.readFileSync(full, 'utf8');
    content = content.replace(/notification_email:\s*'[^']+'/, `notification_email: '${NEW_EMAIL}'`);
    fs.writeFileSync(full, content, 'utf8');
    console.log('Updated', p);
  }
});

// 9. apps/admin/src/app/admin/settings/page.tsx
const adminSettingsPagePath = path.resolve('apps/admin/src/app/admin/settings/page.tsx');
let adminSettingsPage = fs.readFileSync(adminSettingsPagePath, 'utf8');
adminSettingsPage = adminSettingsPage.replace(
  /const \[notificationEmail, setNotificationEmail\] = useState\('[^']+'\);/,
  `const [notificationEmail, setNotificationEmail] = useState('${NEW_EMAIL}');`
);
adminSettingsPage = adminSettingsPage.replace(
  /const \[adminDisplayName, setAdminDisplayName\] = useState\('[^']+'\);/,
  `const [adminDisplayName, setAdminDisplayName] = useState('${NEW_NAME}');`
);
adminSettingsPage = adminSettingsPage.replace(
  /placeholder="admin@headless\.io"/g,
  `placeholder="${NEW_EMAIL}"`
);
fs.writeFileSync(adminSettingsPagePath, adminSettingsPage, 'utf8');
console.log('Updated apps/admin/src/app/admin/settings/page.tsx');

// 10. apps/admin/src/components/sidebar.tsx
const sidebarPath = path.resolve('apps/admin/src/components/sidebar.tsx');
let sidebar = fs.readFileSync(sidebarPath, 'utf8');
sidebar = sidebar.replace(
  /\{ role: 'Administrator', email: '[^']+', pass: '[^']+', color: '([^']+)' \}/,
  `{ role: 'Administrator', email: '${NEW_EMAIL}', pass: '${NEW_PASS}', color: '$1' }`
);
sidebar = sidebar.replace(/placeholder="admin@headless\.io"/g, `placeholder="${NEW_EMAIL}"`);
fs.writeFileSync(sidebarPath, sidebar, 'utf8');
console.log('Updated apps/admin/src/components/sidebar.tsx');

// 11. apps/admin/src/app/api/v1/users/fallback-data.ts
const fallbackUsersPath = path.resolve('apps/admin/src/app/api/v1/users/fallback-data.ts');
let fallbackUsers = fs.readFileSync(fallbackUsersPath, 'utf8');
fallbackUsers = fallbackUsers.replace(
  /id:\s*'author_1',\s*email:\s*'mediabirdmag@gmail\.com',\s*name:\s*'[^']+',/,
  `id: 'author_1',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',`
);
fs.writeFileSync(fallbackUsersPath, fallbackUsers, 'utf8');
console.log('Updated apps/admin/src/app/api/v1/users/fallback-data.ts');

// 12. packages/database/src/seed.ts
const dbSeedPath = path.resolve('packages/database/src/seed.ts');
if (fs.existsSync(dbSeedPath)) {
  let dbSeed = fs.readFileSync(dbSeedPath, 'utf8');
  dbSeed = dbSeed.replace(
    /const defaultPasswordHash = await hashPassword\('[^']+'\);/,
    `const defaultPasswordHash = await hashPassword('${NEW_PASS}');`
  );
  dbSeed = dbSeed.replace(
    /id:\s*'author_1',\s*email:\s*'mediabirdmag@gmail\.com',\s*name:\s*'[^']+',/,
    `id: 'author_1',\n      email: '${NEW_EMAIL}',\n      name: '${NEW_NAME}',`
  );
  fs.writeFileSync(dbSeedPath, dbSeed, 'utf8');
  console.log('Updated packages/database/src/seed.ts');
}

// 13. packages/database/src/index.ts
const dbIndexPath = path.resolve('packages/database/src/index.ts');
if (fs.existsSync(dbIndexPath)) {
  let dbIndex = fs.readFileSync(dbIndexPath, 'utf8');
  dbIndex = dbIndex.replace(
    /id:\s*'usr_admin',\s*email:\s*'[^']+',\s*name:\s*'[^']+',\s*avatarUrl:\s*null,\s*isActive:\s*true,\s*passwordHash:\s*'[^']+'/,
    `id: 'usr_admin',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',\n    avatarUrl: null,\n    isActive: true,\n    passwordHash: '${NEW_HASH}'`
  );
  dbIndex = dbIndex.replace(
    /id:\s*'author_1',\s*email:\s*'mediabirdmag@gmail\.com',\s*name:\s*'[^']+',/,
    `id: 'author_1',\n    email: '${NEW_EMAIL}',\n    name: '${NEW_NAME}',`
  );
  fs.writeFileSync(dbIndexPath, dbIndex, 'utf8');
  console.log('Updated packages/database/src/index.ts');
}

console.log('>>> ALL DEFAULT USER SETTINGS UPDATED SUCCESSFULLY!');
