import { cookies } from 'next/headers';
import type { LanguageFilter } from '@/types/news';
import { LANG_COOKIE_NAME, normalizeLanguageFilter } from './i18n';

export async function resolveServerLanguage(
  searchParamLang?: string | string[]
): Promise<LanguageFilter> {
  const rawParam = Array.isArray(searchParamLang)
    ? searchParamLang[0]
    : searchParamLang;

  if (rawParam === 'bn' || rawParam === 'en' || rawParam === 'all') {
    return rawParam;
  }

  const cookieStore = await cookies();
  const fromCookie = cookieStore.get(LANG_COOKIE_NAME)?.value;
  return normalizeLanguageFilter(fromCookie);
}
