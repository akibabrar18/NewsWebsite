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

  // Active editing tab: write both Bangla and English versions of the same story
  const [activeTab, setActiveTab] = useState<ArticleLanguage>(
    initialArticle?.language ?? 'bn'
  );

  // Bangla version fields
  const [titleBn, setTitleBn] = useState(
    initialArticle?.title_bn ??
      (initialArticle?.language === 'bn' ? initialArticle.title : '')
  );
  const [shoulderBn, setShoulderBn] = useState(
    initialArticle?.shoulder_bn ??
      (initialArticle?.language === 'bn' ? initialArticle.shoulder ?? '' : '')
  );
  const [excerptBn, setExcerptBn] = useState(
    initialArticle?.excerpt_bn ??
      (initialArticle?.language === 'bn' ? initialArticle.excerpt : '')
  );
  const [contentBn, setContentBn] = useState(
    initialArticle?.content_bn ??
      (initialArticle?.language === 'bn' ? initialArticle.content : '<p></p>')
  );
  const [captionBn, setCaptionBn] = useState(
    initialArticle?.cover_image_caption_bn ??
      (initialArticle?.language === 'bn'
        ? initialArticle.cover_image_caption ?? ''
        : '')
  );
  const [authorBn, setAuthorBn] = useState(
    initialArticle?.author_name_bn ??
      (initialArticle?.language === 'bn'
        ? initialArticle.author_name
        : 'নিজস্ব প্রতিবেদক')
  );

  // English version fields
  const [titleEn, setTitleEn] = useState(
    initialArticle?.title_en ??
      (initialArticle?.language === 'en' ? initialArticle.title : '')
  );
  const [shoulderEn, setShoulderEn] = useState(
    initialArticle?.shoulder_en ??
      (initialArticle?.language === 'en' ? initialArticle.shoulder ?? '' : '')
  );
  const [excerptEn, setExcerptEn] = useState(
    initialArticle?.excerpt_en ??
      (initialArticle?.language === 'en' ? initialArticle.excerpt : '')
  );
  const [contentEn, setContentEn] = useState(
    initialArticle?.content_en ??
      (initialArticle?.language === 'en' ? initialArticle.content : '<p></p>')
  );
  const [captionEn, setCaptionEn] = useState(
    initialArticle?.cover_image_caption_en ??
      (initialArticle?.language === 'en'
        ? initialArticle.cover_image_caption ?? ''
        : '')
  );
  const [authorEn, setAuthorEn] = useState(
    initialArticle?.author_name_en ??
      (initialArticle?.language === 'en'
        ? initialArticle.author_name
        : 'Staff Correspondent')
  );

  // Shared story fields
  const [slug, setSlug] = useState(initialArticle?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [coverImageUrl, setCoverImageUrl] = useState(
    initialArticle?.cover_image_url ?? ''
  );
  const [categoryId, setCategoryId] = useState(
    initialArticle?.category_id ?? categories[0]?.id ?? ''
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

  const currentTitle = activeTab === 'bn' ? titleBn : titleEn;
  const currentShoulder = activeTab === 'bn' ? shoulderBn : shoulderEn;
  const currentExcerpt = activeTab === 'bn' ? excerptBn : excerptEn;
  const currentCaption = activeTab === 'bn' ? captionBn : captionEn;
  const currentAuthor = activeTab === 'bn' ? authorBn : authorEn;

  const handleTitleChange = (val: string) => {
    if (activeTab === 'bn') setTitleBn(val);
    else setTitleEn(val);

    if (!slugTouched) {
      const source = activeTab === 'en' ? val : titleEn || val;
      setSlug(generateSlug(source));
    }
  };

  const handleRegenerateSlug = () => {
    setSlug(generateSlug(titleEn || titleBn, true));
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

    const primaryLang: ArticleLanguage = titleEn.trim() ? 'en' : 'bn';
    const primaryTitle = (titleEn.trim() || titleBn.trim());
    const primaryExcerpt = (excerptEn.trim() || excerptBn.trim());
    const primaryContent =
      (contentEn && contentEn !== '<p></p>' ? contentEn : contentBn) || '<p></p>';
    const primaryShoulder = shoulderEn.trim() || shoulderBn.trim() || null;
    const primaryCaption = captionEn.trim() || captionBn.trim() || null;
    const primaryAuthor =
      authorEn.trim() || authorBn.trim() || 'Staff Correspondent';

    const candidate = {
      title: primaryTitle,
      slug: slug.trim() || generateSlug(primaryTitle, true),
      language: primaryLang,
      shoulder: primaryShoulder,
      excerpt: primaryExcerpt,
      content: primaryContent,
      cover_image_url: coverImageUrl.trim() || null,
      cover_image_caption: primaryCaption,
      category_id: categoryId || null,
      author_name: primaryAuthor,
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
      const bilingualPayload = {
        ...result.data,
        title_bn: titleBn.trim() || null,
        title_en: titleEn.trim() || null,
        shoulder_bn: shoulderBn.trim() || null,
        shoulder_en: shoulderEn.trim() || null,
        excerpt_bn: excerptBn.trim() || null,
        excerpt_en: excerptEn.trim() || null,
        content_bn: contentBn && contentBn !== '<p></p>' ? contentBn : null,
        content_en: contentEn && contentEn !== '<p></p>' ? contentEn : null,
        cover_image_caption_bn: captionBn.trim() || null,
        cover_image_caption_en: captionEn.trim() || null,
        author_name_bn: authorBn.trim() || null,
        author_name_en: authorEn.trim() || null,
        published_at:
          targetStatus === 'published'
            ? initialArticle?.published_at || new Date().toISOString()
            : initialArticle?.published_at || null,
      };

      if (isEdit && initialArticle) {
        const { error: updateErr } = await supabase
          .from('articles')
          .update(bilingualPayload)
          .eq('id', initialArticle.id);

        if (updateErr) {
          setError(updateErr.message);
          return;
        }
      } else {
        const { error: insertErr } = await supabase
          .from('articles')
          .insert(bilingualPayload);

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
            className="tt-btn-icon"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-ui-meta text-xl font-bold text-[var(--tt-primary)]">
              {isEdit ? 'Edit News Article' : 'Publish New Article'}
            </h1>
            <p className="font-ui-meta text-xs text-[var(--tt-text-muted)]">
              Write both Bangla &amp; English versions for the same story
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('draft')}
            className="tt-btn tt-btn-secondary"
          >
            <Save className="h-4 w-4" />
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit('published')}
            className="tt-btn tt-btn-primary"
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
        {/* Left 8 Cols: Bilingual Editorial Content */}
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-2xs">
            {/* Bilingual Version Tabs */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--tt-border)] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--tt-text-muted)]">
                  Language Version
                </p>
                <p className="text-xs text-[var(--tt-text-muted)]">
                  Switch tabs to enter both Bangla and English versions of this story.
                </p>
              </div>
              <div className="inline-flex rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('en')}
                  className={`min-h-[36px] rounded px-3 text-xs font-semibold transition ${
                    activeTab === 'en'
                      ? 'bg-[#D62027] text-white'
                      : 'text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]'
                  }`}
                >
                  English {titleEn.trim() ? '✓' : ''}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bn')}
                  className={`min-h-[36px] rounded px-3 text-xs font-semibold transition ${
                    activeTab === 'bn'
                      ? 'bg-[#D62027] text-white'
                      : 'text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]'
                  }`}
                >
                  বাংলা (Bangla) {titleBn.trim() ? '✓' : ''}
                </button>
              </div>
            </div>

            {/* Shoulder Kicker */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Shoulder / Kicker ({activeTab === 'bn' ? 'Bangla' : 'English'})
              </label>
              <input
                type="text"
                value={currentShoulder}
                onChange={(e) =>
                  activeTab === 'bn'
                    ? setShoulderBn(e.target.value)
                    : setShoulderEn(e.target.value)
                }
                placeholder={
                  activeTab === 'bn'
                    ? 'যেমন: বিশেষ প্রতিবেদন বা রাজধানীর গণপরিবহন'
                    : 'e.g. Special Report or Urban Transit'
                }
                className="font-editorial mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 py-2 text-sm font-semibold text-[var(--tt-accent-text)] placeholder:font-normal placeholder:text-[var(--tt-text-muted)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            {/* Headline */}
            <div className="mb-4">
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Headline ({activeTab === 'bn' ? 'Bangla' : 'English'}) *
              </label>
              <input
                type="text"
                value={currentTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder={
                  activeTab === 'bn'
                    ? 'সংবাদের বাংলা শিরোনাম লিখুন...'
                    : 'Enter English news headline...'
                }
                className="font-editorial bn-headline mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 py-2.5 text-xl font-bold text-[var(--tt-primary)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            {/* Slug (shared URL for both versions) */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[var(--tt-text-muted)]">
                  Shared URL Slug *
                </label>
                <button
                  type="button"
                  onClick={handleRegenerateSlug}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tt-accent-text)] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" />
                  Auto-generate
                </button>
              </div>
              <div className="mt-1.5 flex items-center rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] px-3">
                <span className="text-xs text-[var(--tt-text-muted)]">/news/</span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase());
                  }}
                  placeholder="article-url-slug"
                  className="w-full bg-transparent px-1.5 py-2 text-xs text-[var(--tt-text)] focus:outline-none"
                />
              </div>
            </div>

            {/* Excerpt */}
            <div className="mb-5">
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Summary / Excerpt ({activeTab === 'bn' ? 'Bangla' : 'English'}) *
              </label>
              <textarea
                rows={3}
                value={currentExcerpt}
                onChange={(e) =>
                  activeTab === 'bn'
                    ? setExcerptBn(e.target.value)
                    : setExcerptEn(e.target.value)
                }
                placeholder={
                  activeTab === 'bn'
                    ? 'সংবাদের বাংলা সারসংক্ষেপ লিখুন...'
                    : 'Write a concise English summary...'
                }
                className="font-editorial bn-body mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 py-2.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            {/* Rich Text Body (separate keyed instances so both languages stay intact) */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--tt-text-muted)]">
                Full Article Body ({activeTab === 'bn' ? 'Bangla' : 'English'}) *
              </label>
              {activeTab === 'bn' ? (
                <RichTextEditor
                  key="editor-bn"
                  value={contentBn}
                  onChange={setContentBn}
                  language="bn"
                />
              ) : (
                <RichTextEditor
                  key="editor-en"
                  value={contentEn}
                  onChange={setContentEn}
                  language="en"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Cover Image, Metadata & Editorial Placement */}
        <div className="space-y-5 lg:col-span-4">
          {/* Direct Cover Image Upload */}
          <div className="rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-2xs">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--tt-text-muted)]">
              <ImageIcon className="h-4 w-4 text-[var(--tt-accent-text)]" />
              Cover Image
            </h2>

            {coverImageUrl ? (
              <div className="relative overflow-hidden rounded-md border border-[var(--tt-border)]">
                <img
                  src={coverImageUrl}
                  alt="Cover preview"
                  className="aspect-video w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverImageUrl('')}
                  title="Remove image"
                  className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#D62027]"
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
                    ? 'border-[#D62027] bg-red-50/40 dark:bg-red-950/20'
                    : 'border-[var(--tt-border)] bg-[var(--tt-surface-muted)] hover:border-[#D62027]'
                }`}
              >
                {uploadingCover ? (
                  <Loader2 className="h-7 w-7 animate-spin text-[#D62027]" />
                ) : (
                  <UploadCloud className="h-7 w-7 text-[var(--tt-text-muted)]" />
                )}
                <p className="mt-2 text-xs font-semibold text-[var(--tt-primary)]">
                  {uploadingCover
                    ? 'Uploading to news-images...'
                    : 'Click or drag & drop cover image'}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--tt-text-muted)]">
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
                <label className="block text-[11px] font-semibold text-[var(--tt-text-muted)]">
                  Or paste image URL
                </label>
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="mt-1 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-1.5 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--tt-text-muted)]">
                  Image Caption ({activeTab === 'bn' ? 'Bangla' : 'English'})
                </label>
                <input
                  type="text"
                  value={currentCaption}
                  onChange={(e) =>
                    activeTab === 'bn'
                      ? setCaptionBn(e.target.value)
                      : setCaptionEn(e.target.value)
                  }
                  placeholder={
                    activeTab === 'bn'
                      ? 'ছবির ক্যাপশন লিখুন...'
                      : 'Photo caption...'
                  }
                  className="font-editorial mt-1 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-1.5 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Classification & Reporter */}
          <div className="space-y-4 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-2xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--tt-text-muted)]">
              Classification &amp; Desk
            </h2>

            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Category
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name_en} — {cat.name_bn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Reporter / Desk ({activeTab === 'bn' ? 'Bangla' : 'English'}) *
              </label>
              <input
                type="text"
                value={currentAuthor}
                onChange={(e) =>
                  activeTab === 'bn'
                    ? setAuthorBn(e.target.value)
                    : setAuthorEn(e.target.value)
                }
                placeholder={
                  activeTab === 'bn' ? 'নিজস্ব প্রতিবেদক' : 'Staff Correspondent'
                }
                className="font-editorial mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Dhaka, Metro Rail, ঢাকা, মেট্রোরেল"
                className="font-editorial mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-2 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                YouTube Video URL (optional)
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="mt-1.5 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 py-2 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>
          </div>

          {/* Placement Toggles */}
          <div className="space-y-3 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-2xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--tt-text-muted)]">
              Homepage Placement
            </h2>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-[var(--tt-border)] px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-[var(--tt-primary)]">
                  Lead Story
                </p>
                <p className="text-[11px] text-[var(--tt-text-muted)]">
                  Pin as the main hero story
                </p>
              </div>
              <input
                type="checkbox"
                checked={isLead}
                onChange={(e) => setIsLead(e.target.checked)}
                className="h-4 w-4 accent-[#D62027]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-[var(--tt-border)] px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-[var(--tt-primary)]">
                  Featured / Sub-Lead
                </p>
                <p className="text-[11px] text-[var(--tt-text-muted)]">
                  Show in hero sub-lead grid
                </p>
              </div>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 accent-[#D62027]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-md border border-[var(--tt-border)] px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-[var(--tt-accent-text)]">
                  Breaking News Ticker
                </p>
                <p className="text-[11px] text-[var(--tt-text-muted)]">
                  Scroll in breaking marquee
                </p>
              </div>
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="h-4 w-4 accent-[#D62027]"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
