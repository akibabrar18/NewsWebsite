'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Code2,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  Megaphone,
  Plus,
  Save,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import type { Ad, AdPlacement, AdType } from '@/types/news';
import { createClient } from '@/lib/supabase/client';
import { adSchema } from '@/lib/validation';

interface AdsManagerClientProps {
  initialAds: Ad[];
  tableMissing?: boolean;
}

const PLACEMENTS: Array<{ value: AdPlacement; label: string; size: string }> = [
  {
    value: 'header_leaderboard',
    label: 'Homepage Top Leaderboard',
    size: '970×90 or 728×90',
  },
  {
    value: 'home_mid_banner',
    label: 'Homepage Mid-Page Banner',
    size: '970×90 or 728×90',
  },
  {
    value: 'sidebar_top',
    label: 'Sidebar Top Rectangle',
    size: '300×250',
  },
  {
    value: 'sidebar_mid',
    label: 'Sidebar Mid Rectangle',
    size: '300×250',
  },
  {
    value: 'article_top',
    label: 'Article Page Top Banner',
    size: '728×90',
  },
  {
    value: 'article_inline',
    label: 'Inside Article Body',
    size: '728×90 or 336×280',
  },
];

function getPlacementMeta(placement: AdPlacement) {
  return (
    PLACEMENTS.find((p) => p.value === placement) ?? {
      value: placement,
      label: placement,
      size: '',
    }
  );
}

export function AdsManagerClient({
  initialAds,
  tableMissing = false,
}: AdsManagerClientProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ads, setAds] = useState<Ad[]>(initialAds);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [placement, setPlacement] = useState<AdPlacement>('header_leaderboard');
  const [adType, setAdType] = useState<AdType>('image');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [htmlCode, setHtmlCode] = useState('');
  const [altText, setAltText] = useState('');
  const [priority, setPriority] = useState(10);
  const [isActive, setIsActive] = useState(true);
  const [startsAt, setStartsAt] = useState('');
  const [endsAt, setEndsAt] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setPlacement('header_leaderboard');
    setAdType('image');
    setImageUrl('');
    setTargetUrl('');
    setHtmlCode('');
    setAltText('');
    setPriority(10);
    setIsActive(true);
    setStartsAt('');
    setEndsAt('');
    setError(null);
  };

  const startEdit = (ad: Ad) => {
    setEditingId(ad.id);
    setTitle(ad.title);
    setPlacement(ad.placement);
    setAdType(ad.ad_type);
    setImageUrl(ad.image_url ?? '');
    setTargetUrl(ad.target_url ?? '');
    setHtmlCode(ad.html_code ?? '');
    setAltText(ad.alt_text ?? '');
    setPriority(ad.priority);
    setIsActive(ad.is_active);
    setStartsAt(ad.starts_at ? ad.starts_at.slice(0, 16) : '');
    setEndsAt(ad.ends_at ? ad.ends_at.slice(0, 16) : '');
    setError(null);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
      const path = `ads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('news-images')
        .upload(path, file, { cacheControl: '3600', upsert: false });

      if (uploadErr) {
        setError(`Banner upload failed: ${uploadErr.message}`);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('news-images').getPublicUrl(path);

      setImageUrl(publicUrl);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = adSchema.safeParse({
      title,
      placement,
      ad_type: adType,
      image_url: imageUrl.trim() || null,
      target_url: targetUrl.trim() || null,
      html_code: htmlCode.trim() || null,
      alt_text: altText.trim() || null,
      is_active: isActive,
      priority,
      starts_at: startsAt ? new Date(startsAt).toISOString() : null,
      ends_at: endsAt ? new Date(endsAt).toISOString() : null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    if (adType === 'image' && !parsed.data.image_url) {
      setError('Upload a banner image or provide an image URL.');
      return;
    }

    if (adType === 'html' && !parsed.data.html_code) {
      setError('Provide HTML / AdSense embed code.');
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      if (editingId) {
        const { data, error: err } = await supabase
          .from('ads')
          .update(parsed.data)
          .eq('id', editingId)
          .select('*')
          .single();

        if (err) {
          setError(err.message);
          return;
        }
        setAds((prev) =>
          prev.map((a) => (a.id === editingId ? (data as Ad) : a))
        );
      } else {
        const { data, error: err } = await supabase
          .from('ads')
          .insert(parsed.data)
          .select('*')
          .single();

        if (err) {
          setError(err.message);
          return;
        }
        setAds((prev) => [data as Ad, ...prev]);
      }

      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (ad: Ad) => {
    const supabase = createClient();
    const next = !ad.is_active;
    const { error: err } = await supabase
      .from('ads')
      .update({ is_active: next })
      .eq('id', ad.id);

    if (err) {
      alert(err.message);
      return;
    }

    setAds((prev) =>
      prev.map((a) => (a.id === ad.id ? { ...a, is_active: next } : a))
    );
  };

  const handleDelete = async (ad: Ad) => {
    if (!window.confirm(`Delete ad campaign "${ad.title}"?`)) return;
    const supabase = createClient();
    const { error: err } = await supabase.from('ads').delete().eq('id', ad.id);
    if (err) {
      alert(err.message);
      return;
    }
    setAds((prev) => prev.filter((a) => a.id !== ad.id));
  };

  if (tableMissing) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
        <div className="flex items-center gap-2 font-bold">
          <Megaphone className="h-5 w-5" />
          <span>Run Ads Table Migration Once in Supabase</span>
        </div>
        <p className="mt-2">
          The <code>public.ads</code> table is not created in your Supabase
          database yet. Open your <strong>Supabase SQL Editor</strong> and run{' '}
          <code>supabase/migration_ads_and_bilingual.sql</code>, then refresh
          this page to manage all Dhaka Mail–style ad slots, banner uploads,
          schedules, and click/impression analytics.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui-meta text-2xl font-bold text-[var(--tt-primary)]">
          Ads Manager
        </h1>
        <p className="font-ui-meta mt-1 text-xs text-[var(--tt-text-muted)]">
          Manage leaderboard banners, sidebar rectangles, and in-article ads
          with live impressions, clicks, and CTR tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Campaign Form (5 cols) */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-5 shadow-2xs lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--tt-primary)]">
              {editingId ? 'Edit Ad Campaign' : 'Create Ad Campaign'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded bg-red-50 p-2.5 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
              Campaign Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q1 Header Leaderboard Sponsor"
              className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
              Ad Placement *
            </label>
            <select
              value={placement}
              onChange={(e) => setPlacement(e.target.value as AdPlacement)}
              className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
            >
              {PLACEMENTS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label} ({p.size})
                </option>
              ))}
            </select>
          </div>

          {/* Ad Type Switch */}
          <div>
            <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
              Creative Type
            </label>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAdType('image')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border text-xs font-semibold transition ${
                  adType === 'image'
                    ? 'border-[#D62027] bg-[#D62027] text-white'
                    : 'border-[var(--tt-border)] bg-[var(--tt-surface-muted)] text-[var(--tt-primary)]'
                }`}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Image Banner
              </button>
              <button
                type="button"
                onClick={() => setAdType('html')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border text-xs font-semibold transition ${
                  adType === 'html'
                    ? 'border-[#D62027] bg-[#D62027] text-white'
                    : 'border-[var(--tt-border)] bg-[var(--tt-surface-muted)] text-[var(--tt-primary)]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                HTML / AdSense
              </button>
            </div>
          </div>

          {adType === 'image' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                  Banner Image *
                </label>
                {imageUrl && (
                  <div className="relative mt-1.5 overflow-hidden rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-2">
                    <img
                      src={imageUrl}
                      alt="Ad preview"
                      className="mx-auto max-h-32 object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-white hover:bg-[#D62027]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="mt-2 flex gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload"
                    className="h-[44px] flex-1 rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="tt-btn tt-btn-secondary shrink-0 px-3"
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UploadCloud className="h-4 w-4" />
                    )}
                    Upload
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                  Click-Through URL
                </label>
                <input
                  type="url"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="https://advertiser-website.com"
                  className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                  Alt Text
                </label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Sponsor banner description"
                  className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                HTML / Ad Network Code *
              </label>
              <textarea
                rows={5}
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                placeholder="<ins class='adsbygoogle' ...></ins>"
                className="mt-1 w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] p-3 font-mono text-xs text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Start Date (optional)
              </label>
              <input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-2 text-xs text-[var(--tt-text)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                End Date (optional)
              </label>
              <input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
                className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-2 text-xs text-[var(--tt-text)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--tt-text-muted)]">
                Priority (higher wins)
              </label>
              <input
                type="number"
                min={0}
                max={999}
                value={priority}
                onChange={(e) => setPriority(Number(e.target.value))}
                className="mt-1 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-sm text-[var(--tt-text)]"
              />
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--tt-primary)]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#D62027]"
                />
                Campaign Active
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="tt-btn tt-btn-primary w-full"
          >
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Ad Campaign'
                : 'Create Ad Campaign'}
          </button>
        </form>

        {/* Active & Scheduled Ads Table (7 cols) */}
        <div className="overflow-hidden rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--tt-border)] bg-[var(--tt-surface-muted)] text-xs uppercase text-[var(--tt-text-muted)]">
                <tr>
                  <th className="px-4 py-3">Campaign</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Impr.</th>
                  <th className="px-3 py-3 text-right">Clicks</th>
                  <th className="px-3 py-3 text-right">CTR</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--tt-border)]">
                {ads.map((ad) => {
                  const meta = getPlacementMeta(ad.placement);
                  const ctr =
                    ad.impressions > 0
                      ? ((ad.clicks / ad.impressions) * 100).toFixed(1)
                      : '0.0';

                  return (
                    <tr
                      key={ad.id}
                      className="hover:bg-[var(--tt-surface-muted)]/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[var(--tt-primary)]">
                          {ad.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--tt-text-muted)]">
                          {meta.label} • {ad.ad_type.toUpperCase()} • P{ad.priority}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => toggleActive(ad)}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                            ad.is_active
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300'
                          }`}
                        >
                          {ad.is_active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="px-3 py-3 text-right text-xs text-[var(--tt-text-muted)]">
                        {ad.impressions.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right text-xs text-[var(--tt-text-muted)]">
                        {ad.clicks.toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-right text-xs font-semibold text-[var(--tt-primary)]">
                        {ctr}%
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {ad.target_url && (
                            <a
                              href={ad.target_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open target URL"
                              className="rounded border border-[var(--tt-border)] p-1.5 text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => startEdit(ad)}
                            title="Edit"
                            className="rounded border border-[var(--tt-border)] p-1.5 text-[var(--tt-text-muted)] hover:border-[#D62027] hover:text-[#D62027]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ad)}
                            title="Delete"
                            className="rounded border border-[var(--tt-border)] p-1.5 text-[var(--tt-text-muted)] hover:border-[#D62027] hover:text-[#D62027]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {ads.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-[var(--tt-text-muted)]"
                    >
                      No ad campaigns yet. Create your first banner or AdSense
                      slot on the left.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
