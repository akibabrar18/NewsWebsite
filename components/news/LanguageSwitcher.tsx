'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { LanguageFilter } from '@/types/news';
import { LANG_COOKIE_NAME } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  currentLang: LanguageFilter;
}

const OPTIONS: Array<{ value: LanguageFilter; label: string; ariaLabel: string }> = [
  { value: 'all', label: 'All', ariaLabel: 'All editions' },
  { value: 'en', label: 'EN', ariaLabel: 'English edition' },
  { value: 'bn', label: 'বাংলা', ariaLabel: 'Bangla edition' },
];

export function LanguageSwitcher({ currentLang }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleSelect = (next: LanguageFilter) => {
    document.cookie = `${LANG_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'all') {
      params.delete('lang');
    } else {
      params.set('lang', next);
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    router.refresh();
  };

  return (
    <div
      role="group"
      aria-label="Edition language"
      className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-1"
    >
      {OPTIONS.map((opt) => {
        const active = currentLang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel}
            onClick={() => handleSelect(opt.value)}
            className={cn(
              'inline-flex min-h-[36px] min-w-[40px] items-center justify-center rounded px-3 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)]',
              active
                ? 'bg-[#050D1D] text-white dark:bg-[#F5F7FA] dark:text-[#050D1D]'
                : 'text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
