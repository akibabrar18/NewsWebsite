'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Flame } from 'lucide-react';
import type { ArticleWithCategory, LanguageFilter } from '@/types/news';
import { formatRelativeTime, toBanglaDigits } from '@/lib/utils';
import { getUIStrings } from '@/lib/i18n';

interface LatestMostReadSidebarProps {
  latestArticles: ArticleWithCategory[];
  mostReadArticles: ArticleWithCategory[];
  lang: LanguageFilter;
}

export function LatestMostReadSidebar({
  latestArticles,
  mostReadArticles,
  lang,
}: LatestMostReadSidebarProps) {
  const [tab, setTab] = useState<'latest' | 'mostRead'>('latest');
  const ui = getUIStrings(lang);

  const items = tab === 'latest' ? latestArticles : mostReadArticles;

  return (
    <aside className="overflow-hidden rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)]">
      <div
        role="tablist"
        aria-label="Latest and most read stories"
        className="grid grid-cols-2 border-b border-[var(--tt-border)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'latest'}
          onClick={() => setTab('latest')}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tt-ring)] ${
            tab === 'latest'
              ? 'border-b-2 border-[#D62027] bg-[var(--tt-surface-muted)] text-[var(--tt-accent-text)]'
              : 'text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>{ui.latest}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'mostRead'}
          onClick={() => setTab('mostRead')}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 px-3 text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--tt-ring)] ${
            tab === 'mostRead'
              ? 'border-b-2 border-[#D62027] bg-[var(--tt-surface-muted)] text-[var(--tt-accent-text)]'
              : 'text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]'
          }`}
        >
          <Flame className="h-4 w-4" />
          <span>{ui.mostRead}</span>
        </button>
      </div>

      <div className="scrollbar-thin max-h-[520px] divide-y divide-[var(--tt-border)] overflow-y-auto px-4">
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--tt-text-muted)]">
            {ui.noArticlesFound}
          </p>
        ) : (
          items.map((article, idx) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}?lang=${lang}`}
              className="group flex items-start gap-3 py-3"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-[var(--tt-surface-muted)] text-xs font-bold text-[var(--tt-primary)] transition-colors duration-150 group-hover:bg-[#D62027] group-hover:text-white">
                {lang === 'bn' ? toBanglaDigits(idx + 1) : idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="bn-headline text-[14.5px] font-semibold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)]">
                  {article.title}
                </h4>
                <p className="mt-1 text-xs text-[var(--tt-text-muted)]">
                  {formatRelativeTime(
                    article.published_at || article.created_at,
                    lang
                  )}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>

      <div className="border-t border-[var(--tt-border)] bg-[var(--tt-surface-muted)] px-4 py-2.5">
        <Link
          href={`/latest?lang=${lang}`}
          className="flex min-h-[36px] items-center justify-center gap-1.5 text-xs font-bold text-[var(--tt-primary)] transition-colors duration-150 hover:text-[var(--tt-accent-text)]"
        >
          <span>{ui.allLatest}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
