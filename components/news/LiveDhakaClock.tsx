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
    const id = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return (
      <span className="inline-flex min-h-[20px] items-center gap-2 text-xs text-[var(--tt-text-muted)]">
        <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--tt-accent-text)]" />
        <span>Dhaka, Bangladesh</span>
      </span>
    );
  }

  const enDate = new Intl.DateTimeFormat('en-BD', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const bnDate = new Intl.DateTimeFormat('bn-BD', {
    timeZone: 'Asia/Dhaka',
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now);

  const timeStr = new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-BD', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);

  return (
    <div className="flex items-center gap-3 text-xs text-[var(--tt-text-muted)]">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--tt-accent-text)]" />
        <span className={lang === 'bn' ? 'font-bangla' : 'font-ui-meta'}>
          {lang === 'bn' ? bnDate : enDate}
        </span>
      </span>
      <span className="hidden items-center gap-1 md:inline-flex">
        <Clock className="h-3.5 w-3.5 shrink-0" />
        <span>{timeStr} BST</span>
      </span>
    </div>
  );
}
