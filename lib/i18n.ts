import type { Article, Category, LanguageFilter } from '@/types/news';
import { SEED_TRANSLATIONS } from './seed-translations';

export const LANG_COOKIE_NAME = 'news_edition_lang';

export function normalizeLanguageFilter(
  value: string | undefined | null
): LanguageFilter {
  if (value === 'bn') return 'bn';
  return 'en';
}

export function localizeArticle<T extends Article>(
  article: T,
  lang: LanguageFilter
): T {
  const target = lang === 'bn' ? 'bn' : 'en';
  const fallback = SEED_TRANSLATIONS[article.slug];

  if (target === 'bn') {
    return {
      ...article,
      language: 'bn',
      title: article.title_bn?.trim() || fallback?.title_bn || article.title,
      shoulder:
        article.shoulder_bn?.trim() || fallback?.shoulder_bn || article.shoulder,
      excerpt:
        article.excerpt_bn?.trim() || fallback?.excerpt_bn || article.excerpt,
      content:
        article.content_bn?.trim() || fallback?.content_bn || article.content,
      cover_image_caption:
        article.cover_image_caption_bn?.trim() ||
        fallback?.cover_image_caption_bn ||
        article.cover_image_caption,
      author_name:
        article.author_name_bn?.trim() ||
        fallback?.author_name_bn ||
        article.author_name,
    };
  }

  return {
    ...article,
    language: 'en',
    title: article.title_en?.trim() || fallback?.title_en || article.title,
    shoulder:
      article.shoulder_en?.trim() || fallback?.shoulder_en || article.shoulder,
    excerpt:
      article.excerpt_en?.trim() || fallback?.excerpt_en || article.excerpt,
    content:
      article.content_en?.trim() || fallback?.content_en || article.content,
    cover_image_caption:
      article.cover_image_caption_en?.trim() ||
      fallback?.cover_image_caption_en ||
      article.cover_image_caption,
    author_name:
      article.author_name_en?.trim() ||
      fallback?.author_name_en ||
      article.author_name,
  };
}

export function getCategoryName(
  category: Category | null | undefined,
  lang: LanguageFilter
): string {
  if (!category) return lang === 'bn' ? 'সংবাদ' : 'News';
  if (lang === 'bn') return category.name_bn;
  return category.name_en;
}

export function getCategoryBilingualLabel(
  category: Category,
  lang: LanguageFilter
): string {
  if (lang === 'bn') return category.name_bn;
  return category.name_en;
}

export interface UIStrings {
  brandName: string;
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
  moreSections: string;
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
  if (lang === 'bn') {
    return {
      brandName: 'The Telecast',
      tagline: 'News • Analysis • Perspective',
      breakingLabel: 'শিরোনাম',
      latest: 'সর্বশেষ',
      mostRead: 'সর্বাধিক পঠিত',
      allEdition: 'সব',
      banglaEdition: 'বাংলা',
      englishEdition: 'EN',
      searchPlaceholder: 'বাংলা বা ইংরেজিতে সংবাদ খুঁজুন...',
      searchButton: 'খুঁজুন',
      adminPortal: 'অ্যাডমিন',
      viewAll: 'আরও দেখুন',
      moreSections: 'আরও বিভাগ',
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
        'The Telecast — বাংলা ও ইংরেজি ভাষায় জাতীয়, রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলা ও প্রযুক্তির নির্ভরযোগ্য সংবাদ ও বিশ্লেষণ।',
      copyright: 'সর্বস্বত্ব সংরক্ষিত।',
    };
  }

  return {
    brandName: 'The Telecast',
    tagline: 'News • Analysis • Perspective',
    breakingLabel: 'BREAKING',
    latest: 'Latest',
    mostRead: 'Most Read',
    allEdition: 'All',
    banglaEdition: 'বাংলা',
    englishEdition: 'EN',
    searchPlaceholder: 'Search The Telecast...',
    searchButton: 'Search',
    adminPortal: 'Admin',
    viewAll: 'View all',
    moreSections: 'More',
    relatedNews: 'Related Stories',
    multimediaTitle: 'Multimedia & Video',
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
    editorDesk: 'Editorial Desk: 42 Kawran Bazar, Dhaka-1215, Bangladesh',
    footerAbout:
      'The Telecast delivers independent journalism, deep analysis, and sharp perspective across national, global, economy, sports, and technology desks.',
    copyright: 'All rights reserved.',
  };
}
