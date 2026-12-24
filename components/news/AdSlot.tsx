'use client';

import { useEffect, useRef } from 'react';
import type { Ad, LanguageFilter } from '@/types/news';
import { getUIStrings } from '@/lib/i18n';

interface AdSlotProps {
  ad?: Ad | null;
  lang: LanguageFilter;
  variant?: 'leaderboard' | 'rectangle' | 'inline';
  className?: string;
}

export function AdSlot({
  ad,
  lang,
  variant = 'leaderboard',
  className = '',
}: AdSlotProps) {
  const trackedRef = useRef(false);
  const ui = getUIStrings(lang);

  useEffect(() => {
    if (!ad || trackedRef.current) return;
    trackedRef.current = true;
    const timer = setTimeout(() => {
      fetch('/api/ads/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ad.id, type: 'impression' }),
      }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [ad]);

  if (!ad) return null;

  const handleClick = () => {
    fetch('/api/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: ad.id, type: 'click' }),
      keepalive: true,
    }).catch(() => {});
  };

  const sizeClass =
    variant === 'rectangle'
      ? 'max-w-[336px] mx-auto'
      : variant === 'inline'
        ? 'max-w-[728px] mx-auto'
        : 'max-w-[970px] mx-auto';

  return (
    <aside
      aria-label={ui.advertisement}
      className={`w-full ${sizeClass} ${className}`}
    >
      <div className="overflow-hidden rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-2">
        <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-widest text-[var(--tt-text-muted)]">
          {ui.advertisement}
        </p>

        {ad.ad_type === 'html' && ad.html_code ? (
          <div
            className="flex min-h-[90px] items-center justify-center overflow-hidden"
            dangerouslySetInnerHTML={{ __html: ad.html_code }}
          />
        ) : ad.image_url ? (
          ad.target_url ? (
            <a
              href={ad.target_url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={handleClick}
              className="block overflow-hidden rounded-sm"
            >
              <img
                src={ad.image_url}
                alt={ad.alt_text || ad.title}
                loading="lazy"
                className="mx-auto max-h-[280px] w-full object-contain"
              />
            </a>
          ) : (
            <img
              src={ad.image_url}
              alt={ad.alt_text || ad.title}
              loading="lazy"
              className="mx-auto max-h-[280px] w-full rounded-sm object-contain"
            />
          )
        ) : null}
      </div>
    </aside>
  );
}
