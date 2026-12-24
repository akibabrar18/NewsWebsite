'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FilePlus2,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Newspaper,
  ShieldCheck,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { DarkModeToggle } from '@/components/news/DarkModeToggle';
import { BrandLogo } from '@/components/news/BrandLogo';

interface AdminShellProps {
  userEmail: string;
  userRole: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/articles', label: 'Articles', icon: Newspaper, exact: false },
  { href: '/admin/articles/new', label: 'Add News', icon: FilePlus2, exact: true },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree, exact: false },
  { href: '/admin/ads', label: 'Ads Manager', icon: Megaphone, exact: false },
  { href: '/admin/security', label: 'Security & 2FA', icon: ShieldCheck, exact: false },
];

export function AdminShell({ userEmail, userRole, children }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/admin/session', { method: 'DELETE' });
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.assign('/admin/login');
    } finally {
      setSigningOut(false);
    }
  };

  const renderNavLinks = (onClick?: () => void) => (
    <nav className="space-y-1">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href ||
            (pathname.startsWith(item.href + '/') &&
              item.href !== '/admin/articles');
        const isArticlesActive =
          item.href === '/admin/articles' &&
          pathname.startsWith('/admin/articles') &&
          pathname !== '/admin/articles/new';
        const isActive = active || isArticlesActive;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={`font-ui-meta flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#f5f5f4] dark:bg-[#0d1016]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141821] lg:flex">
        <div className="border-b border-[var(--tt-border)] px-4 py-4">
          <Link href="/admin" className="block">
            <BrandLogo surface="auto" variant="compact" />
            <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--tt-accent-text)]">
              Newsroom CMS
            </p>
          </Link>
        </div>

        <div className="flex-1 p-4">{renderNavLinks()}</div>

        <div className="border-t border-neutral-200 p-4 dark:border-neutral-800">
          <Link
            href="/"
            className="font-ui-meta mb-3 flex items-center justify-center gap-1.5 rounded-md border border-neutral-200 px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Newspaper
          </Link>

          <div className="font-ui-meta mb-3 truncate text-xs text-neutral-500 dark:text-neutral-400">
            <p className="truncate font-medium text-neutral-800 dark:text-neutral-200">
              {userEmail}
            </p>
            <p className="uppercase tracking-wider text-[10px] text-red-600 dark:text-red-400">
              Role: {userRole}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="font-ui-meta flex w-full items-center justify-center gap-1.5 rounded-md bg-neutral-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 dark:bg-neutral-800 dark:hover:bg-neutral-700"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col bg-white p-4 shadow-xl dark:bg-[#141821]">
            <div className="mb-4 flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
              <span className="font-bold text-neutral-950 dark:text-white">
                Newsroom CMS
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded p-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1">
              {renderNavLinks(() => setSidebarOpen(false))}
            </div>
            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
              <button
                type="button"
                onClick={handleSignOut}
                className="font-ui-meta flex w-full items-center justify-center gap-1.5 rounded-md bg-neutral-900 px-3 py-2 text-xs font-semibold text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-[#141821]/95 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-md border border-neutral-200 p-1.5 text-neutral-700 dark:border-neutral-700 dark:text-neutral-200 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-ui-meta text-sm font-semibold text-neutral-800 dark:text-neutral-200">
              Editorial Control Panel
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/articles/new"
              className="font-ui-meta inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>Add News</span>
            </Link>
            <DarkModeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
