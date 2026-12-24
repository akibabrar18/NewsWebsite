'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import type { ArticleLanguage } from '@/types/news';
import { getUIStrings } from '@/lib/i18n';
import { getYouTubeEmbedUrl } from '@/lib/utils';

interface ArticleReaderBodyProps {
  slug: string;
  title: string;
  contentHtml: string;
  videoUrl: string | null;
  language: ArticleLanguage;
}

const FONT_SIZES = [
  'text-base sm:text-[17px]',
  'text-lg sm:text-[19px]',
  'text-xl sm:text-[21px]',
  'text-[22px] sm:text-2xl',
];

export function ArticleReaderBody({
  slug,
  title,
  contentHtml,
  videoUrl,
  language,
}: ArticleReaderBodyProps) {
  const [sizeIndex, setSizeIndex] = useState(1);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const ui = getUIStrings(language);
  const embedUrl = getYouTubeEmbedUrl(videoUrl);

  useEffect(() => {
    setShareUrl(window.location.href);
    const timer = setTimeout(() => {
      fetch('/api/views', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [slug]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl || window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div>
      {/* Reader Toolbar: Font Size + Social Share (all >=44px touch targets) */}
      <div className="my-6 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--tt-border)] py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[var(--tt-text-muted)]">
            {language === 'en' ? 'Text size:' : 'ফন্ট সাইজ:'}
          </span>
          <button
            type="button"
            onClick={() => setSizeIndex((i) => Math.max(0, i - 1))}
            disabled={sizeIndex === 0}
            aria-label="Decrease text size"
            className="tt-btn tt-btn-secondary min-w-[44px] px-3"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() =>
              setSizeIndex((i) => Math.min(FONT_SIZES.length - 1, i + 1))
            }
            disabled={sizeIndex === FONT_SIZES.length - 1}
            aria-label="Increase text size"
            className="tt-btn tt-btn-secondary min-w-[44px] px-3"
          >
            A+
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-[var(--tt-text-muted)]">
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ui.shareLabel}:</span>
          </span>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tt-btn bg-[#1877F2] text-white hover:opacity-90"
          >
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tt-btn bg-[#050D1D] text-white hover:opacity-90 dark:bg-white/15"
          >
            X
          </a>
          <a
            href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tt-btn bg-[#15803D] text-white hover:opacity-90"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="tt-btn tt-btn-secondary"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>{ui.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>{ui.copyLink}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Article Prose */}
      <div
        className={`prose prose-neutral max-w-none dark:prose-invert prose-headings:font-bold prose-headings:leading-[1.42] prose-p:leading-[1.82] prose-blockquote:border-l-[#D62027] prose-blockquote:bg-[var(--tt-surface-muted)] prose-blockquote:py-2 prose-blockquote:px-4 prose-a:text-[var(--tt-accent-text)] font-editorial ${FONT_SIZES[sizeIndex]}`}
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />

      {/* Optional YouTube Multimedia Embed */}
      {embedUrl && (
        <div className="mt-8 overflow-hidden rounded-md border border-[var(--tt-border)] bg-black">
          <div className="aspect-video w-full">
            <iframe
              src={embedUrl}
              title={title}
              loading="lazy"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
}
