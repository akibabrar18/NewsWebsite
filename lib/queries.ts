import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { getSupabaseConfig, isSupabaseConfigured } from '@/lib/supabase/config';
import { localizeArticle } from '@/lib/i18n';
import type {
  Ad,
  AdPlacement,
  ArticleWithCategory,
  Category,
  LanguageFilter,
} from '@/types/news';

const ARTICLE_SELECT = `
  *,
  category:categories(*)
`;

function createPublicClient() {
  const config = getSupabaseConfig();
  if (!config) return null;
  return createSupabaseJsClient(config.url, config.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function stripContentForList(article: ArticleWithCategory): ArticleWithCategory {
  return {
    ...article,
    content: '',
    content_bn: undefined,
    content_en: undefined,
  };
}

export type AdsByPlacement = Partial<Record<AdPlacement, Ad>>;

export interface HomePageData {
  configured: boolean;
  categories: Category[];
  breakingArticles: ArticleWithCategory[];
  leadArticle: ArticleWithCategory | null;
  featuredArticles: ArticleWithCategory[];
  latestArticles: ArticleWithCategory[];
  mostReadArticles: ArticleWithCategory[];
  multimediaArticles: ArticleWithCategory[];
  categorySections: Array<{
    category: Category;
    articles: ArticleWithCategory[];
  }>;
  ads: AdsByPlacement;
}

const fetchActiveAdsCached = unstable_cache(
  async (): Promise<AdsByPlacement> => {
    const supabase = createPublicClient();
    if (!supabase) return {};

    try {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (error || !data) return {};

      const now = Date.now();
      const map: AdsByPlacement = {};
      for (const ad of data as Ad[]) {
        if (ad.starts_at && new Date(ad.starts_at).getTime() > now) continue;
        if (ad.ends_at && new Date(ad.ends_at).getTime() < now) continue;
        if (!map[ad.placement]) {
          map[ad.placement] = ad;
        }
      }
      return map;
    } catch {
      // Gracefully return empty if public.ads migration hasn't been executed yet
      return {};
    }
  },
  ['public-active-ads'],
  { revalidate: 60 }
);

export async function getActiveAds(): Promise<AdsByPlacement> {
  if (!isSupabaseConfigured()) return {};
  return fetchActiveAdsCached();
}

const fetchCategoriesCached = unstable_cache(
  async (): Promise<Category[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });

    return (data as Category[]) ?? [];
  },
  ['public-categories'],
  { revalidate: 60 }
);

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  return fetchCategoriesCached();
}

const fetchRawHomeDataCached = unstable_cache(
  async () => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const [categoriesRes, breakingRes, latestRes, mostReadRes, videoRes] =
      await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('articles')
          .select(ARTICLE_SELECT)
          .eq('status', 'published')
          .eq('is_breaking', true)
          .order('published_at', { ascending: false })
          .limit(8),
        supabase
          .from('articles')
          .select(ARTICLE_SELECT)
          .eq('status', 'published')
          .order('published_at', { ascending: false })
          .limit(36),
        supabase
          .from('articles')
          .select(ARTICLE_SELECT)
          .eq('status', 'published')
          .order('view_count', { ascending: false })
          .limit(10),
        supabase
          .from('articles')
          .select(ARTICLE_SELECT)
          .eq('status', 'published')
          .not('video_url', 'is', null)
          .neq('video_url', '')
          .order('published_at', { ascending: false })
          .limit(6),
      ]);

    return {
      categories: (categoriesRes.data as Category[]) ?? [],
      breaking: ((breakingRes.data as unknown) as ArticleWithCategory[]) ?? [],
      latest: ((latestRes.data as unknown) as ArticleWithCategory[]) ?? [],
      mostRead: ((mostReadRes.data as unknown) as ArticleWithCategory[]) ?? [],
      videos: ((videoRes.data as unknown) as ArticleWithCategory[]) ?? [],
    };
  },
  ['public-homepage-unified'],
  { revalidate: 60 }
);

export async function getHomePageData(lang: LanguageFilter): Promise<HomePageData> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      categories: [],
      breakingArticles: [],
      leadArticle: null,
      featuredArticles: [],
      latestArticles: [],
      mostReadArticles: [],
      multimediaArticles: [],
      categorySections: [],
      ads: {},
    };
  }

  const [raw, ads] = await Promise.all([fetchRawHomeDataCached(), getActiveAds()]);
  if (!raw) {
    return {
      configured: false,
      categories: [],
      breakingArticles: [],
      leadArticle: null,
      featuredArticles: [],
      latestArticles: [],
      mostReadArticles: [],
      multimediaArticles: [],
      categorySections: [],
      ads: {},
    };
  }

  const localizeList = (items: ArticleWithCategory[]) =>
    items.map((a) => stripContentForList(localizeArticle(a, lang)));

  const allLatest = localizeList(raw.latest);
  const breakingArticles = localizeList(raw.breaking);
  const mostReadArticles = localizeList(raw.mostRead);
  const multimediaArticles = localizeList(raw.videos);

  const leadArticle = allLatest.find((a) => a.is_lead) ?? allLatest[0] ?? null;

  const featuredPool = allLatest.filter(
    (a) => a.id !== leadArticle?.id && a.is_featured
  );
  const fallbackPool = allLatest.filter(
    (a) => a.id !== leadArticle?.id && !a.is_featured
  );
  const featuredArticles = [...featuredPool, ...fallbackPool].slice(0, 6);

  const sectionOrder = [
    'national',
    'politics',
    'country',
    'economy',
    'international',
    'sports',
    'entertainment',
    'tech',
    'education',
    'opinion',
  ];

  const orderedCategories = [...raw.categories].sort((a, b) => {
    const idxA = sectionOrder.indexOf(a.slug);
    const idxB = sectionOrder.indexOf(b.slug);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.display_order - b.display_order;
  });

  const categorySections = orderedCategories
    .map((cat) => ({
      category: cat,
      articles: allLatest.filter((a) => a.category_id === cat.id).slice(0, 5),
    }))
    .filter((section) => section.articles.length > 0);

  return {
    configured: true,
    categories: raw.categories,
    breakingArticles,
    leadArticle,
    featuredArticles,
    latestArticles: allLatest.slice(0, 10),
    mostReadArticles,
    multimediaArticles,
    categorySections,
    ads,
  };
}

const fetchArticleBySlugCached = unstable_cache(
  async (slug: string): Promise<ArticleWithCategory | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from('articles')
      .select(ARTICLE_SELECT)
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    return (data as ArticleWithCategory | null) ?? null;
  },
  ['public-article-by-slug'],
  { revalidate: 60 }
);

export async function getArticleBySlug(
  slug: string,
  lang: LanguageFilter = 'en'
): Promise<ArticleWithCategory | null> {
  if (!isSupabaseConfigured()) return null;
  const article = await fetchArticleBySlugCached(slug);
  return article ? localizeArticle(article, lang) : null;
}

const fetchRelatedArticlesCached = unstable_cache(
  async (
    articleId: string,
    categoryId: string | null,
    limit: number
  ): Promise<ArticleWithCategory[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    let query = supabase
      .from('articles')
      .select(ARTICLE_SELECT)
      .eq('status', 'published')
      .neq('id', articleId)
      .order('published_at', { ascending: false })
      .limit(limit);

    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data } = await query;
    return ((data as unknown) as ArticleWithCategory[]) ?? [];
  },
  ['public-related-articles'],
  { revalidate: 60 }
);

export async function getRelatedArticles(
  article: ArticleWithCategory,
  limit = 4,
  lang: LanguageFilter = 'en'
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const items = await fetchRelatedArticlesCached(
    article.id,
    article.category_id,
    limit
  );
  return items.map((a) => stripContentForList(localizeArticle(a, lang)));
}

const fetchLatestArticlesCached = unstable_cache(
  async (limit: number): Promise<ArticleWithCategory[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from('articles')
      .select(ARTICLE_SELECT)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit);

    return ((data as unknown) as ArticleWithCategory[]) ?? [];
  },
  ['public-latest-articles-unified'],
  { revalidate: 60 }
);

export async function getLatestArticles(
  lang: LanguageFilter,
  limit = 8
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const items = await fetchLatestArticlesCached(limit);
  return items.map((a) => stripContentForList(localizeArticle(a, lang)));
}

const fetchLatestPaginatedCached = unstable_cache(
  async (
    page: number,
    pageSize: number
  ): Promise<{ articles: ArticleWithCategory[]; total: number }> => {
    const supabase = createPublicClient();
    if (!supabase) return { articles: [], total: 0 };

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count } = await supabase
      .from('articles')
      .select(ARTICLE_SELECT, { count: 'exact' })
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .range(from, to);

    return {
      articles: ((data as unknown) as ArticleWithCategory[]) ?? [],
      total: count ?? 0,
    };
  },
  ['public-latest-paginated-unified'],
  { revalidate: 60 }
);

export async function getLatestPaginated(
  lang: LanguageFilter,
  page = 1,
  pageSize = 12
): Promise<{ articles: ArticleWithCategory[]; total: number }> {
  if (!isSupabaseConfigured()) return { articles: [], total: 0 };
  const raw = await fetchLatestPaginatedCached(page, pageSize);
  return {
    articles: raw.articles.map((a) => stripContentForList(localizeArticle(a, lang))),
    total: raw.total,
  };
}

const fetchBreakingArticlesCached = unstable_cache(
  async (): Promise<ArticleWithCategory[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from('articles')
      .select(ARTICLE_SELECT)
      .eq('status', 'published')
      .eq('is_breaking', true)
      .order('published_at', { ascending: false })
      .limit(8);

    return ((data as unknown) as ArticleWithCategory[]) ?? [];
  },
  ['public-breaking-articles-unified'],
  { revalidate: 60 }
);

export async function getBreakingArticles(
  lang: LanguageFilter
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const items = await fetchBreakingArticlesCached();
  return items.map((a) => stripContentForList(localizeArticle(a, lang)));
}

const fetchCategoryPageDataCached = unstable_cache(
  async (
    slug: string,
    page: number,
    pageSize: number
  ): Promise<{
    category: Category | null;
    articles: ArticleWithCategory[];
    total: number;
  }> => {
    const supabase = createPublicClient();
    if (!supabase) {
      return { category: null, articles: [], total: 0 };
    }

    const { data: category } = await supabase
      .from('categories')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (!category) {
      return { category: null, articles: [], total: 0 };
    }

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, count } = await supabase
      .from('articles')
      .select(ARTICLE_SELECT, { count: 'exact' })
      .eq('status', 'published')
      .eq('category_id', category.id)
      .order('published_at', { ascending: false })
      .range(from, to);

    return {
      category: category as Category,
      articles: ((data as unknown) as ArticleWithCategory[]) ?? [],
      total: count ?? 0,
    };
  },
  ['public-category-page-unified'],
  { revalidate: 60 }
);

export async function getCategoryPageData(
  slug: string,
  lang: LanguageFilter,
  page = 1,
  pageSize = 12
): Promise<{
  category: Category | null;
  articles: ArticleWithCategory[];
  total: number;
}> {
  if (!isSupabaseConfigured()) {
    return { category: null, articles: [], total: 0 };
  }
  const raw = await fetchCategoryPageDataCached(slug, page, pageSize);
  return {
    category: raw.category,
    articles: raw.articles.map((a) => stripContentForList(localizeArticle(a, lang))),
    total: raw.total,
  };
}

export async function searchArticles(
  queryText: string,
  lang: LanguageFilter,
  page = 1,
  pageSize = 12
): Promise<{
  articles: ArticleWithCategory[];
  total: number;
}> {
  if (!isSupabaseConfigured()) {
    return { articles: [], total: 0 };
  }
  const supabase = createPublicClient();
  if (!supabase) {
    return { articles: [], total: 0 };
  }

  const clean = queryText.trim().toLowerCase();

  const { data } = await supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(100);

  const all = ((data as unknown) as ArticleWithCategory[]) ?? [];

  const matched = clean
    ? all.filter((raw) => {
        const bn = localizeArticle(raw, 'bn');
        const en = localizeArticle(raw, 'en');
        const haystack = [
          bn.title,
          bn.excerpt,
          bn.shoulder || '',
          en.title,
          en.excerpt,
          en.shoulder || '',
          ...(raw.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(clean);
      })
    : all;

  const from = (page - 1) * pageSize;
  const paged = matched
    .slice(from, from + pageSize)
    .map((a) => stripContentForList(localizeArticle(a, lang)));

  return {
    articles: paged,
    total: matched.length,
  };
}
