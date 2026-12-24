import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Play, Video } from 'lucide-react';
import type { ArticleWithCategory, Category, LanguageFilter } from '@/types/news';
import type { AdsByPlacement } from '@/lib/queries';
import { getCategoryName, getUIStrings } from '@/lib/i18n';
import { formatRelativeTime, getYouTubeThumbnailUrl } from '@/lib/utils';
import { NewsCard } from './NewsCard';
import { AdSlot } from './AdSlot';

interface CategorySectionItem {
  category: Category;
  articles: ArticleWithCategory[];
}

interface CategorySectionsProps {
  sections: CategorySectionItem[];
  multimediaArticles: ArticleWithCategory[];
  lang: LanguageFilter;
  ads?: AdsByPlacement;
}

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=75';

const DIVISIONS = [
  { bn: 'ঢাকা', en: 'Dhaka' },
  { bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { bn: 'সিলেট', en: 'Sylhet' },
  { bn: 'রাজশাহী', en: 'Rajshahi' },
  { bn: 'খুলনা', en: 'Khulna' },
  { bn: 'বরিশাল', en: 'Barishal' },
  { bn: 'রংপুর', en: 'Rangpur' },
  { bn: 'ময়মনসিংহ', en: 'Mymensingh' },
];

function SectionHeader({
  category,
  lang,
}: {
  category: Category;
  lang: LanguageFilter;
}) {
  const ui = getUIStrings(lang);
  return (
    <div className="mb-5 flex items-center justify-between border-b-2 border-[var(--tt-primary)] pb-2 text-[var(--tt-primary)]">
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 bg-[#D62027]" />
        <h2 className="bn-headline text-xl font-bold sm:text-2xl">
          {getCategoryName(category, lang)}
        </h2>
      </div>

      <Link
        href={`/category/${category.slug}?lang=${lang}`}
        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[var(--tt-primary)] transition-colors duration-150 hover:text-[var(--tt-accent-text)]"
      >
        <span>{ui.viewAll}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}

export function MultimediaStrip({
  articles,
  lang,
}: {
  articles: ArticleWithCategory[];
  lang: LanguageFilter;
}) {
  if (articles.length === 0) return null;
  const ui = getUIStrings(lang);

  return (
    <section className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[var(--tt-primary)] pb-3">
        <div>
          <div className="flex items-center gap-2 text-[var(--tt-accent-text)]">
            <Video className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest">
              MULTIMEDIA
            </span>
          </div>
          <h2 className="bn-headline mt-1 text-xl font-bold text-[var(--tt-primary)] sm:text-2xl">
            {ui.multimediaTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--tt-text-muted)]">
            {ui.multimediaSubtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => {
          const thumb =
            article.cover_image_url ||
            getYouTubeThumbnailUrl(article.video_url) ||
            FALLBACK_IMG;
          return (
            <Link
              key={article.id}
              href={`/news/${article.slug}?lang=${lang}`}
              className="group block overflow-hidden rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] transition-colors duration-150 hover:border-[#D62027]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[var(--tt-surface-muted)]">
                <Image
                  src={thumb}
                  alt={article.title}
                  fill
                  loading="lazy"
                  quality={72}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                  className="object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#050D1D]/25 transition-colors duration-150 group-hover:bg-[#050D1D]/15">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D62027] text-white shadow-lg transition-transform duration-150 group-hover:scale-105">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                </div>
              </div>
              <div className="p-4">
                {article.shoulder && (
                  <p className="text-xs font-semibold text-[var(--tt-accent-text)]">
                    {article.shoulder}
                  </p>
                )}
                <h3 className="bn-headline mt-1 line-clamp-2 text-base font-bold text-[var(--tt-primary)] transition-colors duration-150 group-hover:text-[var(--tt-accent-text)]">
                  {article.title}
                </h3>
                <p className="mt-2 text-xs text-[var(--tt-text-muted)]">
                  {formatRelativeTime(
                    article.published_at || article.created_at,
                    lang
                  )}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function CategorySections({
  sections,
  multimediaArticles,
  lang,
  ads,
}: CategorySectionsProps) {
  const bySlug = new Map(sections.map((s) => [s.category.slug, s]));
  const rendered = new Set<string>();

  const national = bySlug.get('national');
  const politics = bySlug.get('politics');
  const country = bySlug.get('country');
  const economy = bySlug.get('economy');
  const international = bySlug.get('international');
  const sports = bySlug.get('sports');
  const entertainment = bySlug.get('entertainment');
  const trio = [
    bySlug.get('tech'),
    bySlug.get('education'),
    bySlug.get('opinion'),
  ].filter(Boolean) as CategorySectionItem[];

  [national, politics, country, economy, international, sports, entertainment, ...trio].forEach(
    (s) => {
      if (s) rendered.add(s.category.slug);
    }
  );

  const remaining = sections.filter((s) => !rendered.has(s.category.slug));

  return (
    <div className="mt-10 space-y-10">
      {/* 1. National & Politics — Classic Dhaka Mail 5-col feature + 7-col 2x2 grid */}
      {[national, politics].filter(Boolean).map((item) => {
        const sec = item!;
        const [lead, ...rest] = sec.articles;
        return (
          <section
            key={sec.category.id}
            className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6"
          >
            <SectionHeader category={sec.category} lang={lang} />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {lead && (
                <div className="lg:col-span-5">
                  <NewsCard
                    article={lead}
                    lang={lang}
                    variant="sublead"
                    showExcerpt
                  />
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {rest.length > 0 ? (
                  rest.slice(0, 4).map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      lang={lang}
                      variant="grid"
                    />
                  ))
                ) : (
                  <div className="sm:col-span-2 rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-5 text-sm text-[var(--tt-text-muted)]">
                    {lead?.excerpt}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* Between-section Leaderboard Ad Slot (Dhaka Mail mid-page ad cadence) */}
      <AdSlot ad={ads?.home_mid_banner} lang={lang} variant="leaderboard" />

      {/* 2. Country / সারাদেশ — Dhaka Mail signature Division Filter Pills + Grid */}
      {country && (
        <section className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6">
          <SectionHeader category={country.category} lang={lang} />

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--tt-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[#D62027]" />
              {lang === 'bn' ? 'বিভাগ অনুযায়ী:' : 'By Division:'}
            </span>
            {DIVISIONS.map((div) => {
              const label = lang === 'bn' ? div.bn : div.en;
              return (
                <Link
                  key={div.en}
                  href={`/search?q=${encodeURIComponent(label)}&lang=${lang}`}
                  className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] px-3 text-xs font-semibold text-[var(--tt-primary)] transition-colors duration-150 hover:border-[#D62027] hover:text-[var(--tt-accent-text)]"
                >
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {country.articles.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                lang={lang}
                variant="grid"
                showExcerpt
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Economy + International — Dhaka Mail 2-Column Paired Editorial Blocks */}
      {(economy || international) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[economy, international].filter(Boolean).map((item) => {
            const sec = item!;
            const [top, ...rest] = sec.articles;
            return (
              <section
                key={sec.category.id}
                className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6"
              >
                <SectionHeader category={sec.category} lang={lang} />
                {top && (
                  <div className="mb-4 border-b border-[var(--tt-border)] pb-4">
                    <NewsCard
                      article={top}
                      lang={lang}
                      variant="sublead"
                      showExcerpt
                    />
                  </div>
                )}
                <div>
                  {rest.slice(0, 3).map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      lang={lang}
                      variant="horizontal"
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 4. Multimedia & Video Strip */}
      <MultimediaStrip articles={multimediaArticles} lang={lang} />

      {/* 5. Sports & Entertainment — Clean 4-column editorial grids */}
      {[sports, entertainment].filter(Boolean).map((item) => {
        const sec = item!;
        return (
          <section
            key={sec.category.id}
            className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6"
          >
            <SectionHeader category={sec.category} lang={lang} />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {sec.articles.slice(0, 4).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  lang={lang}
                  variant="grid"
                  showExcerpt
                />
              ))}
            </div>
          </section>
        );
      })}

      {/* 6. Tech / Education / Opinion — Dhaka Mail 3-Column Newspaper Strip */}
      {trio.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {trio.map((sec) => {
            const [top, ...rest] = sec.articles;
            return (
              <section
                key={sec.category.id}
                className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-5"
              >
                <SectionHeader category={sec.category} lang={lang} />
                {top && (
                  <div className="mb-3 border-b border-[var(--tt-border)] pb-3">
                    <NewsCard article={top} lang={lang} variant="grid" showExcerpt />
                  </div>
                )}
                <div>
                  {rest.slice(0, 3).map((article) => (
                    <NewsCard
                      key={article.id}
                      article={article}
                      lang={lang}
                      variant="compact"
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Any extra custom categories */}
      {remaining.map((sec) => (
        <section
          key={sec.category.id}
          className="rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] px-4 py-6 sm:px-6"
        >
          <SectionHeader category={sec.category} lang={lang} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {sec.articles.slice(0, 4).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                lang={lang}
                variant="grid"
                showExcerpt
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
