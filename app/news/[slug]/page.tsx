import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Clock, Eye, Tag, User } from 'lucide-react';
import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import { ArticleReaderBody } from '@/components/news/ArticleReaderBody';
import {
  getArticleBySlug,
  getBreakingArticles,
  getCategories,
  getLatestArticles,
  getRelatedArticles,
} from '@/lib/queries';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { resolveServerLanguage } from '@/lib/i18n-server';
import {
  estimateReadingTime,
  formatPublishDate,
  toBanglaDigits,
} from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.published_at || article.created_at,
      authors: [article.author_name],
      images: article.cover_image_url
        ? [{ url: article.cover_image_url, alt: article.title }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: article.cover_image_url ? [article.cover_image_url] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
  searchParams,
}: ArticlePageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const lang = await resolveServerLanguage(sp.lang);

  const [article, categories, breakingArticles] = await Promise.all([
    getArticleBySlug(slug),
    getCategories(),
    getBreakingArticles(lang),
  ]);

  if (!article) {
    notFound();
  }

  const [relatedArticles, latestArticles] = await Promise.all([
    getRelatedArticles(article, 4),
    getLatestArticles(lang, 8),
  ]);

  const ui = getUIStrings(article.language);
  const categoryName = getCategoryName(article.category, article.language);
  const readingTime = estimateReadingTime(article.content, article.language);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={categories}
        breakingArticles={breakingArticles}
        lang={lang}
        activeCategorySlug={article.category?.slug}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
        >
          <Link href="/" className="hover:text-red-600">
            {ui.home}
          </Link>
          {article.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/category/${article.category.slug}`}
                className="font-semibold text-neutral-700 hover:text-red-600 dark:text-neutral-300"
              >
                {categoryName}
              </Link>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Main Article Column (8 cols) */}
          <article className="lg:col-span-8">
            {article.shoulder && (
              <p className="text-sm font-bold text-red-600 dark:text-red-400">
                {article.shoulder}
              </p>
            )}

            <h1 className="bn-headline mt-2 text-2xl font-bold text-neutral-950 dark:text-white sm:text-3xl lg:text-[2.25rem]">
              {article.title}
            </h1>

            <p className="bn-body mt-3 text-lg text-neutral-600 dark:text-neutral-300">
              {article.excerpt}
            </p>

            {/* Author & Publish Metadata */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-neutral-100">
                <User className="h-3.5 w-3.5 text-red-600" />
                {article.author_name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {ui.publishedOn}:{' '}
                {formatPublishDate(
                  article.published_at || article.created_at,
                  article.language
                )}
              </span>
              <span>• {readingTime}</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {article.language === 'en'
                  ? `${article.view_count.toLocaleString()} ${ui.viewsLabel}`
                  : `${toBanglaDigits(article.view_count)} ${ui.viewsLabel}`}
              </span>
            </div>

            {/* Cover Image */}
            {article.cover_image_url && (
              <figure className="mt-6">
                <div className="overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800">
                  <img
                    src={article.cover_image_url}
                    alt={article.title}
                    className="max-h-[520px] w-full object-cover"
                  />
                </div>
                {article.cover_image_caption && (
                  <figcaption className="mt-2 border-l-2 border-red-600 pl-3 text-xs text-neutral-500 dark:text-neutral-400">
                    {article.cover_image_caption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Reader Controls + Rich HTML Content + Video Embed */}
            <ArticleReaderBody
              slug={article.slug}
              title={article.title}
              contentHtml={article.content}
              videoUrl={article.video_url}
              language={article.language}
            />

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-neutral-200 pt-5 dark:border-neutral-800">
                <Tag className="h-4 w-4 text-neutral-400" />
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 transition hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Related News Grid */}
            {relatedArticles.length > 0 && (
              <section className="mt-12 border-t-2 border-neutral-900 pt-6 dark:border-neutral-200">
                <h2 className="bn-headline mb-5 text-xl font-bold text-neutral-950 dark:text-white">
                  {ui.relatedNews}
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {relatedArticles.map((rel) => (
                    <NewsCard
                      key={rel.id}
                      article={rel}
                      lang={lang}
                      variant="grid"
                    />
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Right Sidebar: Latest News (4 cols) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-20 rounded-sm border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-[#141821]">
              <h2 className="mb-4 flex items-center gap-2 border-b border-neutral-200 pb-3 text-lg font-bold text-neutral-950 dark:border-neutral-800 dark:text-white">
                <span className="h-5 w-1.5 bg-red-600" />
                {ui.latest}
              </h2>
              <div>
                {latestArticles
                  .filter((a) => a.id !== article.id)
                  .slice(0, 7)
                  .map((item) => (
                    <NewsCard
                      key={item.id}
                      article={item}
                      lang={lang}
                      variant="compact"
                    />
                  ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer categories={categories} lang={lang} />
    </div>
  );
}
