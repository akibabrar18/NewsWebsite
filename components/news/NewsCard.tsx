import Link from 'next/link';
import { Clock, Play } from 'lucide-react';
import type { ArticleWithCategory, LanguageFilter } from '@/types/news';
import { formatRelativeTime } from '@/lib/utils';
import { getCategoryName } from '@/lib/i18n';

interface NewsCardProps {
  article: ArticleWithCategory;
  lang: LanguageFilter;
  variant?: 'lead' | 'sublead' | 'grid' | 'horizontal' | 'compact';
  showExcerpt?: boolean;
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80';

export function NewsCard({
  article,
  lang,
  variant = 'grid',
  showExcerpt = false,
}: NewsCardProps) {
  const displayLang = article.language;
  const imgSrc = article.cover_image_url || FALLBACK_IMG;
  const categoryLabel = getCategoryName(article.category, lang);

  if (variant === 'lead') {
    return (
      <article className="group border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <Link href={`/news/${article.slug}`} className="block">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800">
            <img
              src={imgSrc}
              alt={article.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
            {article.video_url && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white shadow">
                <Play className="h-3.5 w-3.5 fill-current" />
                Video
              </span>
            )}
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {article.shoulder && (
                <span className="font-semibold text-red-600 dark:text-red-400">
                  {article.shoulder}
                </span>
              )}
              {article.shoulder && article.category && (
                <span className="text-neutral-300 dark:text-neutral-700">•</span>
              )}
              {article.category && (
                <span className="font-ui-meta font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {categoryLabel}
                </span>
              )}
            </div>

            <h1 className="bn-headline mt-2 text-2xl font-bold text-neutral-950 transition group-hover:text-red-700 dark:text-white dark:group-hover:text-red-400 sm:text-3xl lg:text-[2rem]">
              {article.title}
            </h1>

            <p className="bn-body mt-2.5 line-clamp-3 text-base text-neutral-600 dark:text-neutral-300">
              {article.excerpt}
            </p>

            <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              <span>{article.author_name}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatRelativeTime(article.published_at || article.created_at, displayLang)}
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group border-b border-neutral-200 py-3.5 first:pt-0 last:border-b-0 dark:border-neutral-800">
        <Link href={`/news/${article.slug}`} className="flex items-start gap-3.5">
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800 sm:h-24 sm:w-32">
            <img
              src={imgSrc}
              alt={article.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 flex-1">
            {article.shoulder && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {article.shoulder}
              </p>
            )}
            <h3 className="bn-headline mt-0.5 line-clamp-2 text-[15px] font-bold text-neutral-900 transition group-hover:text-red-700 dark:text-neutral-100 dark:group-hover:text-red-400">
              {article.title}
            </h3>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
              <Clock className="h-3 w-3" />
              {formatRelativeTime(article.published_at || article.created_at, displayLang)}
            </p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className="group border-b border-neutral-200 py-3 first:pt-0 last:border-b-0 dark:border-neutral-800">
        <Link href={`/news/${article.slug}`} className="block">
          {article.shoulder && (
            <p className="text-[11px] font-semibold text-red-600 dark:text-red-400">
              {article.shoulder}
            </p>
          )}
          <h3 className="bn-headline mt-0.5 text-[15px] font-semibold text-neutral-900 transition group-hover:text-red-700 dark:text-neutral-100 dark:group-hover:text-red-400">
            {article.title}
          </h3>
          <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
            {formatRelativeTime(article.published_at || article.created_at, displayLang)}
          </p>
        </Link>
      </article>
    );
  }

  // 'sublead' or 'grid'
  return (
    <article className="group flex flex-col">
      <Link href={`/news/${article.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800">
          <img
            src={imgSrc}
            alt={article.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          {article.video_url && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-red-600/90 px-2 py-0.5 text-[11px] font-semibold text-white">
              <Play className="h-3 w-3 fill-current" />
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-1 flex-col">
          {article.shoulder && (
            <span className="text-xs font-semibold text-red-600 dark:text-red-400">
              {article.shoulder}
            </span>
          )}
          <h3
            className={`bn-headline mt-1 font-bold text-neutral-900 transition group-hover:text-red-700 dark:text-neutral-100 dark:group-hover:text-red-400 ${
              variant === 'sublead' ? 'text-base sm:text-[17px]' : 'text-base'
            }`}
          >
            {article.title}
          </h3>
          {showExcerpt && (
            <p className="bn-body mt-1.5 line-clamp-2 text-sm text-neutral-600 dark:text-neutral-400">
              {article.excerpt}
            </p>
          )}
          <div className="mt-auto pt-2 flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
            {article.category && (
              <span className="font-medium text-neutral-700 dark:text-neutral-300">
                {categoryLabel}
              </span>
            )}
            <span>•</span>
            <span>
              {formatRelativeTime(article.published_at || article.created_at, displayLang)}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
