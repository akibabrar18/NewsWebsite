'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  Menu,
  Radio,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { BrandLogo } from './BrandLogo';
import { DarkModeToggle } from './DarkModeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';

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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const moreContainerRef = useRef<HTMLDivElement>(null);
  const moreTriggerRef = useRef<HTMLButtonElement>(null);
  const moreItemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();
  const ui = getUIStrings(lang);

  const navCategories = categories.filter((c) => c.show_in_nav);
  const primaryCategories = navCategories.slice(0, 6);
  const overflowCategories = navCategories.slice(6);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!moreOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (
        moreContainerRef.current &&
        !moreContainerRef.current.contains(e.target as Node)
      ) {
        setMoreOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        moreTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  // Close mobile menu / search on Escape
  useEffect(() => {
    if (!mobileMenuOpen && !mobileSearchOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setMobileSearchOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen, mobileSearchOpen]);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    };
  }, []);

  const handleMoreMouseEnter = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setMoreOpen(true);
  };

  const handleMoreMouseLeave = () => {
    hoverCloseTimer.current = setTimeout(() => {
      setMoreOpen(false);
    }, 180);
  };

  const handleMoreTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMoreOpen(true);
      requestAnimationFrame(() => {
        moreItemRefs.current[0]?.focus();
      });
    } else if (e.key === 'Escape') {
      setMoreOpen(false);
    }
  };

  const handleDropdownItemKeyDown = (
    e: React.KeyboardEvent<HTMLAnchorElement>,
    index: number
  ) => {
    const total = overflowCategories.length + 1;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moreItemRefs.current[(index + 1) % total]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moreItemRefs.current[(index - 1 + total) % total]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      moreItemRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      moreItemRefs.current[total - 1]?.focus();
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}&lang=${lang}`);
  };

  return (
    <>
      {/* Unified Sticky Top Navbar: Brand Logo + Search + Controls + Category Navigation */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--tt-border)] bg-[var(--tt-surface)]/95 shadow-sm backdrop-blur-sm">
        {/* Main Masthead & Controls Row */}
        <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-6">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Mobile Menu Trigger (44x44) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="tt-btn-icon shrink-0 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Brand Logo */}
            <Link
              href={`/?lang=${lang}`}
              aria-label="The Telecast Home"
              className="inline-flex shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tt-ring)]"
            >
              <BrandLogo surface="auto" variant="responsive" />
            </Link>

            {/* Right-aligned Unified Controls: Search + Language + Dark Mode + Admin */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Desktop Aligned Search Bar (lg+) */}
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="hidden w-64 items-center gap-2 lg:flex xl:w-80"
              >
                <div className="relative flex-1">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-[var(--tt-text-muted)]"
                  >
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={ui.searchPlaceholder}
                    aria-label={ui.searchPlaceholder}
                    className="h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] pl-11 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] transition-colors duration-150 focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
                  />
                </div>
                <button type="submit" className="tt-btn tt-btn-primary shrink-0">
                  {ui.searchButton}
                </button>
              </form>

              {/* Language Switcher (EN | বাংলা) */}
              <Suspense fallback={<div className="h-[44px] w-[104px]" />}>
                <LanguageSwitcher currentLang={lang} />
              </Suspense>

              {/* Dark Mode Toggle (sm+) */}
              <div className="hidden sm:inline-flex">
                <DarkModeToggle />
              </div>

              {/* Admin Portal Button (md+) */}
              <Link
                href="/admin"
                className="tt-btn tt-btn-secondary hidden md:inline-flex"
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>{ui.adminPortal}</span>
              </Link>

              {/* Compact Search Toggle for Mobile & Tablet (<lg) */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label={mobileSearchOpen ? 'Close search' : 'Open search'}
                aria-expanded={mobileSearchOpen}
                className="tt-btn-icon shrink-0 lg:hidden"
              >
                {mobileSearchOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Search className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Expandable Search Bar for Mobile & Tablet (<lg) */}
          {mobileSearchOpen && (
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="mt-3 flex items-center gap-2 border-t border-[var(--tt-border)] pt-3 lg:hidden"
            >
              <div className="relative min-w-0 flex-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-[var(--tt-text-muted)]"
                >
                  <Search className="h-4 w-4" />
                </span>
                <input
                  ref={mobileSearchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={ui.searchPlaceholder}
                  aria-label={ui.searchPlaceholder}
                  className="h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] pl-11 pr-3 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
                />
              </div>
              <button type="submit" className="tt-btn tt-btn-primary shrink-0">
                {ui.searchButton}
              </button>
            </form>
          )}
        </div>

        {/* Integrated Category Navigation Bar */}
        <nav
          aria-label="Primary sections"
          className="border-t border-[var(--tt-border)] bg-[#050D1D] text-white"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
            {/* Primary horizontal links */}
            <div className="scrollbar-thin flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1">
              <Link
                href={`/?lang=${lang}`}
                prefetch={true}
                className={`inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  !activeCategorySlug
                    ? 'bg-[#D62027] text-white'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                {ui.home}
              </Link>

              <Link
                href={`/latest?lang=${lang}`}
                prefetch={true}
                className={`inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  activeCategorySlug === 'latest'
                    ? 'bg-[#D62027] text-white'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                {ui.latest}
              </Link>

              {primaryCategories.map((cat) => {
                const active = activeCategorySlug === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}?lang=${lang}`}
                    prefetch={true}
                    className={`inline-flex min-h-[44px] shrink-0 items-center rounded-md px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      active
                        ? 'bg-[#D62027] text-white'
                        : 'text-white/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {getCategoryName(cat, lang)}
                  </Link>
                );
              })}
            </div>

            {/* Overflow "More" Dropdown — positioned outside overflow-x-auto so it NEVER clips */}
            <div
              ref={moreContainerRef}
              onMouseEnter={handleMoreMouseEnter}
              onMouseLeave={handleMoreMouseLeave}
              className="relative shrink-0 py-1"
            >
              <button
                ref={moreTriggerRef}
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                onKeyDown={handleMoreTriggerKeyDown}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  moreOpen
                    ? 'bg-white/15 text-white'
                    : 'text-white/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{ui.moreSections}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div className="absolute right-0 top-full z-50 w-56 max-w-[calc(100vw-2rem)] pt-1">
                  <div
                    role="menu"
                    aria-label="More sections"
                    className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-1.5 text-[var(--tt-text)] shadow-xl"
                  >
                    {overflowCategories.map((cat, idx) => {
                      const active = activeCategorySlug === cat.slug;
                      return (
                        <Link
                          key={cat.id}
                          ref={(el) => {
                            moreItemRefs.current[idx] = el;
                          }}
                          role="menuitem"
                          href={`/category/${cat.slug}?lang=${lang}`}
                          onClick={() => setMoreOpen(false)}
                          onKeyDown={(e) => handleDropdownItemKeyDown(e, idx)}
                          className={`flex min-h-[44px] items-center justify-between rounded px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)] ${
                            active
                              ? 'bg-[#D62027] text-white'
                              : 'text-[var(--tt-text)] hover:bg-[var(--tt-surface-muted)] hover:text-[var(--tt-accent-text)]'
                          }`}
                        >
                          <span>{getCategoryName(cat, lang)}</span>
                          <span
                            className={`text-xs ${
                              active ? 'text-white/80' : 'text-[var(--tt-text-muted)]'
                            }`}
                          >
                            {lang === 'bn' ? cat.name_en : cat.name_bn}
                          </span>
                        </Link>
                      );
                    })}

                    <div className="my-1 border-t border-[var(--tt-border)]" />

                    <Link
                      ref={(el) => {
                        moreItemRefs.current[overflowCategories.length] = el;
                      }}
                      role="menuitem"
                      href={`/search?lang=${lang}`}
                      onClick={() => setMoreOpen(false)}
                      onKeyDown={(e) =>
                        handleDropdownItemKeyDown(e, overflowCategories.length)
                      }
                      className="flex min-h-[44px] items-center gap-2 rounded px-3 text-sm font-medium text-[var(--tt-text)] transition-colors duration-150 hover:bg-[var(--tt-surface-muted)] hover:text-[var(--tt-accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]"
                    >
                      <Search className="h-4 w-4 shrink-0" />
                      <span>
                        {lang === 'bn' ? 'আর্কাইভ ও অনুসন্ধান' : 'Search Archive'}
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Out Menu */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex md:hidden"
        >
          <div
            className="fixed inset-0 bg-[#050D1D]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[var(--tt-surface)] p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--tt-border)] pb-3">
              <BrandLogo surface="auto" variant="compact" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="tt-btn-icon"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-1 overflow-y-auto">
              <Link
                href={`/?lang=${lang}`}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold text-[var(--tt-primary)] hover:bg-[var(--tt-surface-muted)]"
              >
                {ui.home}
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}?lang=${lang}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-md px-3 text-sm font-medium text-[var(--tt-text)] hover:bg-[var(--tt-surface-muted)] hover:text-[var(--tt-accent-text)]"
                >
                  <span>{getCategoryName(cat, lang)}</span>
                  <span className="font-bangla text-xs text-[var(--tt-text-muted)]">
                    {lang === 'bn' ? cat.name_en : cat.name_bn}
                  </span>
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 border-t border-[var(--tt-border)] pt-3">
              <DarkModeToggle />
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="tt-btn tt-btn-primary flex-1"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{ui.adminPortal}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Breaking News Ticker */}
      {breakingArticles.length > 0 && (
        <aside
          aria-label="Breaking news"
          className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#D62027] bg-[var(--tt-surface)]/95 text-[var(--tt-text)] shadow-[0_-4px_16px_rgba(5,13,29,0.08)] backdrop-blur-sm"
        >
          <div className="mx-auto flex max-w-7xl items-center overflow-hidden">
            <div className="z-10 flex shrink-0 items-center gap-1.5 bg-[#D62027] px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-white sm:px-4">
              <Radio className="h-3.5 w-3.5" />
              <span>{ui.breakingLabel}</span>
            </div>

            <div className="relative flex-1 overflow-hidden py-2">
              <div className="animate-breaking-marquee items-center gap-8 whitespace-nowrap px-4">
                {[...breakingArticles, ...breakingArticles].map((item, idx) => (
                  <Link
                    key={`${item.id}-${idx}`}
                    href={`/news/${item.slug}?lang=${lang}`}
                    className="inline-flex items-center gap-2.5 text-sm text-[var(--tt-text)] transition-colors duration-150 hover:text-[var(--tt-accent-text)] hover:underline"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D62027]" />
                    <span className="bn-headline">{item.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
