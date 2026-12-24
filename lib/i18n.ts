import { cookies } from 'next/headers';
import type { Category, LanguageFilter } from '@/types/news';

export const LANG_COOKIE_NAME = 'news_edition_lang';

export function normalizeLanguageFilter(value: string | undefined | null): LanguageFilter {
  if (value === 'bn' || value === 'en' || value === 'all') {
    return value;
  }
  return 'all';
}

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

export function getCategoryName(category: Category | null | undefined, lang: LanguageFilter): string {
  if (!category) return lang === 'en' ? 'News' : 'সংবাদ';
  if (lang === 'en') return category.name_en;
  if (lang === 'bn') return category.name_bn;
  return category.name_bn;
}

export function getCategoryBilingualLabel(category: Category, lang: LanguageFilter): string {
  if (lang === 'en') return category.name_en;
  if (lang === 'bn') return category.name_bn;
  return `${category.name_bn}`;
}

export interface UIStrings {
  siteNameBn: string;
  siteNameEn: string;
  tagline: string;
  breakingLabel: string;
  latest: string;
  mostRead: string;
  allEdition: string;
  banglaEdition: string;
  englishEdition: string;
  searchPlaceholder: string;
  searchButton: string;
  adminPortal: string;
  viewAll: string;
  relatedNews: string;
  multimediaTitle: string;
  multimediaSubtitle: string;
  noArticlesFound: string;
  shareLabel: string;
  copyLink: string;
  copied: string;
  publishedOn: string;
  viewsLabel: string;
  home: string;
  previous: string;
  next: string;
  editorDesk: string;
  footerAbout: string;
  copyright: string;
}

export function getUIStrings(lang: LanguageFilter): UIStrings {
  if (lang === 'en') {
    return {
      siteNameBn: 'দৈনিক বাংলা ক্রনিকল',
      siteNameEn: 'The Bangla Chronicle',
      tagline: 'Independent Bilingual Journalism from Dhaka',
      breakingLabel: 'BREAKING',
      latest: 'Latest',
      mostRead: 'Most Read',
      allEdition: 'All',
      banglaEdition: 'বাংলা',
      englishEdition: 'English',
      searchPlaceholder: 'Search Bangla or English news...',
      searchButton: 'Search',
      adminPortal: 'Admin',
      viewAll: 'More',
      relatedNews: 'Related Stories',
      multimediaTitle: 'Multimedia & Video Desk',
      multimediaSubtitle: 'Special video reports, interviews, and highlights',
      noArticlesFound: 'No published stories match this view yet.',
      shareLabel: 'Share',
      copyLink: 'Copy link',
      copied: 'Copied!',
      publishedOn: 'Published',
      viewsLabel: 'views',
      home: 'Home',
      previous: 'Previous',
      next: 'Next',
      editorDesk: 'Editorial Office: 42 Kawran Bazar, Dhaka-1215, Bangladesh',
      footerAbout:
        'A trusted bilingual digital newspaper delivering accurate national, international, economic, sports, and technology journalism in Bangla and English.',
      copyright: 'All rights reserved.',
    };
  }

  return {
    siteNameBn: 'দৈনিক বাংলা ক্রনিকল',
    siteNameEn: 'The Bangla Chronicle',
    tagline: 'সত্য, নিরপেক্ষ ও আধুনিক দ্বিভাষিক সংবাদ পোর্টাল',
    breakingLabel: 'শিরোনাম',
    latest: 'সর্বশেষ',
    mostRead: 'সর্বাধিক পঠিত',
    allEdition: 'সব / All',
    banglaEdition: 'বাংলা',
    englishEdition: 'English',
    searchPlaceholder: 'বাংলা বা ইংরেজিতে সংবাদ খুঁজুন...',
    searchButton: 'খুঁজুন',
    adminPortal: 'অ্যাডমিন',
    viewAll: 'আরও দেখুন',
    relatedNews: 'সম্পর্কিত সংবাদ',
    multimediaTitle: 'মাল্টিমিডিয়া ও ভিডিও',
    multimediaSubtitle: 'বিশেষ প্রতিবেদন, সাক্ষাৎকার ও আলোকচিত্র',
    noArticlesFound: 'এই বিভাগে এখনো কোনো প্রকাশিত সংবাদ নেই।',
    shareLabel: 'শেয়ার করুন',
    copyLink: 'লিংক কপি',
    copied: 'কপি হয়েছে!',
    publishedOn: 'প্রকাশিত',
    viewsLabel: 'বার পঠিত',
    home: 'প্রচ্ছদ',
    previous: 'পূর্ববর্তী',
    next: 'পরবর্তী',
    editorDesk: 'সম্পাদকীয় কার্যালয়: ৪২ কারওয়ান বাজার, ঢাকা-১২১৫, বাংলাদেশ',
    footerAbout:
      'বাংলা ও ইংরেজি ভাষায় জাতীয়, রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলা ও প্রযুক্তির নির্ভরযোগ্য ও আধুনিক সংবাদ পরিবেশনকারী দ্বিভাষিক অনলাইন পত্রিকা।',
    copyright: 'সর্বস্বত্ব সংরক্ষিত।',
  };
}
