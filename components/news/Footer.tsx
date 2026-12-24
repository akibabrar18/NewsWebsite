import Link from 'next/link';
import type { Category, LanguageFilter } from '@/types/news';
import { getCategoryName, getUIStrings } from '@/lib/i18n';

interface FooterProps {
  categories: Category[];
  lang: LanguageFilter;
}

export function Footer({ categories, lang }: FooterProps) {
  const ui = getUIStrings(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-4 border-neutral-900 bg-[#f3f1eb] text-neutral-800 dark:border-neutral-700 dark:bg-[#0b0d12] dark:text-neutral-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Masthead & About */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <h2 className="bn-headline text-2xl font-bold text-neutral-950 dark:text-white">
                {ui.siteNameBn}
              </h2>
              <p className="font-ui-meta text-xs font-semibold uppercase tracking-[0.18em] text-red-600 dark:text-red-400">
                {ui.siteNameEn}
              </p>
            </Link>
            <p className="bn-body mt-4 text-sm text-neutral-600 dark:text-neutral-400">
              {ui.footerAbout}
            </p>
            <p className="mt-4 text-xs text-neutral-500 dark:text-neutral-400">
              {ui.editorDesk}
            </p>
          </div>

          {/* Category Sitemap */}
          <div className="md:col-span-4">
            <h3 className="font-ui-meta text-xs font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
              {lang === 'en' ? 'Sections' : 'বিভাগসমূহ'}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="text-neutral-700 transition hover:text-red-600 dark:text-neutral-300 dark:hover:text-red-400"
                >
                  {getCategoryName(cat, lang)}
                </Link>
              ))}
            </div>
          </div>

          {/* Newsroom & Links */}
          <div className="md:col-span-3">
            <h3 className="font-ui-meta text-xs font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
              {lang === 'en' ? 'Newsroom' : 'বার্তা কক্ষ'}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-neutral-700 dark:text-neutral-300">
              <li>
                <Link href="/search" className="hover:text-red-600 dark:hover:text-red-400">
                  {lang === 'en' ? 'Archive & Search' : 'আর্কাইভ ও অনুসন্ধান'}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-red-600 dark:hover:text-red-400">
                  {lang === 'en' ? 'Editorial CMS Login' : 'সম্পাদকীয় প্যানেল'}
                </Link>
              </li>
              <li className="text-xs text-neutral-500 dark:text-neutral-400">
                Email: newsroom@banglachronicle.example
              </li>
              <li className="text-xs text-neutral-500 dark:text-neutral-400">
                Phone: +880 2-5500-0000
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-neutral-300/80 pt-6 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400 sm:flex-row">
          <p>
            © {year} {ui.siteNameEn} ({ui.siteNameBn}). {ui.copyright}
          </p>
          <div className="font-ui-meta flex items-center gap-4">
            <span>Facebook</span>
            <span>X / Twitter</span>
            <span>YouTube</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
