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
    // Increment article view count once per page load
    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    }).catch(() => {
      // Ignore view counter errors silently
    });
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
      {/* Reader Toolbar: Font Size + Social Share */}
      <div className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-neutral-200 py-3 dark:border-neutral-800">
        <div className="flex items-center gap-2">
          <span className="font-ui-meta text-xs font-medium text-neutral-500 dark:text-neutral-400">
            {language === 'en' ? 'Text size:' : 'ফন্ট সাইজ:'}
          </span>
          <button
            type="button"
            onClick={() => setSizeIndex((i) => Math.max(0, i - 1))}
            disabled={sizeIndex === 0}
            className="font-ui-meta rounded border border-neutral-300 px-2.5 py-1 text-xs font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() =>
              setSizeIndex((i) => Math.min(FONT_SIZES.length - 1, i + 1))
            }
            disabled={sizeIndex === FONT_SIZES.length - 1}
            className="font-ui-meta rounded border border-neutral-300 px-2.5 py-1 text-xs font-bold text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            A+
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{ui.shareLabel}:</span>
          </span>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui-meta rounded bg-[#1877F2] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Facebook
          </a>
          <a
            href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui-meta rounded bg-neutral-900 px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90 dark:bg-neutral-700"
          >
            X
          </a>
          <a
            href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui-meta rounded bg-[#25D366] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
          >
            WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-green-600" />
                <span>{ui.copied}</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>{ui.copyLink}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Article Prose */}
      <div
        className={`prose prose-neutral max-w-none dark:prose-invert prose-headings:font-bold prose-headings:leading-[1.45] prose-p:leading-[1.85] prose-blockquote:border-l-red-600 prose-blockquote:bg-neutral-100/70 prose-blockquote:py-2 prose-blockquote:px-4 dark:prose-blockquote:bg-neutral-900/70 prose-a:text-red-600 font-editorial ${FONT_SIZES[sizeIndex]}`}
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />

      {/* Optional YouTube Multimedia Embed */}
      {embedUrl && (
        <div className="mt-8 overflow-hidden rounded-sm border border-neutral-200 bg-black dark:border-neutral-800">
          <div className="aspect-video w-full">
            <iframe
              src={embedUrl}
              title={title}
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
