import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Clock, Eye, Tag, User } from 'lucide-react';
import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import { ArticleReaderBody } from '@/components/news/ArticleReaderBody';
import { AdSlot } from '@/components/news/AdSlot';
import {
  getActiveAds,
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

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const lang = await resolveServerLanguage(sp.lang);
  const article = await getArticleBySlug(slug, lang);

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      siteName: 'The Telecast',
      title: article.title,
      description: article.excerpt,
      type: 'article',
      publishedTime: article.published_at || article.created_at,
      authors: [article.author_name],
      images: article.cover_image_url
        ? [{ url: article.cover_image_url, alt: article.title }]
        : [{ url: '/brand/logo-light.png', alt: 'The Telecast' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: article.cover_image_url
        ? [article.cover_image_url]
        : ['/brand/logo-light.png'],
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

  const [article, categories, breakingArticles, ads] = await Promise.all([
    getArticleBySlug(slug, lang),
    getCategories(),
    getBreakingArticles(lang),
    getActiveAds(),
  ]);

  if (!article) {
    notFound();
  }

  const [relatedArticles, latestArticles] = await Promise.all([
    getRelatedArticles(article, 4, lang),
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
        {/* Article Top Banner Ad */}
        <AdSlot
          ad={ads.article_top}
          lang={lang}
          variant="leaderboard"
          className="mb-6"
        />

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[var(--tt-text-muted)]"
        >
          <Link href="/" className="hover:text-[var(--tt-accent-text)]">
            {ui.home}
          </Link>
          {article.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/category/${article.category.slug}`}
                className="font-semibold text-[var(--tt-primary)] hover:text-[var(--tt-accent-text)]"
              >
                {categoryName}
              </Link>
            </>
          )}
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Article Column (8 cols) */}
          <article className="lg:col-span-8">
            {article.shoulder && (
              <p className="text-sm font-bold text-[var(--tt-accent-text)]">
                {article.shoulder}
              </p>
            )}

            <h1 className="bn-headline mt-2 text-2xl font-bold text-[var(--tt-primary)] sm:text-3xl lg:text-[2.25rem]">
              {article.title}
            </h1>

            <p className="bn-body mt-3 text-lg text-[var(--tt-text-muted)]">
              {article.excerpt}
            </p>

            {/* Author & Publish Metadata */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--tt-text-muted)]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--tt-primary)]">
                <User className="h-3.5 w-3.5 text-[var(--tt-accent-text)]" />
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

            {/* Cover Image (LCP Priority with Next/Image) */}
            {article.cover_image_url && (
              <figure className="mt-6">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[var(--tt-surface-muted)]">
                  <Image
                    src={article.cover_image_url}
                    alt={article.title}
                    fill
                    priority
                    fetchPriority="high"
                    quality={78}
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 820px"
                    className="object-cover"
                  />
                </div>
                {article.cover_image_caption && (
                  <figcaption className="mt-2 border-l-2 border-[#D62027] pl-3 text-xs text-[var(--tt-text-muted)]">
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

            {/* In-Article Ad Slot */}
            <AdSlot
              ad={ads.article_inline}
              lang={lang}
              variant="inline"
              className="my-8"
            />

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-[var(--tt-border)] pt-4">
                <Tag className="h-4 w-4 text-[var(--tt-text-muted)]" />
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] px-3 text-xs font-medium text-[var(--tt-primary)] transition-colors duration-150 hover:border-[#D62027] hover:text-[var(--tt-accent-text)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Related News Grid */}
            {relatedArticles.length > 0 && (
              <section className="mt-12 border-t-2 border-[var(--tt-primary)] pt-6">
                <h2 className="bn-headline mb-6 text-xl font-bold text-[var(--tt-primary)]">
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

          {/* Right Sidebar: Sidebar Ad + Latest News (4 cols) */}
          <aside className="space-y-6 lg:col-span-4">
            <AdSlot ad={ads.sidebar_top} lang={lang} variant="rectangle" />
            <div className="sticky top-28 rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-4 sm:p-6">
              <h2 className="mb-4 flex items-center gap-2 border-b border-[var(--tt-border)] pb-3 text-lg font-bold text-[var(--tt-primary)]">
                <span className="h-5 w-1.5 bg-[#D62027]" />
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
