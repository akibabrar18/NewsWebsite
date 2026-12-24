export type ArticleLanguage = 'bn' | 'en';
export type LanguageFilter = 'all' | 'bn' | 'en';
export type ArticleStatus = 'draft' | 'published';

export interface Category {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  display_order: number;
  show_in_nav: boolean;
  created_at: string;
}

export interface Article {
  id: string;
  slug: string;
  language: ArticleLanguage;
  shoulder: string | null;
  title: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  cover_image_caption: string | null;
  category_id: string | null;
  author_name: string;
  tags: string[];
  status: ArticleStatus;
  is_lead: boolean;
  is_featured: boolean;
  is_breaking: boolean;
  video_url: string | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleWithCategory extends Article {
  category: Category | null;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: 'admin' | 'editor';
  created_at: string;
}
