-- ============================================================================
-- Bilingual Newspaper Web App (Bangla & English) — Supabase Schema & RLS
-- Run this file first in your Supabase SQL Editor.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES TABLE (Admin / Editor Auth)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper: check if the current authenticated user is an admin or editor
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'editor')
  );
$$;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles
  for select
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- HOW TO PROMOTE YOUR FIRST SIGNED-UP USER TO ADMIN:
-- 1. Sign up via Supabase Auth Dashboard (Authentication -> Users -> Add User)
--    or through your app's auth flow.
-- 2. Run the SQL snippet below in the Supabase SQL Editor (replace the email):
--
-- INSERT INTO public.profiles (id, email, full_name, role)
-- SELECT id, email, COALESCE(raw_user_meta_data->>'full_name', 'Chief Editor'), 'admin'
-- FROM auth.users
-- WHERE email = 'admin@example.com'
-- ON CONFLICT (id) DO UPDATE SET role = 'admin';
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 2. CATEGORIES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name_bn text not null,
  name_en text not null,
  display_order int not null default 0,
  show_in_nav boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_display_order on public.categories (display_order asc);
create index if not exists idx_categories_slug on public.categories (slug);

alter table public.categories enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 3. ARTICLES TABLE
-- ----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  language text not null default 'bn' check (language in ('bn', 'en')),
  shoulder text,
  title text not null,
  excerpt text not null,
  content text not null default '',
  cover_image_url text,
  cover_image_caption text,
  category_id uuid references public.categories(id) on delete set null,
  author_name text not null default 'Staff Correspondent',
  tags text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  is_lead boolean not null default false,
  is_featured boolean not null default false,
  is_breaking boolean not null default false,
  video_url text,
  view_count int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_slug on public.articles (slug);
create index if not exists idx_articles_status_published_at on public.articles (status, published_at desc);
create index if not exists idx_articles_language on public.articles (language);
create index if not exists idx_articles_category_id on public.articles (category_id);
create index if not exists idx_articles_view_count on public.articles (view_count desc);
create index if not exists idx_articles_is_lead on public.articles (is_lead) where is_lead = true;
create index if not exists idx_articles_is_featured on public.articles (is_featured) where is_featured = true;
create index if not exists idx_articles_is_breaking on public.articles (is_breaking) where is_breaking = true;
create index if not exists idx_articles_tags on public.articles using gin (tags);

create or replace function public.handle_articles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists trg_articles_updated_at on public.articles;
create trigger trg_articles_updated_at
  before insert or update on public.articles
  for each row
  execute function public.handle_articles_updated_at();

alter table public.articles enable row level security;

drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles"
  on public.articles
  for select
  to anon, authenticated
  using (status = 'published' or public.is_admin());

drop policy if exists "Admins can insert articles" on public.articles;
create policy "Admins can insert articles"
  on public.articles
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update articles" on public.articles;
create policy "Admins can update articles"
  on public.articles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete articles" on public.articles;
create policy "Admins can delete articles"
  on public.articles
  for delete
  to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. RPC: SAFE PUBLIC VIEW COUNT INCREMENT
-- ----------------------------------------------------------------------------
create or replace function public.increment_article_views(article_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.articles
  set view_count = view_count + 1
  where slug = article_slug
    and status = 'published';
end;
$$;

grant execute on function public.increment_article_views(text) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. STORAGE BUCKET: news-images
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'news-images',
  'news-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update
set public = true,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

drop policy if exists "Public can view news images" on storage.objects;
create policy "Public can view news images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'news-images');

drop policy if exists "Admins can upload news images" on storage.objects;
create policy "Admins can upload news images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'news-images' and public.is_admin());

drop policy if exists "Admins can update news images" on storage.objects;
create policy "Admins can update news images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'news-images' and public.is_admin())
  with check (bucket_id = 'news-images' and public.is_admin());

drop policy if exists "Admins can delete news images" on storage.objects;
create policy "Admins can delete news images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'news-images' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. TABLE-LEVEL GRANTS (Required alongside RLS policies)
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;

grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;

grant select on public.profiles to authenticated;

