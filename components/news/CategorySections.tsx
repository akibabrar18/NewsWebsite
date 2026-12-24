import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Play, Video } from 'lucide-react';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { formatRelativeTime, getYouTubeThumbnailUrl } from '@/lib/utils';
import { NewsCard } from './NewsCard';

interface CategorySectionItem {
  category: Category;
  articles: ArticleWithCategory[];
}

interface CategorySectionsProps {
  sections: CategorySectionItem[];
  multimediaArticles: ArticleWithCategory[];
  lang: LanguageFilter;
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=75';

function SectionHeader({
  category,
  lang,
  darkSurface = false,
}: {
  category: Category;
  lang: LanguageFilter;
  darkSurface?: boolean;
}) {
  const ui = getUIStrings(lang);
  return (
    <div
      className={`mb-6 flex items-center justify-between border-b-2 pb-2.5 ${
        darkSurface
          ? 'border-[#D62027] text-white'
          : 'border-[var(--tt-primary)] text-[var(--tt-primary)]'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 bg-[#D62027]" />
        <h2 className="bn-headline text-xl font-bold sm:text-2xl">
          {getCategoryName(category, lang)}
        </h2>
        {lang === 'all' && (
          <span
            className={`hidden text-xs font-semibold sm:inline ${
              darkSurface ? 'text-white/70' : 'text-[var(--tt-text-muted)]'
            }`}
          >
            / {category.name_bn}
          </span>
        )}
      </div>

      <Link
        href={`/category/${category.slug}`}
        className={`inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold transition-colors duration-150 ${
          darkSurface
            ? 'text-white/85 hover:text-[#F25C62]'
            : 'text-[var(--tt-primary)] hover:text-[var(--tt-accent-text)]'
        }`}
      >
        <span>{ui.viewAll}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export function MultimediaStrip({
  articles,
  lang,
}: {
  articles: ArticleWithCategory[];
  lang: LanguageFilter;
}) {
  if (articles.length === 0) return null;
  const ui = getUIStrings(lang);

  return (
    <section className="my-12 rounded-md bg-[#050D1D] px-4 py-8 text-white shadow-sm sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-[#F25C62]">
            <Video className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest">
              MULTIMEDIA
            </span>
          </div>
          <h2 className="bn-headline mt-1 text-2xl font-bold text-white">
            {ui.multimediaTitle}
          </h2>
          <p className="mt-1 text-sm text-white/75">{ui.multimediaSubtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => {
          const thumb =
            article.cover_image_url ||
            getYouTubeThumbnailUrl(article.video_url) ||
            FALLBACK_IMG;
          return (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group block overflow-hidden rounded-md border border-white/10 bg-[#0B1528] transition-colors duration-150 hover:border-[#D62027]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <Image
                  src={thumb}
                  alt={article.title}
                  fill
                  loading="lazy"
                  quality={72}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                  className="object-cover opacity-90 transition-transform duration-200 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors duration-150 group-hover:bg-black/15">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D62027] text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-4">
                {article.shoulder && (
                  <p className="text-xs font-semibold text-[#F25C62]">
                    {article.shoulder}
                  </p>
                )}
                <h3 className="bn-headline mt-1 line-clamp-2 text-base font-bold text-white transition-colors duration-150 group-hover:text-[#F25C62]">
                  {article.title}
                </h3>
                <p className="mt-2 text-xs text-white/70">
                  {formatRelativeTime(
                    article.published_at || article.created_at,
                    article.language
                  )}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function CategorySections({
  sections,
  multimediaArticles,
  lang,
}: CategorySectionsProps) {
  return (
    <div className="mt-12 space-y-12">
      {sections.map(({ category, articles }, index) => {
        const slug = category.slug;

        // Dark navy-black showcase for Sports & Entertainment
        if (slug === 'sports' || slug === 'entertainment') {
          return (
            <div key={category.id}>
              {index === 4 && (
                <MultimediaStrip articles={multimediaArticles} lang={lang} />
              )}
              <section className="rounded-md bg-[#050D1D] px-4 py-7 text-white sm:px-6">
                <SectionHeader category={category} lang={lang} darkSurface />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {articles.slice(0, 4).map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group block"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-[#0B1528]">
                        <Image
                          src={article.cover_image_url || FALLBACK_IMG}
                          alt={article.title}
                          fill
                          loading="lazy"
                          quality={72}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      {article.shoulder && (
                        <p className="mt-2.5 text-xs font-semibold text-[#F25C62]">
                          {article.shoulder}
                        </p>
                      )}
                      <h3 className="bn-headline mt-1 text-base font-bold text-white transition-colors duration-150 group-hover:text-[#F25C62]">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-xs text-white/70">
                        {formatRelativeTime(
                          article.published_at || article.created_at,
                          article.language
                        )}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          );
        }

        // 2-column feature + stacked list for Economy & International
        if (slug === 'economy' || slug === 'international') {
          const [first, ...rest] = articles;
          return (
            <section key={category.id}>
              <SectionHeader category={category} lang={lang} />
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {first && (
                  <div className="lg:col-span-6">
                    <NewsCard
                      article={first}
                      lang={lang}
                      variant="sublead"
                      showExcerpt
                    />
                  </div>
                )}
                <div className="lg:col-span-6">
                  {rest.length > 0 ? (
                    rest.slice(0, 4).map((article) => (
                      <NewsCard
                        key={article.id}
                        article={article}
                        lang={lang}
                        variant="horizontal"
                      />
                    ))
                  ) : (
                    <div className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6 text-sm text-[var(--tt-text-muted)]">
                      {first?.excerpt}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        }

        // 4-column editorial grid for National, Politics, and default sections
        return (
          <section key={category.id}>
            <SectionHeader category={category} lang={lang} />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {articles.slice(0, 4).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  lang={lang}
                  variant="grid"
                  showExcerpt
                />
              ))}
            </div>
          </section>
        );
      })}

      {sections.length <= 4 && (
        <MultimediaStrip articles={multimediaArticles} lang={lang} />
      )}
    </div>
  );
}
