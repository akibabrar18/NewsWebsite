import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import {
  getBreakingArticles,
  getCategories,
  getCategoryPageData,
} from '@/lib/queries';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { resolveServerLanguage } from '@/lib/i18n-server';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; page?: string }>;
}

const PAGE_SIZE = 12;

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const lang = await resolveServerLanguage(sp.lang);
  const page = Math.max(1, Number.parseInt(sp.page || '1', 10) || 1);

  const [categories, breakingArticles, pageData] = await Promise.all([
    getCategories(),
    getBreakingArticles(lang),
    getCategoryPageData(slug, lang, page, PAGE_SIZE),
  ]);

  if (!pageData.category) {
    notFound();
  }

  const ui = getUIStrings(lang);
  const totalPages = Math.max(1, Math.ceil(pageData.total / PAGE_SIZE));

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories}
        breakingArticles={breakingArticles}
        lang={lang}
        activeCategorySlug={slug}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <div className="mb-8 border-b-2 border-[var(--tt-primary)] pb-4">
          <div className="flex items-center gap-3">
            <span className="h-7 w-1.5 bg-[#D62027]" />
            <h1 className="bn-headline text-3xl font-bold text-[var(--tt-primary)]">
              {getCategoryName(pageData.category, lang)}
            </h1>
            {lang === 'all' && (
              <span className="text-sm font-semibold text-[var(--tt-text-muted)]">
                / {pageData.category.name_bn}
              </span>
            )}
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
                    href={`/category/${slug}?page=${page - 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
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
                    href={`/category/${slug}?page=${page + 1}${lang !== 'all' ? `&lang=${lang}` : ''}`}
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
