import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import {
  getBreakingArticles,
  getCategories,
  searchArticles,
} from '@/lib/queries';
import { getUIStrings } from '@/lib/i18n';
import { resolveServerLanguage } from '@/lib/i18n-server';

interface SearchPageProps {
  searchParams: Promise<{ q?: string; lang?: string; page?: string }>;
}

const PAGE_SIZE = 12;

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const sp = await searchParams;
  const query = (sp.q || '').trim();
  const lang = await resolveServerLanguage(sp.lang);
  const page = Math.max(1, Number.parseInt(sp.page || '1', 10) || 1);

  const [categories, breakingArticles, result] = await Promise.all([
    getCategories(),
    getBreakingArticles(lang),
    searchArticles(query, lang, page, PAGE_SIZE),
  ]);

  const ui = getUIStrings(lang);
  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories}
        breakingArticles={breakingArticles}
        lang={lang}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-8 rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6">
          <h1 className="bn-headline text-2xl font-bold text-[var(--tt-primary)]">
            {lang === 'bn' ? 'সংবাদ অনুসন্ধান' : 'Search The Telecast Archive'}
          </h1>

          <form
            action="/search"
            method="GET"
            className="mt-4 flex flex-col gap-3 sm:flex-row"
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
                name="q"
                defaultValue={query}
                placeholder={ui.searchPlaceholder}
                className="h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] pl-11 pr-4 text-sm text-[var(--tt-text)] placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>
            {lang !== 'all' && <input type="hidden" name="lang" value={lang} />}
            <button type="submit" className="tt-btn tt-btn-primary">
              {ui.searchButton}
            </button>
          </form>

          {query && (
            <p className="mt-3 text-xs text-[var(--tt-text-muted)]">
              {lang === 'bn'
                ? `"${query}" এর জন্য ${result.total}টি সংবাদ পাওয়া গেছে`
                : `Found ${result.total} result(s) for "${query}"`}
            </p>
          )}
        </div>

        {result.articles.length === 0 ? (
          <div className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-12 text-center text-[var(--tt-text-muted)]">
            {ui.noArticlesFound}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.articles.map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  lang={lang}
                  variant="grid"
                  showExcerpt
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
                    className="tt-btn tt-btn-secondary"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {ui.previous}
                  </Link>
                )}

                <span className="text-xs font-semibold text-[var(--tt-text-muted)]">
                  {page} / {totalPages}
                </span>

                {page < totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
                    className="tt-btn tt-btn-secondary"
                  >
                    {ui.next}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer categories={categories} lang={lang} />
    </div>
  );
}
