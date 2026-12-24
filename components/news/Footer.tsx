import Link from 'next/link';
import type { Category, LanguageFilter } from '@/types/news';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  categories: Category[];
  lang: LanguageFilter;
}

export function Footer({ categories, lang }: FooterProps) {
  const ui = getUIStrings(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-4 border-[#D62027] bg-[var(--tt-surface-muted)] pb-14 text-[var(--tt-text)] dark:bg-[#050D1D] dark:text-[#F4F5F7]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Masthead & About (auto switches navy-black logo in light mode, off-white + red flag in dark mode) */}
          <div className="md:col-span-5">
            <Link
              href="/"
              aria-label="The Telecast Home"
              className="inline-flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tt-ring)]"
            >
              <BrandLogo surface="auto" variant="full" />
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--tt-text-muted)]">
              {ui.footerAbout}
            </p>
            <p className="mt-3 text-xs text-[var(--tt-text-muted)]">
              {ui.editorDesk}
            </p>
          </div>

          {/* Category Sitemap */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--tt-text-muted)]">
              {lang === 'bn' ? 'বিভাগসমূহ' : 'Sections'}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="inline-flex min-h-[36px] items-center text-[var(--tt-primary)] transition-colors duration-150 hover:text-[var(--tt-accent-text)]"
                >
                  {getCategoryName(cat, lang)}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsroom & Contact */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--tt-text-muted)]">
              {lang === 'bn' ? 'বার্তা কক্ষ' : 'Newsroom'}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[var(--tt-primary)]">
              <li>
                <Link
                  href={`/latest?lang=${lang}`}
                  className="inline-flex min-h-[36px] items-center transition-colors duration-150 hover:text-[var(--tt-accent-text)]"
                >
                  {lang === 'bn' ? 'সর্বশেষ সংবাদ' : 'Latest News'}
                </Link>
              </li>
              <li>
                <Link
                  href={`/search?lang=${lang}`}
                  className="inline-flex min-h-[36px] items-center transition-colors duration-150 hover:text-[var(--tt-accent-text)]"
                >
                  {lang === 'bn' ? 'আর্কাইভ ও অনুসন্ধান' : 'Archive & Search'}
                </Link>
              </li>
              <li className="pt-2 text-xs text-[var(--tt-text-muted)]">
                Email: newsroom@thetelecast.com
              </li>
              <li className="text-xs text-[var(--tt-text-muted)]">
                Phone: +880 2-5500-0000
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[var(--tt-border)] pt-6 text-xs text-[var(--tt-text-muted)] sm:flex-row">
          <p>
            © {year} {ui.brandName} — {ui.tagline}. {ui.copyright}
          </p>
          <div className="flex items-center gap-4">
            <span>Facebook</span>
            <span>X / Twitter</span>
            <span>YouTube</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
