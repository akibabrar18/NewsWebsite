-- ============================================================================
-- Migration: Bilingual Articles + Dhaka Mail–style Ad Management System
-- Run this once in your Supabase SQL Editor.
-- ============================================================================

-- 1. Bilingual article columns (same story in Bangla + English)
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

-- 2. Ads table (Header Leaderboard, Mid-Page Banner, Sidebar Rectangles, Article Banners)
create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  placement text not null check (
    placement in (
      'header_leaderboard',
      'home_mid_banner',
      'sidebar_top',
      'sidebar_mid',
      'article_top',
      'article_inline'
    )
  ),
  ad_type text not null default 'image' check (ad_type in ('image', 'html')),
  image_url text,
  target_url text,
  html_code text,
  alt_text text,
  is_active boolean not null default true,
  priority int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  impressions int not null default 0,
  clicks int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ads_placement_active on public.ads (placement, is_active, priority desc);

create or replace function public.handle_ads_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_ads_updated_at on public.ads;
create trigger trg_ads_updated_at
  before update on public.ads
  for each row
  execute function public.handle_ads_updated_at();

alter table public.ads enable row level security;

drop policy if exists "Public can view active ads" on public.ads;
create policy "Public can view active ads"
  on public.ads
  for select
  to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "Admins can insert ads" on public.ads;
create policy "Admins can insert ads"
  on public.ads
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update ads" on public.ads;
create policy "Admins can update ads"
  on public.ads
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete ads" on public.ads;
create policy "Admins can delete ads"
  on public.ads
  for delete
  to authenticated
  using (public.is_admin());

-- 3. Safe Public RPCs for Ad Impression & Click Tracking
create or replace function public.increment_ad_impression(p_ad_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.ads
  set impressions = impressions + 1
  where id = p_ad_id
    and is_active = true;
end;
$$;

create or replace function public.increment_ad_click(p_ad_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.ads
  set clicks = clicks + 1
  where id = p_ad_id
    and is_active = true;
end;
$$;

grant execute on function public.increment_ad_impression(uuid) to anon, authenticated;
grant execute on function public.increment_ad_click(uuid) to anon, authenticated;

-- 4. Table-level Grants
grant select on public.ads to anon, authenticated;
grant insert, update, delete on public.ads to authenticated;
