'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Clock, Flame } from 'lucide-react';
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
    <aside className="rounded-sm border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141821]">
      <div className="grid grid-cols-2 border-b border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => setTab('latest')}
          className={`flex items-center justify-center gap-1.5 py-3 text-sm font-bold transition ${
            tab === 'latest'
              ? 'border-b-2 border-red-600 bg-red-50/40 text-red-700 dark:bg-red-950/20 dark:text-red-400'
              : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>{ui.latest}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('mostRead')}
          className={`flex items-center justify-center gap-1.5 py-3 text-sm font-bold transition ${
            tab === 'mostRead'
              ? 'border-b-2 border-red-600 bg-red-50/40 text-red-700 dark:bg-red-950/20 dark:text-red-400'
              : 'text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
          }`}
        >
          <Flame className="h-4 w-4" />
          <span>{ui.mostRead}</span>
        </button>
      </div>

      <div className="scrollbar-thin max-h-[600px] divide-y divide-neutral-200 overflow-y-auto px-4 dark:divide-neutral-800">
        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-neutral-500">
            {ui.noArticlesFound}
          </p>
        ) : (
          items.map((article, idx) => (
            <Link
              key={article.id}
              href={`/news/${article.slug}`}
              className="group flex items-start gap-3 py-3.5"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-neutral-100 text-xs font-bold text-neutral-700 group-hover:bg-red-600 group-hover:text-white dark:bg-neutral-800 dark:text-neutral-300">
                {lang === 'en' ? idx + 1 : toBanglaDigits(idx + 1)}
              </span>
              <div className="min-w-0 flex-1">
                <h4 className="bn-headline text-[14.5px] font-semibold text-neutral-900 transition group-hover:text-red-700 dark:text-neutral-100 dark:group-hover:text-red-400">
                  {article.title}
                </h4>
                <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  {formatRelativeTime(
                    article.published_at || article.created_at,
                    article.language
                  )}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>
    </aside>
  );
}
