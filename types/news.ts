export type ArticleLanguage = 'bn' | 'en';
export type LanguageFilter = 'en' | 'bn' | 'all';
export type ArticleStatus = 'draft' | 'published';

export type AdPlacement =
  | 'header_leaderboard'
  | 'home_mid_banner'
  | 'sidebar_top'
  | 'sidebar_mid'
  | 'article_top'
  | 'article_inline';

export type AdType = 'image' | 'html';

export interface Ad {
  id: string;
  title: string;
  placement: AdPlacement;
  ad_type: AdType;
  image_url: string | null;
  target_url: string | null;
  html_code: string | null;
  alt_text: string | null;
  is_active: boolean;
  priority: number;
  starts_at: string | null;
  ends_at: string | null;
  impressions: number;
  clicks: number;
  created_at: string;
  updated_at: string;
}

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

  // Bilingual fields (same story in both Bangla and English)
  title_bn?: string | null;
  title_en?: string | null;
  shoulder_bn?: string | null;
  shoulder_en?: string | null;
  excerpt_bn?: string | null;
  excerpt_en?: string | null;
  content_bn?: string | null;
  content_en?: string | null;
  cover_image_caption_bn?: string | null;
  cover_image_caption_en?: string | null;
  author_name_bn?: string | null;
  author_name_en?: string | null;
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
