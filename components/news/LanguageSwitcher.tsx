'use client';

import { useEffect, useState, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { LanguageFilter } from '@/types/news';
import { LANG_COOKIE_NAME } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  currentLang: LanguageFilter;
}

const OPTIONS: Array<{ value: 'en' | 'bn'; label: string; ariaLabel: string }> = [
  { value: 'en', label: 'EN', ariaLabel: 'Switch to English' },
  { value: 'bn', label: 'বাংলা', ariaLabel: 'বাংলায় পড়ুন' },
];

export function LanguageSwitcher({ currentLang }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const normalized: 'en' | 'bn' = currentLang === 'bn' ? 'bn' : 'en';
  const [optimisticLang, setOptimisticLang] = useState<'en' | 'bn'>(normalized);

  useEffect(() => {
    setOptimisticLang(normalized);
  }, [normalized]);

  const buildUrl = (next: 'en' | 'bn') => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('lang', next);
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  // Prefetch the alternate language variant so switching is instantaneous
  useEffect(() => {
    const other = normalized === 'bn' ? 'en' : 'bn';
    router.prefetch(buildUrl(other));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, normalized]);

  const handleSelect = (next: 'en' | 'bn') => {
    if (next === optimisticLang) return;
    setOptimisticLang(next);
    document.cookie = `${LANG_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const targetUrl = buildUrl(next);

    startTransition(() => {
      router.push(targetUrl, { scroll: false });
    });
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      aria-busy={isPending}
      className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-1"
    >
      {OPTIONS.map((opt) => {
        const active = optimisticLang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            onMouseEnter={() => router.prefetch(buildUrl(opt.value))}
            onClick={() => handleSelect(opt.value)}
            className={cn(
              'inline-flex min-h-[36px] min-w-[44px] cursor-pointer items-center justify-center rounded px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]',
              active
                ? 'bg-[#050D1D] text-white hover:bg-[#13223D] dark:bg-[#F5F7FA] dark:text-[#050D1D] dark:hover:bg-white'
                : 'text-[var(--tt-text-muted)] hover:bg-[#D62027] hover:text-white'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
