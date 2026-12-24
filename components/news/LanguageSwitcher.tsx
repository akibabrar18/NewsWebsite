'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { LanguageFilter } from '@/types/news';
import { LANG_COOKIE_NAME } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  currentLang: LanguageFilter;
}

const OPTIONS: Array<{ value: LanguageFilter; label: string }> = [
  { value: 'all', label: 'সব / All' },
  { value: 'bn', label: 'বাংলা' },
  { value: 'en', label: 'English' },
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
      className="inline-flex items-center rounded-md border border-neutral-200 bg-neutral-100/80 p-0.5 text-xs dark:border-neutral-700 dark:bg-neutral-900"
    >
      {OPTIONS.map((opt) => {
        const active = currentLang === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => handleSelect(opt.value)}
            className={cn(
              'rounded px-2.5 py-1 font-medium transition',
              active
                ? 'bg-red-600 text-white shadow-xs'
                : 'text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white'
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
