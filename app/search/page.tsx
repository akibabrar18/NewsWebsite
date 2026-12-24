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

export const dynamic = 'force-dynamic';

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
        <div className="mb-8 rounded-sm border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-[#141821]">
          <h1 className="bn-headline text-2xl font-bold text-neutral-950 dark:text-white">
            {lang === 'en' ? 'Search News Archive' : 'সংবাদ অনুসন্ধান'}
          </h1>

          <form action="/search" method="GET" className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder={ui.searchPlaceholder}
                className="w-full rounded-md border border-neutral-300 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>
            {lang !== 'all' && <input type="hidden" name="lang" value={lang} />}
            <button
              type="submit"
              className="rounded-md bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              {ui.searchButton}
            </button>
          </form>

          {query && (
            <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
              {lang === 'en'
                ? `Found ${result.total} result(s) for "${query}"`
                : `"${query}" এর জন্য ${result.total}টি সংবাদ পাওয়া গেছে`}
            </p>
          )}
        </div>

        {result.articles.length === 0 ? (
          <div className="rounded-sm border border-neutral-200 bg-white p-12 text-center text-neutral-500 dark:border-neutral-800 dark:bg-[#141821]">
            {ui.noArticlesFound}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
              <div className="mt-10 flex items-center justify-center gap-3">
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page - 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
                    className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {ui.previous}
                  </Link>
                )}

                <span className="font-ui-meta text-xs font-semibold text-neutral-500">
                  {page} / {totalPages}
                </span>

                {page < totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&page=${page + 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
                    className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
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
