import { createClient as createSupabaseJsClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { getSupabaseConfig, isSupabaseConfigured } from '@/lib/supabase/config';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';

// Slim select for cards & lists — omits heavy HTML `content` column
const ARTICLE_CARD_SELECT = `
  id, slug, language, shoulder, title, excerpt,
  cover_image_url, cover_image_caption, category_id,
  author_name, tags, status, is_lead, is_featured, is_breaking,
  video_url, view_count, published_at, created_at, updated_at,
  category:categories(id, slug, name_bn, name_en, display_order, show_in_nav, created_at)
`;

const ARTICLE_FULL_SELECT = `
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

const fetchHomePageDataCached = unstable_cache(
  async (lang: LanguageFilter): Promise<HomePageData> => {
    const supabase = createPublicClient();
    if (!supabase) {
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
      };
    }

    let breakingQuery = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .eq('is_breaking', true)
      .order('published_at', { ascending: false })
      .limit(8);

    let latestQuery = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(32);

    let mostReadQuery = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .order('view_count', { ascending: false })
      .limit(10);

    let videoQuery = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .not('video_url', 'is', null)
      .neq('video_url', '')
      .order('published_at', { ascending: false })
      .limit(6);

    if (lang !== 'all') {
      breakingQuery = breakingQuery.eq('language', lang);
      latestQuery = latestQuery.eq('language', lang);
      mostReadQuery = mostReadQuery.eq('language', lang);
      videoQuery = videoQuery.eq('language', lang);
    }

    const [categoriesRes, breakingRes, latestRes, mostReadRes, videoRes] =
      await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true }),
        breakingQuery,
        latestQuery,
        mostReadQuery,
        videoQuery,
      ]);

    const categories = (categoriesRes.data as Category[]) ?? [];
    const allLatest = ((latestRes.data as unknown) as ArticleWithCategory[]) ?? [];
    const breakingArticles =
      ((breakingRes.data as unknown) as ArticleWithCategory[]) ?? [];
    const mostReadArticles =
      ((mostReadRes.data as unknown) as ArticleWithCategory[]) ?? [];
    const multimediaArticles =
      ((videoRes.data as unknown) as ArticleWithCategory[]) ?? [];

    const leadArticle =
      allLatest.find((a) => a.is_lead) ?? allLatest[0] ?? null;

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
      'economy',
      'international',
      'sports',
      'entertainment',
      'tech',
      'country',
      'education',
      'opinion',
    ];

    const orderedCategories = [...categories].sort((a, b) => {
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
        articles: allLatest.filter((a) => a.category_id === cat.id).slice(0, 4),
      }))
      .filter((section) => section.articles.length > 0);

    return {
      configured: true,
      categories,
      breakingArticles,
      leadArticle,
      featuredArticles,
      latestArticles: allLatest.slice(0, 10),
      mostReadArticles,
      multimediaArticles,
      categorySections,
    };
  },
  ['public-homepage'],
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
    };
  }
  return fetchHomePageDataCached(lang);
}

const fetchArticleBySlugCached = unstable_cache(
  async (slug: string): Promise<ArticleWithCategory | null> => {
    const supabase = createPublicClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from('articles')
      .select(ARTICLE_FULL_SELECT)
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    return (data as ArticleWithCategory | null) ?? null;
  },
  ['public-article-by-slug'],
  { revalidate: 60 }
);

export async function getArticleBySlug(
  slug: string
): Promise<ArticleWithCategory | null> {
  if (!isSupabaseConfigured()) return null;
  return fetchArticleBySlugCached(slug);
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
      .select(ARTICLE_CARD_SELECT)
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
  limit = 4
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  return fetchRelatedArticlesCached(article.id, article.category_id, limit);
}

const fetchLatestArticlesCached = unstable_cache(
  async (lang: LanguageFilter, limit: number): Promise<ArticleWithCategory[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    let query = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (lang !== 'all') {
      query = query.eq('language', lang);
    }

    const { data } = await query;
    return ((data as unknown) as ArticleWithCategory[]) ?? [];
  },
  ['public-latest-articles'],
  { revalidate: 60 }
);

export async function getLatestArticles(
  lang: LanguageFilter,
  limit = 8
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  return fetchLatestArticlesCached(lang, limit);
}

const fetchBreakingArticlesCached = unstable_cache(
  async (lang: LanguageFilter): Promise<ArticleWithCategory[]> => {
    const supabase = createPublicClient();
    if (!supabase) return [];

    let query = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT)
      .eq('status', 'published')
      .eq('is_breaking', true)
      .order('published_at', { ascending: false })
      .limit(8);

    if (lang !== 'all') {
      query = query.eq('language', lang);
    }

    const { data } = await query;
    return ((data as unknown) as ArticleWithCategory[]) ?? [];
  },
  ['public-breaking-articles'],
  { revalidate: 60 }
);

export async function getBreakingArticles(
  lang: LanguageFilter
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  return fetchBreakingArticlesCached(lang);
}

const fetchCategoryPageDataCached = unstable_cache(
  async (
    slug: string,
    lang: LanguageFilter,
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

    let query = supabase
      .from('articles')
      .select(ARTICLE_CARD_SELECT, { count: 'exact' })
      .eq('status', 'published')
      .eq('category_id', category.id)
      .order('published_at', { ascending: false })
      .range(from, to);

    if (lang !== 'all') {
      query = query.eq('language', lang);
    }

    const { data, count } = await query;

    return {
      category: category as Category,
      articles: ((data as unknown) as ArticleWithCategory[]) ?? [],
      total: count ?? 0,
    };
  },
  ['public-category-page'],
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
  return fetchCategoryPageDataCached(slug, lang, page, pageSize);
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

  const clean = queryText.trim();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('articles')
    .select(ARTICLE_CARD_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .range(from, to);

  if (lang !== 'all') {
    query = query.eq('language', lang);
  }

  if (clean) {
    const escaped = clean.replace(/[%_,]/g, '');
    query = query.or(
      `title.ilike.%${escaped}%,excerpt.ilike.%${escaped}%,shoulder.ilike.%${escaped}%,tags.cs.{${escaped}}`
    );
  }

  const { data, count } = await query;

  return {
    articles: ((data as unknown) as ArticleWithCategory[]) ?? [],
    total: count ?? 0,
  };
}
