'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  ShieldCheck,
  Shield,
  Plus,
  Check,
  Lock,
  Users,
  X,
  FileText,
  Image,
  Tags,
  Settings,
  Key,
  BarChart3,
  Trash2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { ConfirmModal } from '@/components/ui/confirm-modal';

interface RoleItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  isSystem: boolean;
  usersCount: number;
  permissions: string[];
}

interface PermissionItem {
  id: string;
  action: string;
  module: string;
  description?: string;
}

const ROLE_THEMES: Record<string, { bg: string; text: string; border: string; badge: string }> = {
  super_admin: {
    bg: 'bg-purple-500/10 dark:bg-purple-950/30',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-500/30',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
  },
  editor: {
    bg: 'bg-blue-500/10 dark:bg-blue-950/30',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-500/30',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
  },
  author: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-950/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
  },
  reviewer: {
    bg: 'bg-amber-500/10 dark:bg-amber-950/30',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-500/30',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  },
  viewer: {
    bg: 'bg-slate-500/10 dark:bg-slate-900/40',
    text: 'text-slate-600 dark:text-slate-400',
    border: 'border-slate-500/30',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
};

const DEFAULT_THEME = {
  bg: 'bg-primary/10',
  text: 'text-primary',
  border: 'border-primary/30',
  badge: 'bg-primary/10 text-primary',
};

const MOCK_ROLES: RoleItem[] = [
  {
    id: '1',
    name: 'Super Admin',
    slug: 'super_admin',
    description: 'Master unrestricted access across all editorial pipelines, schemas, site settings, security rules, and edge routing.',
    isSystem: true,
    usersCount: 2,
    permissions: ['*'],
  },
  {
    id: '2',
    name: 'Content Editor',
    slug: 'editor',
    description: 'Full editorial authority. Can write, edit, approve, schedule, and publish live articles to the website.',
    isSystem: true,
    usersCount: 5,
    permissions: ['content.*', 'content.read', 'content.write', 'content.publish', 'media.read', 'media.write', 'taxonomy.read', 'taxonomy.write'],
  },
  {
    id: '3',
    name: 'Staff Author',
    slug: 'author',
    description: 'Can draft articles and upload media assets. Requires editorial sign-off or workflow approval before going live.',
    isSystem: true,
    usersCount: 12,
    permissions: ['content.read', 'content.write', 'media.read', 'media.write'],
  },
  {
    id: '4',
    name: 'Reviewer',
    slug: 'reviewer',
    description: 'Fact-checking and copy-editing role. Can review drafts, suggest revisions, and progress workflow approval states.',
    isSystem: true,
    usersCount: 3,
    permissions: ['content.read', 'content.review', 'workflows.*', 'media.read'],
  },
  {
    id: '5',
    name: 'Viewer',
    slug: 'viewer',
    description: 'Read-only access to published articles, media library assets, and performance analytics.',
    isSystem: true,
    usersCount: 8,
    permissions: ['content.read', 'media.read', 'analytics.read'],
  },
];

const CAPABILITY_GROUPS = [
  {
    id: 'content',
    name: 'Editorial & Articles',
    icon: FileText,
    description: 'Reading, authoring, publishing, and archiving articles',
    items: [
      { action: 'content.read', label: 'Read & Browse Articles', desc: 'View published and draft articles across all verticals' },
      { action: 'content.write', label: 'Create & Edit Drafts', desc: 'Write new articles, save drafts, and update copy' },
      { action: 'content.publish', label: 'Publish Live to Web', desc: 'Make articles immediately visible on public website' },
      { action: 'content.delete', label: 'Delete Articles', desc: 'Permanently remove articles and revisions' },
    ],
  },
  {
    id: 'media',
    name: 'Media & Digital Assets',
    icon: Image,
    description: 'Photography, WebP auto-cropping, and asset curation',
    items: [
      { action: 'media.read', label: 'Browse Media Library', desc: 'View asset thumbnails and image details' },
      { action: 'media.write', label: 'Upload & Crop Images', desc: 'Upload high-resolution photography and generate WebP variants' },
      { action: 'media.delete', label: 'Delete Media Assets', desc: 'Permanently purge assets from Cloudflare R2 bucket' },
    ],
  },
  {
    id: 'taxonomy',
    name: 'Taxonomy & Categorization',
    icon: Tags,
    description: 'Culture, Newscast, Odyssey, and topic tags',
    items: [
      { action: 'taxonomy.read', label: 'View Categories & Tags', desc: 'Inspect editorial taxonomy structures' },
      { action: 'taxonomy.write', label: 'Manage Taxonomies', desc: 'Create, rename, or reorder categories and metadata tags' },
    ],
  },
  {
    id: 'settings',
    name: 'Site & System Settings',
    icon: Settings,
    description: 'URL redirects, domain settings, and platform configuration',
    items: [
      { action: 'settings.read', label: 'View System Settings', desc: 'Inspect environment and configuration settings' },
      { action: 'settings.write', label: 'Modify CMS Settings', desc: 'Change site metadata, edge redirects, and navigation menus' },
      { action: 'api.manage', label: 'API Keys & Webhooks', desc: 'Issue developer access tokens and configure webhook endpoints' },
    ],
  },
  {
    id: 'analytics',
    name: 'Analytics & Reporting',
    icon: BarChart3,
    description: 'Reader engagement, traffic metrics, and AdSense yield',
    items: [
      { action: 'analytics.read', label: 'Access Dashboards', desc: 'View traffic pageviews, reading times, and ad revenues' },
    ],
  },
];

export default function RolesPage() {
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [selectedRole, setSelectedRole] = useState<RoleItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form state
  const [formName, setFormName] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPerms, setFormPerms] = useState<string[]>(['content.read', 'media.read']);

  const loadRoles = () => {
    fetch('/api/v1/roles')
      .then((r) => r.json())
      .then((res) => {
        const list = res.roles?.length ? res.roles : MOCK_ROLES;
        setRoles(list);
        setSelectedRole(list[0] || null);
      })
      .catch(() => {
        setRoles(MOCK_ROLES);
        setSelectedRole(MOCK_ROLES[0]);
      });
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formSlug.trim()) return;

    try {
      await fetch('/api/v1/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          slug: formSlug.trim(),
          description: formDesc.trim(),
          permissionActions: formPerms,
        }),
      });
      setShowCreateModal(false);
      setFormName('');
      setFormSlug('');
      setFormDesc('');
      setFormPerms(['content.read', 'media.read']);
      loadRoles();
    } catch (e) {
      console.error(e);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`/api/v1/roles?id=${deleteTarget.id}`, { method: 'DELETE' });
      loadRoles();
    } finally {
      setDeleteTarget(null);
    }
  };

  const toggleFormPerm = (action: string) => {
    setFormPerms((prev) =>
      prev.includes(action) ? prev.filter((a) => a !== action) : [...prev, action]
    );
  };

  const isGranted = (role: RoleItem, action: string) => {
    if (role.slug === 'super_admin' || role.permissions.includes('*')) return true;
    if (role.permissions.includes(action)) return true;
    const prefix = action.split('.')[0] + '.*';
    return role.permissions.includes(prefix);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* ── Top Header Bar ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/70 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Roles &amp; Newsroom Access
            </h1>
            <Badge variant="outline" className="border-purple-500/40 text-purple-600 dark:text-purple-400 bg-purple-500/10 text-[10px] font-bold">
              RBAC Enabled
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">
            Clear role-based permissions for your editorial staff. Control who can draft, review, publish, and administer site settings.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setShowCreateModal(true)}
          className="h-9 gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Custom Role</span>
        </Button>
      </div>

      {/* ── Roles Cards Grid (Clean, Simple, Readable) ───────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Available Roles ({roles.length})
          </h2>
          <span className="text-[11px] text-muted-foreground">
            Click any role to inspect full permission breakdown below
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {roles.map((role) => {
            const theme = ROLE_THEMES[role.slug] || DEFAULT_THEME;
            const isSelected = selectedRole?.id === role.id;
            const isMaster = role.slug === 'super_admin' || role.permissions.includes('*');

            return (
              <Card
                key={role.id}
                onClick={() => setSelectedRole(role)}
                className={`p-4 flex flex-col justify-between cursor-pointer transition-all border ${
                  isSelected
                    ? `${theme.border} ring-2 ring-primary/30 shadow-md bg-card`
                    : 'border-border/80 hover:border-border hover:bg-muted/30 shadow-xs'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Avatar & Badges */}
                  <div className="flex items-center justify-between">
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold text-base ${theme.bg} ${theme.text}`}
                    >
                      {role.name.charAt(0)}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {role.isSystem ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          <Lock className="h-2.5 w-2.5" /> Core
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600">
                          Custom
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-bold text-sm text-foreground leading-snug">{role.name}</h3>
                    <p className="text-[11px] text-muted-foreground mt-1 line-clamp-3 leading-relaxed">
                      {role.description || 'Editorial team role.'}
                    </p>
                  </div>
                </div>

                {/* Footer Stats & Selection Indicator */}
                <div className="pt-3 border-t border-border/70 mt-3 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="h-3.5 w-3.5" />
                    <span className="font-medium text-[11px]">{role.usersCount} users</span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {isSelected ? 'Viewing' : 'Inspect'}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* ── Role Inspector: Clean Capability Matrix ─────────────────────── */}
      {selectedRole && (
        <Card className="shadow-xs overflow-hidden border-primary/30">
          <CardHeader className="bg-muted/30 p-5 border-b">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-lg ${
                    (ROLE_THEMES[selectedRole.slug] || DEFAULT_THEME).bg
                  } ${(ROLE_THEMES[selectedRole.slug] || DEFAULT_THEME).text}`}
                >
                  {selectedRole.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-bold text-foreground">
                      {selectedRole.name} Capabilities
                    </CardTitle>
                    {selectedRole.isSystem && (
                      <Badge variant="outline" className="text-[10px] font-mono">
                        System Protected
                      </Badge>
                    )}
                    {selectedRole.permissions.includes('*') && (
                      <Badge className="text-[10px] bg-purple-600 text-white">
                        Full Unrestricted Root
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs text-muted-foreground mt-0.5">
                    {selectedRole.description}
                  </CardDescription>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {!selectedRole.isSystem && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteTarget({ id: selectedRole.id, name: selectedRole.name })}
                    className="h-8 text-xs text-destructive hover:bg-destructive/10 gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Role</span>
                  </Button>
                )}
                <div className="text-right pl-3 border-l border-border/80">
                  <div className="text-sm font-bold text-foreground">{selectedRole.usersCount}</div>
                  <div className="text-[10px] text-muted-foreground">Assigned Users</div>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CAPABILITY_GROUPS.map((group) => {
                const Icon = group.icon;
                return (
                  <div key={group.id} className="space-y-2.5 p-4 rounded-xl border border-border/70 bg-card">
                    <div className="flex items-center justify-between pb-2 border-b border-border/60">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-foreground">{group.name}</h4>
                          <p className="text-[10px] text-muted-foreground">{group.description}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      {group.items.map((item) => {
                        const granted = isGranted(selectedRole, item.action);
                        return (
                          <div
                            key={item.action}
                            className={`flex items-center justify-between p-2.5 rounded-lg text-xs transition-colors ${
                              granted
                                ? 'bg-emerald-500/5 border border-emerald-500/20'
                                : 'bg-muted/20 border border-transparent opacity-60'
                            }`}
                          >
                            <div className="min-w-0 pr-2">
                              <span
                                className={`font-semibold block text-xs ${
                                  granted ? 'text-foreground' : 'text-muted-foreground'
                                }`}
                              >
                                {item.label}
                              </span>
                              <span className="text-[10px] text-muted-foreground block truncate">
                                {item.desc}
                              </span>
                            </div>

                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                                granted
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                                  : 'bg-muted text-muted-foreground/60'
                              }`}
                            >
                              {granted ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Granted</span>
                                </>
                              ) : (
                                <>
                                  <X className="h-3 w-3" />
                                  <span>Restricted</span>
                                </>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Modal: Create Custom Role ───────────────────────────────────── */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <Card className="max-w-xl w-full max-h-[90vh] flex flex-col shadow-2xl">
            <CardHeader className="pb-3 border-b">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-bold">Create Custom Team Role</CardTitle>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <CardDescription className="text-xs">
                Configure tailored permission levels for guest editors, contractors, or interns.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleCreate} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Role Display Name *</label>
                  <Input
                    required
                    value={formName}
                    onChange={(e) => {
                      setFormName(e.target.value);
                      setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'));
                    }}
                    placeholder="e.g. Freelance Reporter"
                    className="h-9 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Role Slug *</label>
                  <Input
                    required
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    placeholder="freelance_reporter"
                    className="h-9 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold">Role Description</label>
                <Input
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="e.g. Can draft and submit articles for Odyssey vertical only."
                  className="h-9 text-xs"
                />
              </div>

              {/* Permissions Checkbox Grid */}
              <div className="space-y-3 pt-2 border-t">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Select Granted Permissions ({formPerms.length})
                  </label>
                  <span className="text-[10px] text-muted-foreground">Check to enable</span>
                </div>

                <div className="space-y-4">
                  {CAPABILITY_GROUPS.map((group) => (
                    <div key={group.id} className="p-3 rounded-xl border bg-muted/20 space-y-2">
                      <div className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                        <group.icon className="h-3.5 w-3.5 text-primary" />
                        <span>{group.name}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {group.items.map((item) => {
                          const isChecked = formPerms.includes(item.action);
                          return (
                            <label
                              key={item.action}
                              className={`flex items-start gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                                isChecked
                                  ? 'border-primary bg-primary/10 text-primary font-medium'
                                  : 'border-border/70 hover:bg-muted/40 text-foreground'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleFormPerm(item.action)}
                                className="mt-0.5 rounded border-border text-primary"
                              />
                              <div className="min-w-0">
                                <span className="block text-xs leading-snug">{item.label}</span>
                                <span className="block text-[10px] text-muted-foreground leading-normal">
                                  {item.desc}
                                </span>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Create Custom Role
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ── Confirm Delete Custom Role ──────────────────────────────────── */}
      <ConfirmModal
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Custom Role"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Users assigned to this role will lose their custom privileges.`}
        confirmText="Delete Role"
        variant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
