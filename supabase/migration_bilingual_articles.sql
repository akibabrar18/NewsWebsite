-- ============================================================================
-- Migration: Unified Bilingual Articles (Bangla + English on every article)
-- Run this once in your Supabase SQL Editor so every article stores both
-- Bangla and English versions in the database.
-- ============================================================================

alter table public.articles
  add column if not exists title_bn text,
  add column if not exists title_en text,
  add column if not exists shoulder_bn text,
  add column if not exists shoulder_en text,
  add column if not exists excerpt_bn text,
  add column if not exists excerpt_en text,
  add column if not exists content_bn text,
  add column if not exists content_en text,
  add column if not exists cover_image_caption_bn text,
  add column if not exists cover_image_caption_en text,
  add column if not exists author_name_bn text,
  add column if not exists author_name_en text;

-- Backfill existing rows with their current language values so nothing is NULL
update public.articles
set
  title_bn = coalesce(title_bn, case when language = 'bn' then title end),
  title_en = coalesce(title_en, case when language = 'en' then title end),
  shoulder_bn = coalesce(shoulder_bn, case when language = 'bn' then shoulder end),
  shoulder_en = coalesce(shoulder_en, case when language = 'en' then shoulder end),
  excerpt_bn = coalesce(excerpt_bn, case when language = 'bn' then excerpt end),
  excerpt_en = coalesce(excerpt_en, case when language = 'en' then excerpt end),
  content_bn = coalesce(content_bn, case when language = 'bn' then content end),
  content_en = coalesce(content_en, case when language = 'en' then content end),
  cover_image_caption_bn = coalesce(cover_image_caption_bn, case when language = 'bn' then cover_image_caption end),
  cover_image_caption_en = coalesce(cover_image_caption_en, case when language = 'en' then cover_image_caption end),
  author_name_bn = coalesce(author_name_bn, case when language = 'bn' then author_name end),
  author_name_en = coalesce(author_name_en, case when language = 'en' then author_name end);
