'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  LayoutDashboard,
  FileText,
  Layers,
  Image,
  Images,
  Users,
  Globe,
  GitBranch,
  ChevronRight,
  ChevronsUpDown,
  BarChart3,
  BookOpen,
  Newspaper,
  Send,
  History,
  Key,
  Webhook,
  Download,
  Puzzle,
  Menu,
  RotateCcw,
  Tags,
  Search as SearchIcon,
  Shield,
  Settings,
  Cpu,
  X,
  MessageSquare,
  Calendar,
  FileSpreadsheet,
  Code2,
  DollarSign,
  Mail,
  SlidersHorizontal,
  LogOut,
  UserCheck,
  ShieldCheck,
  Sparkles,
  Shirt,
  ShoppingBag,
  Compass,
  FolderHeart,
  RefreshCw,
  TrendingUp,
  Wand2,
  UploadCloud,
  ShieldAlert,
  Pencil,
  CheckCircle2,
} from 'lucide-react';
import { useSidebar } from '@/components/sidebar-context';
import { useModules } from '@/components/modules-context';
import { useAuth } from '@/components/auth-context';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  iconColor: string;
  moduleId?: string; // If set, hidden when module is deactivated
  hasChevron?: boolean;
  badge?: string;
  requiredPermission?: string; // e.g. 'content.read', 'media.read'
  allowedRoles?: string[]; // Optional role whitelist
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [
      {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
        iconColor: 'text-blue-500',
      },
    ],
  },
  {
    title: 'Content',
    items: [
      {
        title: 'Articles',
        href: '/admin/content',
        icon: BookOpen,
        iconColor: 'text-emerald-500',
        moduleId: 'content_core',
        requiredPermission: 'content.read',
      },
      {
        title: 'Pages',
        href: '/admin/pages',
        icon: Newspaper,
        iconColor: 'text-teal-500',
        moduleId: 'content_core',
        requiredPermission: 'content.read',
      },
      {
        title: 'Hero Sliders',
        href: '/admin/sliders',
        icon: SlidersHorizontal,
        iconColor: 'text-amber-400',
        moduleId: 'hero_slider',
        requiredPermission: 'sliders.read',
      },
    ],
  },
  {
    title: 'Fashion Gallery',
    items: [
      {
        title: 'Overview',
        href: '/admin/fashion',
        icon: Sparkles,
        iconColor: 'text-rose-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.read',
      },
      {
        title: 'All Dresses',
        href: '/admin/fashion/dresses',
        icon: Shirt,
        iconColor: 'text-pink-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.read',
      },
      {
        title: 'Product Discovery',
        href: '/admin/fashion/discovery',
        icon: Compass,
        iconColor: 'text-indigo-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.sync',
      },
      {
        title: 'Categories',
        href: '/admin/fashion/categories',
        icon: Tags,
        iconColor: 'text-purple-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.read',
      },
      {
        title: 'Collections',
        href: '/admin/fashion/collections',
        icon: FolderHeart,
        iconColor: 'text-rose-400',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.read',
      },
      {
        title: 'Amazon Integration',
        href: '/admin/fashion/amazon',
        icon: ShoppingBag,
        iconColor: 'text-amber-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.manage',
      },
      {
        title: 'Synchronization History',
        href: '/admin/fashion/sync-history',
        icon: RefreshCw,
        iconColor: 'text-blue-400',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.sync',
      },
      {
        title: 'Affiliate Analytics',
        href: '/admin/fashion/affiliate',
        icon: TrendingUp,
        iconColor: 'text-emerald-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.analytics',
      },
      {
        title: 'Try-On Management',
        href: '/admin/fashion/try-on',
        icon: Wand2,
        iconColor: 'text-violet-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.tryon',
      },
      {
        title: 'User Uploads',
        href: '/admin/fashion/uploads',
        icon: UploadCloud,
        iconColor: 'text-cyan-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.moderate',
      },
      {
        title: 'Moderation',
        href: '/admin/fashion/moderation',
        icon: ShieldAlert,
        iconColor: 'text-red-500',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.moderate',
      },
      {
        title: 'Settings',
        href: '/admin/fashion/settings',
        icon: Settings,
        iconColor: 'text-zinc-400',
        moduleId: 'fashion_gallery',
        requiredPermission: 'fashion.manage',
      },
    ],
  },
  {
    title: 'Amazon Affiliate Automation',
    items: [
      {
        title: 'Affiliate Overview',
        href: '/admin/affiliate',
        icon: TrendingUp,
        iconColor: 'text-amber-500',
        badge: 'Live',
      },
      {
        title: 'Products Catalogue',
        href: '/admin/affiliate/products',
        icon: ShoppingBag,
        iconColor: 'text-emerald-500',
      },
      {
        title: 'Amazon Settings & Sync',
        href: '/admin/affiliate/amazon',
        icon: RefreshCw,
        iconColor: 'text-blue-500',
      },
    ],
  },
  {
    title: 'Publishing & Editorial',
    items: [
      {
        title: 'Editorial Calendar',
        href: '/admin/calendar',
        icon: Calendar,
        iconColor: 'text-blue-500',
        moduleId: 'calendar',
        requiredPermission: 'calendar.read',
      },
      {
        title: 'Publishing Queue',
        href: '/admin/publishing',
        icon: Send,
        iconColor: 'text-emerald-500',
        moduleId: 'publishing_queue',
        requiredPermission: 'content.publish',
      },
      {
        title: 'Workflows & Approvals',
        href: '/admin/workflows',
        icon: GitBranch,
        iconColor: 'text-orange-500',
        moduleId: 'workflows',
        requiredPermission: 'workflows.read',
      },
      {
        title: 'Content Revisions',
        href: '/admin/revisions',
        icon: History,
        iconColor: 'text-cyan-500',
        moduleId: 'revisions',
        requiredPermission: 'revisions.read',
      },
    ],
  },
  {
    title: 'Media & Assets',
    items: [
      {
        title: 'Albums & Gallery',
        href: '/admin/gallery',
        icon: Images,
        iconColor: 'text-emerald-400',
        moduleId: 'gallery',
      },
      {
        title: 'Media Library',
        href: '/admin/media',
        icon: Image,
        iconColor: 'text-amber-500',
        moduleId: 'media',
        requiredPermission: 'media.read',
      },
    ],
  },
  {
    title: 'Audience & Community',
    items: [
      {
        title: 'Newsletter',
        href: '/admin/newsletter',
        icon: Mail,
        iconColor: 'text-emerald-400',
        moduleId: 'newsletter',
        requiredPermission: 'newsletter.read',
      },
      {
        title: 'Forms & Leads',
        href: '/admin/forms',
        icon: FileSpreadsheet,
        iconColor: 'text-emerald-500',
        moduleId: 'forms',
        requiredPermission: 'forms.read',
      },
      {
        title: 'Comments & Discussions',
        href: '/admin/comments',
        icon: MessageSquare,
        iconColor: 'text-amber-400',
        badge: '2',
        moduleId: 'comments',
        requiredPermission: 'comments.read',
      },
    ],
  },
  {
    title: 'Marketing & SEO',
    items: [
      {
        title: 'SEO & Rank Markup',
        href: '/admin/seo',
        icon: SearchIcon,
        iconColor: 'text-green-500',
        moduleId: 'seo',
        requiredPermission: 'seo.manage',
      },
      {
        title: 'Tag Manager (GTM)',
        href: '/admin/gtm',
        icon: Code2,
        iconColor: 'text-sky-500',
        moduleId: 'gtm',
        requiredPermission: 'seo.manage',
      },
      {
        title: 'AdSense & Monetization',
        href: '/admin/ads',
        icon: DollarSign,
        iconColor: 'text-amber-500',
        moduleId: 'adsense',
        requiredPermission: 'ads.manage',
      },
      {
        title: 'URL Redirects',
        href: '/admin/redirects',
        icon: RotateCcw,
        iconColor: 'text-slate-400',
        moduleId: 'redirects',
        requiredPermission: 'redirects.manage',
      },
    ],
  },
  {
    title: 'Site Structure',
    items: [
      {
        title: 'Navigation Menus',
        href: '/admin/navigation',
        icon: Menu,
        iconColor: 'text-indigo-400',
        moduleId: 'navigation',
        requiredPermission: 'navigation.manage',
      },
      {
        title: 'Taxonomies',
        href: '/admin/taxonomies',
        icon: Tags,
        iconColor: 'text-rose-500',
        moduleId: 'taxonomies',
        requiredPermission: 'taxonomy.manage',
      },
    ],
  },
  {
    title: 'Security & Access',
    items: [
      {
        title: 'Security Center',
        href: '/admin/security',
        icon: ShieldCheck,
        iconColor: 'text-emerald-400',
        requiredPermission: 'settings.manage',
      },
      {
        title: 'Users',
        href: '/admin/users',
        icon: Users,
        iconColor: 'text-indigo-500',
        moduleId: 'users_roles',
        requiredPermission: 'users.read',
      },
      {
        title: 'Roles & Permissions',
        href: '/admin/roles',
        icon: Shield,
        iconColor: 'text-violet-500',
        moduleId: 'users_roles',
        requiredPermission: 'roles.manage',
      },
      {
        title: 'Governance Audit Logs',
        href: '/admin/audit-logs',
        icon: BarChart3,
        iconColor: 'text-slate-400',
        moduleId: 'audit_logs',
        requiredPermission: 'audit.read',
      },
    ],
  },
  {
    title: 'Headless CMS Settings',
    items: [
      {
        title: 'Site Settings',
        href: '/admin/settings',
        icon: Settings,
        iconColor: 'text-slate-400',
        moduleId: 'system_settings',
        requiredPermission: 'settings.manage',
      },
      {
        title: 'Content Models & Schemas',
        href: '/admin/content-types',
        icon: Layers,
        iconColor: 'text-purple-500',
        moduleId: 'content_core',
        requiredPermission: 'content_type.read',
      },
      {
        title: 'API Keys & Tokens',
        href: '/admin/api-keys',
        icon: Key,
        iconColor: 'text-amber-500',
        moduleId: 'api_keys',
        requiredPermission: 'api.manage',
      },
      {
        title: 'GraphQL Playground',
        href: '/admin/graphql',
        icon: Code2,
        iconColor: 'text-pink-500',
        moduleId: 'graphql',
        requiredPermission: 'api.manage',
      },
      {
        title: 'Webhooks Dispatcher',
        href: '/admin/webhooks',
        icon: Webhook,
        iconColor: 'text-pink-500',
        moduleId: 'webhooks',
        requiredPermission: 'webhooks.manage',
      },
      {
        title: 'Integrations Hub',
        href: '/admin/integrations',
        icon: Puzzle,
        iconColor: 'text-cyan-500',
        moduleId: 'integrations',
        requiredPermission: 'integrations.manage',
      },
      {
        title: 'Sites & Domains',
        href: '/admin/sites',
        icon: Globe,
        iconColor: 'text-cyan-600',
        moduleId: 'multisite',
        requiredPermission: 'sites.manage',
      },
      {
        title: 'Modules & Plugins',
        href: '/admin/modules',
        icon: SlidersHorizontal,
        iconColor: 'text-purple-500',
        moduleId: 'system_settings',
        requiredPermission: 'settings.manage',
      },
      {
        title: 'System Diagnostics',
        href: '/admin/system',
        icon: Cpu,
        iconColor: 'text-slate-400',
        moduleId: 'system_settings',
        requiredPermission: 'settings.manage',
      },
      {
        title: 'Import / Export',
        href: '/admin/import-export',
        icon: Download,
        iconColor: 'text-blue-400',
        moduleId: 'import_export',
        requiredPermission: 'import_export.manage',
      },
      {
        title: 'Email Delivery (Resend)',
        href: '/admin/emails',
        icon: Mail,
        iconColor: 'text-blue-400',
        moduleId: 'email',
        requiredPermission: 'email.manage',
      },
    ],
  },
];

const DEMO_ACCOUNTS = [
  { role: 'Administrator', email: 'mediabirdmag@gmail.com', pass: 'W3lc0m32M3d1aB1rd@999988', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  { role: 'Lead Editor', email: 'editor@headless.io', pass: 'EditorPass123!', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  { role: 'Staff Author', email: 'author@headless.io', pass: 'AuthorPass123!', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  { role: 'Reviewer', email: 'reviewer@headless.io', pass: 'ReviewerPass123!', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  { role: 'Developer', email: 'developer@headless.io', pass: 'DeveloperPass123!', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isMobileOpen, setIsMobileOpen, isCollapsed } = useSidebar();
  const [isHovered, setIsHovered] = useState(false);
  const isExpanded = isMobileOpen || !isCollapsed || isHovered;
  const { isModuleEnabled, counts } = useModules();
  const { user, hasPermission, logout, refreshUser, updateProfile } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState<string | null>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState(false);

  useEffect(() => {
    if (user) {
      setEditName(user.name || '');
      setEditEmail(user.email || '');
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    setIsSavingProfile(true);
    try {
      if (updateProfile) {
        await updateProfile({ name: editName.trim(), email: editEmail.trim() });
      }
      setProfileSavedMsg(true);
      setTimeout(() => {
        setProfileSavedMsg(false);
        setIsEditProfileOpen(false);
      }, 1000);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const [siteBranding, setSiteBranding] = useState<{ name: string; logoUrl: string }>({
    name: 'Media Bird Magazine',
    logoUrl: '',
  });

  const [isEditSiteOpen, setIsEditSiteOpen] = useState(false);
  const [editSiteName, setEditSiteName] = useState('Media Bird Magazine');
  const [isSavingSiteName, setIsSavingSiteName] = useState(false);
  const [siteSavedMsg, setSiteSavedMsg] = useState(false);

  const handleOpenEditSite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setEditSiteName(siteBranding.name);
    setIsEditSiteOpen(true);
  };

  const handleSaveSiteName = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = editSiteName.trim();
    if (!trimmed) return;
    setIsSavingSiteName(true);
    try {
      const res = await fetch('/api/v1/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmed,
          settings: { site_title: trimmed },
        }),
      });
      if (res.ok) {
        setSiteBranding((prev) => ({ ...prev, name: trimmed }));
        window.dispatchEvent(
          new CustomEvent('cms-settings-updated', {
            detail: { name: trimmed, logoUrl: siteBranding.logoUrl },
          })
        );
        setSiteSavedMsg(true);
        setTimeout(() => {
          setSiteSavedMsg(false);
          setIsEditSiteOpen(false);
        }, 900);
      }
    } catch (err) {
      console.error('Failed to update site name:', err);
    } finally {
      setIsSavingSiteName(false);
    }
  };

  useEffect(() => {
    // 1. Initial fetch from API
    fetch('/api/v1/settings')
      .then((r) => r.json())
      .then((data) => {
        const name = data.site?.name || data.settings?.site_title || 'Media Bird Magazine';
        const logoUrl = data.site?.branding?.logoUrl || data.settings?.site_logo || '';
        setSiteBranding({ name, logoUrl });
      })
      .catch(() => {});

    // 2. Listen for live updates dispatched from Settings page
    const handleBrandingUpdate = (e: any) => {
      if (e?.detail) {
        setSiteBranding({
          name: e.detail.name || 'Media Bird Magazine',
          logoUrl: e.detail.logoUrl || '',
        });
      }
    };

    window.addEventListener('cms-settings-updated', handleBrandingUpdate);
    return () => {
      window.removeEventListener('cms-settings-updated', handleBrandingUpdate);
    };
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route changes
  useEffect(() => {
    setIsMobileOpen(false);
    setProfileOpen(false);
  }, [pathname, setIsMobileOpen]);

  const handleQuickSwitch = async (email: string, pass: string) => {
    setSwitchingRole(email);
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      if (res.ok) {
        await refreshUser();
        setProfileOpen(false);
        window.location.href = '/admin';
      }
    } catch (e) {
      console.error('Role switch failed:', e);
    } finally {
      setSwitchingRole(null);
    }
  };

  // Filter items by module toggle AND role permissions
  const isItemVisible = (item: NavItem): boolean => {
    // 1. Module active check
    if (item.moduleId && !isModuleEnabled(item.moduleId)) {
      return false;
    }
    // 2. Role whitelist check
    if (item.allowedRoles && user && !item.allowedRoles.includes(user.role)) {
      return false;
    }
    // 3. Granular permission check
    if (item.requiredPermission && !hasPermission(item.requiredPermission)) {
      return false;
    }
    return true;
  };

  const visibleSections = SECTIONS.map((sec) => ({
    ...sec,
    items: sec.items
      .filter(isItemVisible)
      .map((item) => {
        if (item.href === '/admin/modules') {
          return {
            ...item,
            badge: `${counts.active}/${counts.total}`,
          };
        }
        return item;
      }),
  })).filter((sec) => sec.items.length > 0);

  // Determine user role badge color
  const getRoleBadgeStyle = (role: string = '') => {
    switch (role.toLowerCase()) {
      case 'super_admin':
      case 'admin':
        return 'bg-purple-500/15 text-purple-400 border-purple-500/30';
      case 'editor':
        return 'bg-blue-500/15 text-blue-400 border-blue-500/30';
      case 'author':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'reviewer':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      case 'developer':
        return 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30';
      default:
        return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[70] lg:hidden animate-in fade-in-50 duration-200"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Desktop placeholder spacer to keep page content aligned next to fixed sidebar */}
      <div
        className={cn(
          'hidden lg:block shrink-0 pointer-events-none transition-all duration-300 ease-in-out',
          isCollapsed ? 'w-20' : 'w-80'
        )}
        aria-hidden="true"
      />

      <aside
        suppressHydrationWarning
        onMouseEnter={() => {
          if (isCollapsed) setIsHovered(true);
        }}
        onMouseLeave={() => {
          if (isCollapsed) setIsHovered(false);
        }}
        className={cn(
          'border-r bg-card flex flex-col h-screen max-h-screen select-none overflow-hidden shrink-0 transition-all duration-300 ease-in-out',
          'fixed inset-y-0 left-0',
          isMobileOpen
            ? 'w-80 max-w-[85vw] translate-x-0 shadow-2xl z-[80]'
            : '-translate-x-full lg:translate-x-0 z-40',
          isExpanded ? 'w-80' : 'w-20',
          isCollapsed && isHovered && 'shadow-2xl z-50 border-r-border/80'
        )}
      >
        {/* Top Brand Header */}
        <div
          className={cn(
            'h-16 flex items-center border-b shrink-0 transition-all duration-300',
            isExpanded ? 'justify-between px-4' : 'justify-center px-2'
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Link
              href="/admin"
              onClick={() => setIsMobileOpen(false)}
              className="flex items-center gap-2.5 min-w-0 group cursor-pointer flex-1"
              title={siteBranding.name}
            >
              <div className="h-8.5 w-8.5 rounded-lg bg-foreground/10 border border-border flex items-center justify-center overflow-hidden shadow-2xs shrink-0 font-bold text-foreground text-xs uppercase tracking-wider select-none">
                {siteBranding.name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'MB'}
              </div>
              {isExpanded && (
                <div className="flex flex-col min-w-0 transition-opacity duration-200 animate-in fade-in flex-1">
                  <span className="font-semibold text-[14.5px] tracking-tight text-foreground leading-tight truncate">
                    {siteBranding.name}
                  </span>
                  <span className="text-[11.5px] text-muted-foreground/80 font-normal leading-tight truncate mt-0.5">
                    Admin Dashboard
                  </span>
                </div>
              )}
            </Link>

            {isExpanded && (
              <button
                type="button"
                onClick={handleOpenEditSite}
                className="p-1.5 rounded-md text-muted-foreground/70 hover:text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer"
                title="Edit Site Name"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {isExpanded && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted lg:hidden cursor-pointer"
                title="Close Menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Navigation Body */}
        <div
          className={cn(
            'flex-1 min-h-0 overflow-y-auto thin-scrollbar space-y-4 py-3.5 transition-all duration-300',
            isExpanded ? 'px-3.5' : 'px-2'
          )}
        >
          {visibleSections.map((sec) => (
            <div key={sec.title} className="space-y-1">
              {isExpanded ? (
                <div className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/60 transition-opacity duration-200">
                  {sec.title}
                </div>
              ) : (
                <div className="my-2 mx-auto w-5 h-px bg-border/50" />
              )}
              <div className="space-y-0.5 pt-0.5">
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/admin'
                      ? pathname === '/admin'
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      title={!isExpanded ? item.title : undefined}
                      className={cn(
                        'flex items-center rounded-lg text-[15px] transition-all relative group',
                        isExpanded
                          ? 'justify-between px-3.5 py-2.5 h-10'
                          : 'justify-center h-10 w-10 mx-auto',
                        isActive
                          ? 'bg-accent/90 text-foreground font-medium shadow-2xs'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent/50 font-normal'
                      )}
                    >
                      <div className={cn('flex items-center min-w-0', isExpanded ? 'gap-3' : 'justify-center')}>
                        <Icon className={cn('h-4.5 w-4.5 shrink-0', item.iconColor)} />
                        {isExpanded && (
                          <span className="truncate text-[15px] transition-opacity duration-200">{item.title}</span>
                        )}
                      </div>
                      {isExpanded && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.badge && (
                            <span className="px-1.5 py-0.2 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                              {item.badge}
                            </span>
                          )}
                          {item.hasChevron && (
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/40" />
                          )}
                        </div>
                      )}
                      {!isExpanded && isActive && (
                        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Pinned User Profile with Role Badging and Account Menu */}
        <div
          className={cn(
            'border-t bg-card shrink-0 relative transition-all duration-300',
            isExpanded ? 'p-3.5' : 'p-2'
          )}
          ref={profileMenuRef}
        >
          {profileOpen && (
            <div
              className={cn(
                'absolute bottom-full mb-2 rounded-xl border border-border bg-card shadow-2xl p-3 z-50 animate-in fade-in-50 slide-in-from-bottom-2 duration-150',
                isExpanded ? 'left-3 right-3' : 'left-2 w-80'
              )}
            >
              <div className="flex items-center gap-3 pb-3 border-b border-border/70">
                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    user?.name?.charAt(0) || 'U'
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-semibold text-foreground truncate">
                    {user?.name || 'User'}
                  </span>
                  <span className="text-[12px] text-muted-foreground truncate">
                    {user?.email || 'user@headless.io'}
                  </span>
                  <span
                    className={cn(
                      'inline-block mt-1 self-start px-2 py-0.5 rounded-full text-[10.5px] font-semibold border',
                      getRoleBadgeStyle(user?.role)
                    )}
                  >
                    {user?.roleName || user?.role || 'Guest'}
                  </span>
                </div>
              </div>

              {/* Change Admin Name Button */}
              <div className="pt-2 pb-1 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => {
                    setEditName(user?.name || '');
                    setEditEmail(user?.email || '');
                    setIsEditProfileOpen(true);
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-foreground hover:bg-accent/80 transition-colors cursor-pointer border border-border/60"
                >
                  <div className="flex items-center gap-2">
                    <Pencil className="h-3.5 w-3.5 text-primary" />
                    <span>Change Admin Name</span>
                  </div>
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-semibold">Edit</span>
                </button>
              </div>

              {/* Role Emulation Switcher */}
              <div className="pt-2.5 pb-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70 mb-1.5 px-1 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-amber-400" />
                  Switch Role (Test View)
                </div>
                <div className="space-y-1">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      disabled={switchingRole !== null || user?.email === acc.email}
                      onClick={() => handleQuickSwitch(acc.email, acc.pass)}
                      className={cn(
                        'w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[12.5px] transition-colors text-left cursor-pointer',
                        user?.email === acc.email
                          ? 'bg-accent/80 font-medium text-foreground'
                          : 'hover:bg-muted/70 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0 truncate">
                        <UserCheck className="h-3.5 w-3.5 shrink-0 opacity-70" />
                        <span className="truncate">{acc.role}</span>
                      </div>
                      {user?.email === acc.email ? (
                        <span className="text-[10px] font-semibold text-emerald-400">Current</span>
                      ) : (
                        <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded border', acc.color)}>
                          Test
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sign Out Button */}
              <div className="pt-2 border-t border-border/70">
                <button
                  type="button"
                  onClick={() => logout()}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] text-rose-500 hover:bg-rose-500/10 hover:text-rose-400 transition-colors font-medium cursor-pointer"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Trigger button */}
          <div
            onClick={() => setProfileOpen(!profileOpen)}
            className={cn(
              'flex items-center rounded-lg hover:bg-accent/60 transition-colors cursor-pointer group',
              isExpanded ? 'justify-between px-3 py-2.5' : 'justify-center p-1.5 mx-auto'
            )}
            title={!isExpanded ? (user?.name || 'Administrator') : undefined}
          >
            <div className={cn('flex items-center min-w-0', isExpanded ? 'gap-3' : 'justify-center')}>
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-semibold text-xs flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  user?.name?.charAt(0) || 'A'
                )}
              </div>
              {isExpanded && (
                <div className="flex flex-col min-w-0">
                  <span className="text-[14px] font-medium text-foreground truncate leading-tight group-hover:text-foreground">
                    {user?.name || 'Administrator'}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={cn(
                        'px-1.5 py-0.2 rounded text-[10.5px] font-semibold border leading-tight truncate',
                        getRoleBadgeStyle(user?.role)
                      )}
                    >
                      {user?.roleName || user?.role || 'Admin'}
                    </span>
                  </div>
                </div>
              )}
            </div>
            {isExpanded && (
              <ChevronsUpDown className="h-4 w-4 text-muted-foreground/60 group-hover:text-foreground transition-colors shrink-0" />
            )}
          </div>
        </div>
        {/* Edit Admin Profile Modal */}
      <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Change Administrator Name</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Update your administrative display name and email. Changes will apply immediately across the entire dashboard and remain persistent.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} className="space-y-4 py-2">
            {profileSavedMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Admin name updated successfully!</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Admin Display Name</label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g. Alex Morgan"
                className="h-9 text-sm"
                required
              />
              <p className="text-[11px] text-muted-foreground">
                Displayed in the sidebar, header, audit logs, and revision authoring history.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Admin Email Address</label>
              <Input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder="mediabirdmag@gmail.com"
                className="h-9 text-sm"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditProfileOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSavingProfile || !editName.trim()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              >
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Site Name & Branding Modal */}
      <Dialog open={isEditSiteOpen} onOpenChange={setIsEditSiteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-primary shrink-0" />
              <span>Change Publication / Site Name</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Update the site name displayed across your admin masthead, browser page titles, and public magazine navigation.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveSiteName} className="space-y-4 py-2">
            {siteSavedMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Site name updated successfully!</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Publication / Site Name</label>
              <Input
                value={editSiteName}
                onChange={(e) => setEditSiteName(e.target.value)}
                placeholder="e.g. Media Bird Magazine"
                className="h-9 text-sm"
                required
                autoFocus
              />
              <p className="text-[11px] text-muted-foreground">
                Applies immediately to the sidebar masthead, header, SEO metadata, and settings.
              </p>
            </div>

            <DialogFooter className="pt-2 flex items-center justify-between sm:justify-between w-full">
              <Link
                href="/admin/settings"
                onClick={() => setIsEditSiteOpen(false)}
                className="text-xs text-primary hover:underline font-medium"
              >
                Advanced Settings &rarr;
              </Link>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditSiteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isSavingSiteName || !editSiteName.trim()}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                >
                  {isSavingSiteName ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

    </aside>
    </>
  );
}

export { ScrollArea };
