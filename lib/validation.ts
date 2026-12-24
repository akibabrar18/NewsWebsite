import { z } from 'zod';

export const articleSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  language: z.enum(['bn', 'en']),
  shoulder: z.string().trim().max(120).optional().nullable(),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters'),
  content: z.string().min(1, 'Article content is required'),
  cover_image_url: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')).nullable(),
  cover_image_caption: z.string().trim().max(240).optional().nullable(),
  category_id: z.string().uuid('Please select a category').optional().or(z.literal('')).nullable(),
  author_name: z.string().trim().min(2, 'Author name is required').max(120),
  tags: z.array(z.string().trim().min(1)).default([]),
  status: z.enum(['draft', 'published']),
  is_lead: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_breaking: z.boolean().default(false),
  video_url: z.string().trim().url('Must be a valid URL').optional().or(z.literal('')).nullable(),
});

export type ArticleFormValues = z.infer<typeof articleSchema>;

export const categorySchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, 'Slug is required')
    .regex(/^[a-z0-9-]+$/, 'Lowercase letters, numbers, and hyphens only'),
  name_bn: z.string().trim().min(1, 'Bangla name is required'),
  name_en: z.string().trim().min(1, 'English name is required'),
  display_order: z.coerce.number().int().min(0).default(0),
  show_in_nav: z.boolean().default(true),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

export const adSchema = z.object({
  title: z.string().trim().min(2, 'Campaign title is required').max(140),
  placement: z.enum([
    'header_leaderboard',
    'home_mid_banner',
    'sidebar_top',
    'sidebar_mid',
    'article_top',
    'article_inline',
  ]),
  ad_type: z.enum(['image', 'html']),
  image_url: z.string().trim().url('Must be a valid image URL').optional().or(z.literal('')).nullable(),
  target_url: z.string().trim().url('Must be a valid target URL').optional().or(z.literal('')).nullable(),
  html_code: z.string().trim().optional().nullable(),
  alt_text: z.string().trim().max(180).optional().nullable(),
  is_active: z.boolean().default(true),
  priority: z.coerce.number().int().min(0).max(999).default(0),
  starts_at: z.string().optional().nullable(),
  ends_at: z.string().optional().nullable(),
});

export type AdFormValues = z.infer<typeof adSchema>;
