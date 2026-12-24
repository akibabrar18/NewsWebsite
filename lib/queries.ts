import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';

const ARTICLE_SELECT = `
  *,
  category:categories(*)
`;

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

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('categories')
    .select('*')
    .order('display_order', { ascending: true });

  return (data as Category[]) ?? [];
}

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

  const supabase = await createClient();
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
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .eq('is_breaking', true)
    .order('published_at', { ascending: false })
    .limit(10);

  let latestQuery = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(40);

  let mostReadQuery = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .order('view_count', { ascending: false })
    .limit(12);

  let videoQuery = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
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
  const allLatest = (latestRes.data as ArticleWithCategory[]) ?? [];
  const breakingArticles = (breakingRes.data as ArticleWithCategory[]) ?? [];
  const mostReadArticles = (mostReadRes.data as ArticleWithCategory[]) ?? [];
  const multimediaArticles = (videoRes.data as ArticleWithCategory[]) ?? [];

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
      articles: allLatest.filter((a) => a.category_id === cat.id).slice(0, 5),
    }))
    .filter((section) => section.articles.length > 0);

  return {
    configured: true,
    categories,
    breakingArticles,
    leadArticle,
    featuredArticles,
    latestArticles: allLatest.slice(0, 12),
    mostReadArticles,
    multimediaArticles,
    categorySections,
  };
}

export async function getArticleBySlug(
  slug: string
): Promise<ArticleWithCategory | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  return (data as ArticleWithCategory | null) ?? null;
}

export async function getRelatedArticles(
  article: ArticleWithCategory,
  limit = 4
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .neq('id', article.id)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (article.category_id) {
    query = query.eq('category_id', article.category_id);
  }

  const { data } = await query;
  return (data as ArticleWithCategory[]) ?? [];
}

export async function getLatestArticles(
  lang: LanguageFilter,
  limit = 8
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(limit);

  if (lang !== 'all') {
    query = query.eq('language', lang);
  }

  const { data } = await query;
  return (data as ArticleWithCategory[]) ?? [];
}

export async function getBreakingArticles(
  lang: LanguageFilter
): Promise<ArticleWithCategory[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from('articles')
    .select(ARTICLE_SELECT)
    .eq('status', 'published')
    .eq('is_breaking', true)
    .order('published_at', { ascending: false })
    .limit(10);

  if (lang !== 'all') {
    query = query.eq('language', lang);
  }

  const { data } = await query;
  return (data as ArticleWithCategory[]) ?? [];
}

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
  const supabase = await createClient();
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
    .select(ARTICLE_SELECT, { count: 'exact' })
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
    articles: (data as ArticleWithCategory[]) ?? [],
    total: count ?? 0,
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
  const supabase = await createClient();
  if (!supabase) {
    return { articles: [], total: 0 };
  }

  const clean = queryText.trim();
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('articles')
    .select(ARTICLE_SELECT, { count: 'exact' })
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
    articles: (data as ArticleWithCategory[]) ?? [],
    total: count ?? 0,
  };
}
