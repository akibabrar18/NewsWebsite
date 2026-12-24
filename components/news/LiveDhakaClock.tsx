'use client';

import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import type { LanguageFilter } from '@/types/news';

interface LiveDhakaClockProps {
  lang: LanguageFilter;
}

export function LiveDhakaClock({ lang }: LiveDhakaClockProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
        <Calendar className="h-3.5 w-3.5" />
        <span>Dhaka, Bangladesh</span>
      </span>
    );
  }

  const bnDate = new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const enDate = new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const timeStr = new Intl.DateTimeFormat(lang === 'en' ? 'en-BD' : 'bn-BD', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 dark:text-neutral-300">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5 text-red-600" />
        {lang === 'en' ? (
          <span className="font-ui-meta">{enDate}</span>
        ) : lang === 'bn' ? (
          <span className="font-bangla">{bnDate}</span>
        ) : (
          <span>
            <span className="font-bangla">{bnDate}</span>
            <span className="mx-1.5 text-neutral-400">|</span>
            <span className="font-ui-meta hidden sm:inline">{enDate}</span>
          </span>
        )}
      </span>
      <span className="hidden items-center gap-1 text-neutral-500 dark:text-neutral-400 md:inline-flex">
        <Clock className="h-3.5 w-3.5" />
        <span>{timeStr} (Dhaka)</span>
      </span>
    </div>
  );
}
