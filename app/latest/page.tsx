import Link from 'next/link';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import {
  getBreakingArticles,
  getCategories,
  getLatestPaginated,
} from '@/lib/queries';
import { getUIStrings } from '@/lib/i18n';
import { resolveServerLanguage } from '@/lib/i18n-server';
import { toBanglaDigits } from '@/lib/utils';

interface LatestPageProps {
  searchParams: Promise<{ lang?: string; page?: string }>;
}

const PAGE_SIZE = 12;

export default async function LatestNewsPage({ searchParams }: LatestPageProps) {
  const sp = await searchParams;
  const lang = await resolveServerLanguage(sp.lang);
  const page = Math.max(1, Number.parseInt(sp.page || '1', 10) || 1);

  const [categories, breakingArticles, pageData] = await Promise.all([
    getCategories(),
    getBreakingArticles(lang),
    getLatestPaginated(lang, page, PAGE_SIZE),
  ]);

  const ui = getUIStrings(lang);
  const totalPages = Math.max(1, Math.ceil(pageData.total / PAGE_SIZE));

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories}
        breakingArticles={breakingArticles}
        lang={lang}
        activeCategorySlug="latest"
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-8 border-b-2 border-[var(--tt-primary)] pb-4">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.5 bg-[#D62027]" />
            <Clock className="h-6 w-6 text-[#D62027]" />
            <h1 className="bn-headline text-3xl font-bold text-[var(--tt-primary)]">
              {lang === 'bn' ? 'সর্বশেষ সংবাদ' : 'Latest News'}
            </h1>
          </div>
        </div>

        {pageData.articles.length === 0 ? (
          <div className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-12 text-center text-[var(--tt-text-muted)]">
            {ui.noArticlesFound}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pageData.articles.map((article, idx) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  lang={lang}
                  variant="grid"
                  showExcerpt
                  priority={idx === 0}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                {page > 1 && (
                  <Link
                    href={`/latest?page=${page - 1}&lang=${lang}`}
                    className="tt-btn tt-btn-secondary"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {ui.previous}
                  </Link>
                )}

                <span className="text-xs font-semibold text-[var(--tt-text-muted)]">
                  {lang === 'bn'
                    ? `পৃষ্ঠা ${toBanglaDigits(page)} / ${toBanglaDigits(totalPages)}`
                    : `${page} / ${totalPages}`}
                </span>

                {page < totalPages && (
                  <Link
                    href={`/latest?page=${page + 1}&lang=${lang}`}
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

