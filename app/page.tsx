import { Header } from '@/components/news/Header';
import { Footer } from '@/components/news/Footer';
import { NewsCard } from '@/components/news/NewsCard';
import { LatestMostReadSidebar } from '@/components/news/LatestMostReadSidebar';
import { CategorySections } from '@/components/news/CategorySections';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';
import { AdSlot } from '@/components/news/AdSlot';
import { getHomePageData } from '@/lib/queries';
import { getUIStrings } from '@/lib/i18n';
import { resolveServerLanguage } from '@/lib/i18n-server';

interface HomePageProps {
  searchParams: Promise<{ lang?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const lang = await resolveServerLanguage(params.lang);
  const data = await getHomePageData(lang);
  const ui = getUIStrings(lang);

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        categories={data.categories}
        breakingArticles={data.breakingArticles}
        lang={lang}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {!data.configured ? (
          <SetupRequiredNotice />
        ) : !data.leadArticle ? (
          <div className="my-12 rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface)] p-12 text-center">
            <p className="text-lg font-semibold text-[var(--tt-primary)]">
              {ui.noArticlesFound}
            </p>
            <p className="mt-2 text-sm text-[var(--tt-text-muted)]">
              Run <code>supabase/seed.sql</code> or publish stories from{' '}
              <code>/admin</code>.
            </p>
          </div>
        ) : (
          <>
            {/* Top Leaderboard Ad Slot (Dhaka Mail header banner placement) */}
            <AdSlot
              ad={data.ads.header_leaderboard}
              lang={lang}
              variant="leaderboard"
              className="mb-6"
            />

            {/* HERO 12-COLUMN DHAKA MAIL EDITORIAL GRID */}
            <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Left/Center 8 cols: Lead + 6 Sub-lead Grid */}
              <div className="lg:col-span-8">
                <NewsCard
                  article={data.leadArticle}
                  lang={lang}
                  variant="lead"
                  priority
                />

                {data.featuredArticles.length > 0 && (
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {data.featuredArticles.slice(0, 6).map((article) => (
                      <NewsCard
                        key={article.id}
                        article={article}
                        lang={lang}
                        variant="sublead"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Right 4 cols: Sidebar Top Ad + Tabbed Latest/Most Read + Sidebar Mid Ad */}
              <div className="space-y-6 lg:col-span-4">
                <AdSlot
                  ad={data.ads.sidebar_top}
                  lang={lang}
                  variant="rectangle"
                />

                <LatestMostReadSidebar
                  latestArticles={data.latestArticles}
                  mostReadArticles={data.mostReadArticles}
                  lang={lang}
                />

                <AdSlot
                  ad={data.ads.sidebar_mid}
                  lang={lang}
                  variant="rectangle"
                />
              </div>
            </section>

            {/* DHAKA MAIL CATEGORY BLOCKS + DIVISION FILTER + MULTIMEDIA + MID-PAGE AD */}
            <CategorySections
              sections={data.categorySections}
              multimediaArticles={data.multimediaArticles}
              lang={lang}
              ads={data.ads}
            />
          </>
        )}
      </main>

      <Footer categories={data.categories} lang={lang} />
    </div>
  );
}
