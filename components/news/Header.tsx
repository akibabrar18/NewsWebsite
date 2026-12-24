'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, Search, ShieldCheck, X, Radio } from 'lucide-react';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { DarkModeToggle } from './DarkModeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LiveDhakaClock } from './LiveDhakaClock';

interface HeaderProps {
  categories: Category[];
  breakingArticles: ArticleWithCategory[];
  lang: LanguageFilter;
  activeCategorySlug?: string;
}

export function Header({
  categories,
  breakingArticles,
  lang,
  activeCategorySlug,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();
  const ui = getUIStrings(lang);

  const navCategories = categories.filter((c) => c.show_in_nav);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}${lang !== 'all' ? `&lang=${lang}` : ''}`);
  };

  return (
    <header className="w-full border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#12151c]">
      {/* Top Utility Bar */}
      <div className="border-b border-neutral-200/80 bg-[#f5f3ee] dark:border-neutral-800 dark:bg-[#0c0e13]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <LiveDhakaClock lang={lang} />

          <div className="flex items-center gap-2">
            <Suspense fallback={null}>
              <LanguageSwitcher currentLang={lang} />
            </Suspense>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Toggle search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <Search className="h-4 w-4" />
            </button>

            <DarkModeToggle />

            <Link
              href="/admin"
              className="font-ui-meta hidden items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-red-500 dark:hover:text-red-400 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{ui.adminPortal}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-[#161a23]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3 sm:px-6"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              autoFocus
              className="w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            />
            <button
              type="submit"
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              {ui.searchButton}
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="rounded-md p-2 text-neutral-500 hover:bg-neutral-200 dark:hover:bg-neutral-800"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Masthead */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 md:py-5">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex w-full items-center justify-between md:w-auto">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 text-neutral-800 dark:border-neutral-700 dark:text-neutral-200 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" className="group text-center md:text-left">
              <div className="flex flex-col">
                <span className="bn-headline text-2xl font-bold tracking-tight text-neutral-950 transition group-hover:text-red-700 dark:text-white dark:group-hover:text-red-400 sm:text-3xl md:text-4xl">
                  {lang === 'en' ? ui.siteNameEn : ui.siteNameBn}
                </span>
                <span className="font-ui-meta mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
                  {lang === 'en'
                    ? 'দৈনিক বাংলা ক্রনিকল • DHAKA EDITION'
                    : 'THE BANGLA CHRONICLE • বাংলা ও ইংরেজি সংস্করণ'}
                </span>
              </div>
            </Link>

            <div className="w-10 md:hidden" />
          </div>

          {/* Optional Editorial Ad / Edition Banner Slot */}
          <div className="hidden h-[72px] w-[420px] items-center justify-between rounded border border-dashed border-neutral-300 bg-neutral-50 px-5 text-xs text-neutral-500 dark:border-neutral-700 dark:bg-neutral-900/60 dark:text-neutral-400 lg:flex">
            <div>
              <p className="font-ui-meta text-[10px] font-semibold uppercase tracking-widest text-neutral-400">
                Sponsored / Editorial Desk
              </p>
              <p className="mt-0.5 font-medium text-neutral-700 dark:text-neutral-300">
                {ui.tagline}
              </p>
            </div>
            <span className="font-ui-meta rounded bg-red-600/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:bg-red-500/20 dark:text-red-400">
              24/7 LIVE
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Category Bar */}
      <nav
        aria-label="Primary categories"
        className="sticky top-0 z-30 border-t border-neutral-200 bg-white/95 backdrop-blur dark:border-neutral-800 dark:bg-[#12151c]/95"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="scrollbar-thin flex items-center gap-1 overflow-x-auto py-2">
            <Link
              href="/"
              className={`shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition ${
                !activeCategorySlug
                  ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-red-600 dark:text-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              {ui.home}
            </Link>

            {navCategories.map((cat) => {
              const active = activeCategorySlug === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className={`shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-red-600 text-white'
                      : 'text-neutral-800 hover:bg-neutral-100 hover:text-red-600 dark:text-neutral-200 dark:hover:bg-neutral-800 dark:hover:text-red-400'
                  }`}
                >
                  {getCategoryName(cat, lang)}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <div className="border-t border-red-700/20 bg-neutral-950 text-white dark:border-neutral-800 dark:bg-black">
          <div className="mx-auto flex max-w-7xl items-center overflow-hidden">
            <div className="z-10 flex shrink-0 items-center gap-1.5 bg-red-600 px-3.5 py-2 text-xs font-bold tracking-wide text-white sm:px-4">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span>{ui.breakingLabel}</span>
            </div>

            <div className="relative flex-1 overflow-hidden py-2">
              <div className="animate-breaking-marquee items-center gap-8 whitespace-nowrap px-4">
                {[...breakingArticles, ...breakingArticles].map((item, idx) => (
                  <Link
                    key={`${item.id}-${idx}`}
                    href={`/news/${item.slug}`}
                    className="inline-flex items-center gap-2.5 text-sm leading-relaxed text-neutral-100 transition hover:text-red-400"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                    <span className="bn-headline">{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Slide-Out Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white p-5 shadow-2xl dark:bg-[#141821]">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3 dark:border-neutral-800">
              <span className="text-lg font-bold text-neutral-950 dark:text-white">
                {lang === 'en' ? ui.siteNameEn : ui.siteNameBn}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded p-1.5 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4 flex gap-1.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ui.searchPlaceholder}
                className="w-full rounded border border-neutral-300 bg-neutral-50 px-3 py-1.5 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              />
              <button
                type="submit"
                className="rounded bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4 flex-1 space-y-1 overflow-y-auto">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded px-3 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 dark:text-neutral-100 dark:hover:bg-neutral-800"
              >
                {ui.home}
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  <span>{cat.name_bn}</span>
                  <span className="font-ui-meta text-xs text-neutral-500">
                    {cat.name_en}
                  </span>
                </Link>
              ))}
            </div>

            <div className="border-t border-neutral-200 pt-3 dark:border-neutral-800">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-md bg-neutral-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-neutral-950"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{ui.adminPortal}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
