import Image from 'next/image';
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
  priority?: boolean;
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=75';

export function NewsCard({
  article,
  lang,
  variant = 'grid',
  showExcerpt = false,
  priority = false,
}: NewsCardProps) {
  const displayLang = article.language;
  const imgSrc = article.cover_image_url || FALLBACK_IMG;
  const categoryLabel = getCategoryName(article.category, lang);

  if (variant === 'lead') {
    return (
      <article className="group border-b border-[var(--tt-border)] pb-6">
        <Link href={`/news/${article.slug}`} prefetch={true} className="block">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-sm bg-[var(--tt-surface-muted)]">
            <Image
              src={imgSrc}
              alt={article.title}
              fill
              priority={priority}
              fetchPriority={priority ? 'high' : 'auto'}
              quality={75}
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 66vw, 820px"
              className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            />
            {article.video_url && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded bg-[#D62027] px-2.5 py-1 text-xs font-semibold text-white shadow">
                <Play className="h-3.5 w-3.5 fill-current" />
                Video
              </span>
            )}
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {article.shoulder && (
                <span className="font-semibold text-[var(--tt-accent-text)]">
                  {article.shoulder}
                </span>
              )}
              {article.shoulder && article.category && (
                <span className="text-[var(--tt-border)]">•</span>
              )}
              {article.category && (
                <span className="font-semibold uppercase tracking-wider text-[var(--tt-text-muted)]">
                  {categoryLabel}
                </span>
              )}
            </div>

            <h1 className="bn-headline mt-2 text-2xl font-bold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)] sm:text-3xl lg:text-[2rem]">
              {article.title}
            </h1>

            <p className="bn-body mt-2.5 line-clamp-3 text-base text-[var(--tt-text-muted)]">
              {article.excerpt}
            </p>

            <div className="mt-3 flex items-center gap-3 text-xs text-[var(--tt-text-muted)]">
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
      <article className="group border-b border-[var(--tt-border)] py-3 first:pt-0 last:border-b-0">
        <Link href={`/news/${article.slug}`} className="flex items-start gap-3">
          <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm bg-[var(--tt-surface-muted)] sm:h-24 sm:w-32">
            <Image
              src={imgSrc}
              alt={article.title}
              fill
              loading="lazy"
              quality={70}
              sizes="128px"
              className="object-cover transition-transform duration-200 group-hover:scale-105"
            />
          </div>
          <div className="min-w-0 flex-1">
            {article.shoulder && (
              <p className="text-xs font-semibold text-[var(--tt-accent-text)]">
                {article.shoulder}
              </p>
            )}
            <h3 className="bn-headline mt-0.5 line-clamp-2 text-[15px] font-bold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)]">
              {article.title}
            </h3>
            <p className="mt-1.5 flex items-center gap-1 text-xs text-[var(--tt-text-muted)]">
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
      <article className="group border-b border-[var(--tt-border)] py-3 first:pt-0 last:border-b-0">
        <Link href={`/news/${article.slug}`} className="block">
          {article.shoulder && (
            <p className="text-xs font-semibold text-[var(--tt-accent-text)]">
              {article.shoulder}
            </p>
          )}
          <h3 className="bn-headline mt-0.5 text-[15px] font-semibold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)]">
            {article.title}
          </h3>
          <p className="mt-1 text-xs text-[var(--tt-text-muted)]">
            {formatRelativeTime(article.published_at || article.created_at, displayLang)}
          </p>
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex flex-col">
      <Link href={`/news/${article.slug}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-sm bg-[var(--tt-surface-muted)]">
          <Image
            src={imgSrc}
            alt={article.title}
            fill
            loading="lazy"
            quality={72}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
          {article.video_url && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded bg-[#D62027]/95 px-2 py-0.5 text-xs font-semibold text-white">
              <Play className="h-3 w-3 fill-current" />
            </span>
          )}
        </div>

        <div className="mt-2.5 flex flex-1 flex-col">
          {article.shoulder && (
            <span className="text-xs font-semibold text-[var(--tt-accent-text)]">
              {article.shoulder}
            </span>
          )}
          <h3
            className={`bn-headline mt-1 font-bold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)] ${
              variant === 'sublead' ? 'text-base sm:text-[17px]' : 'text-base'
            }`}
          >
            {article.title}
          </h3>
          {showExcerpt && (
            <p className="bn-body mt-1.5 line-clamp-2 text-sm text-[var(--tt-text-muted)]">
              {article.excerpt}
            </p>
          )}
          <div className="mt-auto flex items-center gap-2 pt-2 text-xs text-[var(--tt-text-muted)]">
            {article.category && (
              <span className="font-semibold text-[var(--tt-primary)]">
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
