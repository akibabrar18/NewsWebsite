'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Save,
  Send,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import type { Article, ArticleLanguage, Category } from '@/types/news';
import { createClient } from '@/lib/supabase/client';
import { articleSchema } from '@/lib/validation';
import { generateSlug } from '@/lib/utils';
import { RichTextEditor } from './RichTextEditor';

interface ArticleEditorFormProps {
  categories: Category[];
  initialArticle?: Article;
}

export function ArticleEditorForm({
  categories,
  initialArticle,
}: ArticleEditorFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isEdit = Boolean(initialArticle);

  const [language, setLanguage] = useState<ArticleLanguage>(
    initialArticle?.language ?? 'bn'
  );
  const [title, setTitle] = useState(initialArticle?.title ?? '');
  const [slug, setSlug] = useState(initialArticle?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [shoulder, setShoulder] = useState(initialArticle?.shoulder ?? '');
  const [excerpt, setExcerpt] = useState(initialArticle?.excerpt ?? '');
  const [content, setContent] = useState(initialArticle?.content ?? '<p></p>');
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialArticle?.cover_image_url ?? ''
  );
  const [coverImageCaption, setCoverImageCaption] = useState(
    initialArticle?.cover_image_caption ?? ''
  );
  const [categoryId, setCategoryId] = useState(
    initialArticle?.category_id ?? categories[0]?.id ?? ''
  );
  const [authorName, setAuthorName] = useState(
    initialArticle?.author_name ?? 'Staff Correspondent'
  );
  const [tagsInput, setTagsInput] = useState(
    initialArticle?.tags?.join(', ') ?? ''
  );
  const [videoUrl, setVideoUrl] = useState(initialArticle?.video_url ?? '');
  const [isLead, setIsLead] = useState(initialArticle?.is_lead ?? false);
  const [isFeatured, setIsFeatured] = useState(
    initialArticle?.is_featured ?? false
  );
  const [isBreaking, setIsBreaking] = useState(
    initialArticle?.is_breaking ?? false
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(generateSlug(val));
    }
  };

  const handleRegenerateSlug = () => {
    setSlug(generateSlug(title, true));
    setSlugTouched(true);
  };

  const uploadCoverFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPEG, PNG, WebP, GIF).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    setError(null);
    setUploadingCover(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('news-images')
        .upload(path, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        setError(`Cover upload failed: ${uploadError.message}`);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('news-images').getPublicUrl(path);

      setCoverImageUrl(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cover upload failed');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void uploadCoverFile(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void uploadCoverFile(file);
    }
  };

  const handleSubmit = async (targetStatus: 'draft' | 'published') => {
    setError(null);

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const candidate = {
      title,
      slug: slug.trim() || generateSlug(title, true),
      language,
      shoulder: shoulder.trim() || null,
      excerpt,
      content,
      cover_image_url: coverImageUrl.trim() || null,
      cover_image_caption: coverImageCaption.trim() || null,
      category_id: categoryId || null,
      author_name: authorName.trim() || 'Staff Correspondent',
      tags: parsedTags,
      status: targetStatus,
      is_lead: isLead,
      is_featured: isFeatured,
      is_breaking: isBreaking,
      video_url: videoUrl.trim() || null,
    };

    const result = articleSchema.safeParse(candidate);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      setError(`${firstIssue.path.join('.')}: ${firstIssue.message}`);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        ...result.data,
        published_at:
          targetStatus === 'published'
            ? initialArticle?.published_at || new Date().toISOString()
            : initialArticle?.published_at || null,
      };

      if (isEdit && initialArticle) {
        const { error: updateErr } = await supabase
          .from('articles')
          .update(payload)
          .eq('id', initialArticle.id);

        if (updateErr) {
          setError(updateErr.message);
          return;
        }
      } else {
        const { error: insertErr } = await supabase
          .from('articles')
          .insert(payload);

        if (insertErr) {
          setError(insertErr.message);
          return;
        }
      }

      router.push('/admin/articles');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/articles"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-ui-meta text-xl font-bold text-neutral-950 dark:text-white">
              {isEdit ? 'Edit News Article' : 'Publish New Article'}
            </h1>
            <p className="font-ui-meta text-xs text-neutral-500">
              Live Noto Serif Bengali &amp; Noto Serif editorial preview
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('draft')}
            className="font-ui-meta inline-flex items-center gap-1.5 rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-100 disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            <Save className="h-4 w-4" />
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('published')}
            className="font-ui-meta inline-flex items-center gap-1.5 rounded-md bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-red-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Publish Now
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Main Editorial Content */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821]">
            {/* Language Toggle */}
            <div className="mb-4 flex items-center justify-between">
              <label className="font-ui-meta text-xs font-bold uppercase tracking-wider text-neutral-500">
                Article Language
              </label>
              <div className="inline-flex rounded-md border border-neutral-200 bg-neutral-100 p-0.5 dark:border-neutral-700 dark:bg-neutral-900">
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`rounded px-3 py-1 text-xs font-semibold transition ${
                    language === 'bn'
                      ? 'bg-red-600 text-white'
                      : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  বাংলা (Bangla)
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`rounded px-3 py-1 text-xs font-semibold transition ${
                    language === 'en'
                      ? 'bg-red-600 text-white'
                      : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Shoulder Kicker */}
            <div className="mb-4">
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Shoulder / Kicker (optional red label above headline)
              </label>
              <input
                type="text"
                value={shoulder}
                onChange={(e) => setShoulder(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'যেমন: বিশেষ প্রতিবেদন বা রাজধানীর গণপরিবহন'
                    : 'e.g. Special Report or Trade & Industry'
                }
                className="font-editorial mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-sm font-semibold text-red-600 placeholder:font-normal placeholder:text-neutral-400 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-red-400"
              />
            </div>

            {/* Headline */}
            <div className="mb-4">
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Headline *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'সংবাদের শিরোনাম লিখুন...'
                    : 'Enter news headline...'
                }
                className="font-editorial bn-headline mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-xl font-bold text-neutral-950 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>

            {/* Slug */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <label className="font-ui-meta text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                  URL Slug *
                </label>
                <button
                  type="button"
                  onClick={handleRegenerateSlug}
                  className="font-ui-meta inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                >
                  <RefreshCw className="h-3 w-3" />
                  Auto-generate
                </button>
              </div>
              <div className="mt-1.5 flex items-center rounded-md border border-neutral-300 bg-neutral-50 px-3 dark:border-neutral-700 dark:bg-neutral-950">
                <span className="font-ui-meta text-xs text-neutral-400">
                  /news/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="article-url-slug"
                  className="font-ui-meta w-full bg-transparent px-1.5 py-2 text-xs text-neutral-900 focus:outline-none dark:text-neutral-100"
                />
              </div>
            </div>

            {/* Excerpt */}
            <div className="mb-5">
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Summary / Excerpt *
              </label>
              <textarea
                rows={3}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder={
                  language === 'bn'
                    ? 'সংবাদের সংক্ষিপ্ত সারসংক্ষেপ লিখুন...'
                    : 'Write a concise summary for cards and SEO previews...'
                }
                className="font-editorial bn-body mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-800 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
              />
            </div>

            {/* Rich Text Body */}
            <div>
              <label className="font-ui-meta mb-1.5 block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Full Article Body *
              </label>
              <RichTextEditor
                value={content}
                onChange={setContent}
                language={language}
              />
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Cover Image, Metadata & Editorial Placement */}
        <div className="space-y-5 lg:col-span-4">
          {/* Direct Cover Image Upload */}
          <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821]">
            <h2 className="font-ui-meta mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
              <ImageIcon className="h-4 w-4 text-red-600" />
              Cover Image
            </h2>

            {coverImageUrl ? (
              <div className="relative overflow-hidden rounded-md border border-neutral-200 dark:border-neutral-700">
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="aspect-video w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverImageUrl('')}
                  title="Remove image"
                  className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed p-6 text-center transition ${
                  dragActive
                    ? 'border-red-600 bg-red-50/40 dark:bg-red-950/20'
                    : 'border-neutral-300 bg-neutral-50 hover:border-red-500 dark:border-neutral-700 dark:bg-neutral-900/60'
                }`}
              >
                {uploadingCover ? (
                  <Loader2 className="h-7 w-7 animate-spin text-red-600" />
                ) : (
                  <UploadCloud className="h-7 w-7 text-neutral-400" />
                )}
                <p className="font-ui-meta mt-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200">
                  {uploadingCover
                    ? 'Uploading to news-images...'
                    : 'Click or drag & drop cover image'}
                </p>
                <p className="font-ui-meta mt-0.5 text-[11px] text-neutral-400">
                  PNG, JPG, WebP up to 5MB
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="mt-3 space-y-3">
              <div>
                <label className="font-ui-meta block text-[11px] font-semibold text-neutral-500">
                  Or paste image URL
                </label>
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="font-ui-meta mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                />
              </div>

              <div>
                <label className="font-ui-meta block text-[11px] font-semibold text-neutral-500">
                  Image Caption
                </label>
                <input
                  type="text"
                  value={coverImageCaption}
                  onChange={(e) => setCoverImageCaption(e.target.value)}
                  placeholder={
                    language === 'bn' ? 'ছবির ক্যাপশন লিখুন...' : 'Photo caption...'
                  }
                  className="font-editorial mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-xs text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
                />
              </div>
            </div>
          </div>

          {/* Classification & Reporter */}
          <div className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821]">
            <h2 className="font-ui-meta text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
              Classification &amp; Desk
            </h2>

            <div>
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_bn} — {cat.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Reporter / Desk Name *
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Staff Correspondent / নিজস্ব প্রতিবেদক"
                className="font-editorial mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ঢাকা, মেট্রোরেল, Economy"
                className="font-editorial mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                YouTube Video URL (optional)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="font-ui-meta mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
              />
            </div>
          </div>

          {/* Placement Toggles */}
          <div className="space-y-3 rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821]">
            <h2 className="font-ui-meta text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
              Homepage Placement
            </h2>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-neutral-200 px-3 py-2.5 dark:border-neutral-800">
              <div>
                <p className="font-ui-meta text-sm font-semibold text-neutral-900 dark:text-white">
                  Lead Story
                </p>
                <p className="font-ui-meta text-[11px] text-neutral-500">
                  Pin as the main hero story
                </p>
              </div>
              <input
                type="checkbox"
                checked={isLead}
                onChange={(e) => setIsLead(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-neutral-200 px-3 py-2.5 dark:border-neutral-800">
              <div>
                <p className="font-ui-meta text-sm font-semibold text-neutral-900 dark:text-white">
                  Featured / Sub-Lead
                </p>
                <p className="font-ui-meta text-[11px] text-neutral-500">
                  Show in hero sub-lead grid
                </p>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-neutral-200 px-3 py-2.5 dark:border-neutral-800">
              <div>
                <p className="font-ui-meta text-sm font-semibold text-red-600 dark:text-red-400">
                  Breaking News Ticker
                </p>
                <p className="font-ui-meta text-[11px] text-neutral-500">
                  Scroll in top breaking marquee
                </p>
              </div>
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 accent-red-600"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
