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
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80';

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
      className={`mb-5 flex items-center justify-between border-b-2 pb-2.5 ${
        darkSurface
          ? 'border-red-600 text-white'
          : 'border-neutral-900 dark:border-neutral-200'
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 bg-red-600" />
        <h2 className="bn-headline text-xl font-bold sm:text-2xl">
          {getCategoryName(category, lang)}
        </h2>
        {lang === 'all' && (
          <span
            className={`font-ui-meta hidden text-xs font-semibold uppercase tracking-wider sm:inline ${
              darkSurface ? 'text-neutral-400' : 'text-neutral-500 dark:text-neutral-400'
            }`}
          >
            / {category.name_en}
          </span>
        )}
      </div>

      <Link
        href={`/category/${category.slug}`}
        className={`inline-flex items-center gap-1 text-xs font-semibold transition ${
          darkSurface
            ? 'text-neutral-300 hover:text-red-400'
            : 'text-neutral-700 hover:text-red-600 dark:text-neutral-300 dark:hover:text-red-400'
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
    <section className="my-12 rounded-sm bg-[#111318] px-5 py-8 text-white shadow-sm sm:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-red-500">
            <Video className="h-5 w-5" />
            <span className="font-ui-meta text-xs font-bold uppercase tracking-widest">
              MULTIMEDIA
            </span>
          </div>
          <h2 className="bn-headline mt-1 text-2xl font-bold text-white">
            {ui.multimediaTitle}
          </h2>
          <p className="mt-0.5 text-sm text-neutral-400">{ui.multimediaSubtitle}</p>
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
              className="group block overflow-hidden rounded-sm border border-neutral-800 bg-[#181c24] transition hover:border-red-600/70"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                <img
                  src={thumb}
                  alt={article.title}
                  className="h-full w-full object-cover opacity-90 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/15">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-4">
                {article.shoulder && (
                  <p className="text-xs font-semibold text-red-400">
                    {article.shoulder}
                  </p>
                )}
                <h3 className="bn-headline mt-1 line-clamp-2 text-base font-bold text-white transition group-hover:text-red-400">
                  {article.title}
                </h3>
                <p className="mt-2 text-xs text-neutral-400">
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

        // Dark-surface horizontal showcase for Sports & Entertainment
        if (slug === 'sports' || slug === 'entertainment') {
          return (
            <div key={category.id}>
              {index === 4 && (
                <MultimediaStrip articles={multimediaArticles} lang={lang} />
              )}
              <section className="rounded-sm bg-[#161920] px-5 py-7 text-white sm:px-7">
                <SectionHeader category={category} lang={lang} darkSurface />
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {articles.slice(0, 4).map((article) => (
                    <Link
                      key={article.id}
                      href={`/news/${article.slug}`}
                      className="group block"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-neutral-800">
                        <img
                          src={article.cover_image_url || FALLBACK_IMG}
                          alt={article.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                      {article.shoulder && (
                        <p className="mt-2.5 text-xs font-semibold text-red-400">
                          {article.shoulder}
                        </p>
                      )}
                      <h3 className="bn-headline mt-1 text-base font-bold text-neutral-100 transition group-hover:text-red-400">
                        {article.title}
                      </h3>
                      <p className="mt-1.5 text-[11px] text-neutral-400">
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
                    <div className="rounded-sm border border-neutral-200 bg-white p-6 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-[#141821]">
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
