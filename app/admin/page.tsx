import Link from 'next/link';
import {
  Edit3,
  Eye,
  FilePlus2,
  FileText,
  Newspaper,
  Radio,
} from 'lucide-react';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/AdminShell';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';
import type { ArticleWithCategory } from '@/types/news';
import { formatRelativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const { data: allArticles } = supabase
    ? await supabase
        .from('articles')
        .select('*, category:categories(*)')
        .order('updated_at', { ascending: false })
        .limit(100)
    : { data: [] };

  const articles = (allArticles as ArticleWithCategory[]) ?? [];
  const publishedCount = articles.filter((a) => a.status === 'published').length;
  const draftCount = articles.filter((a) => a.status === 'draft').length;
  const breakingCount = articles.filter(
    (a) => a.status === 'published' && a.is_breaking
  ).length;
  const totalViews = articles.reduce((sum, a) => sum + (a.view_count || 0), 0);

  const stats = [
    {
      label: 'Published Stories',
      value: publishedCount,
      icon: Newspaper,
      accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40',
    },
    {
      label: 'Drafts',
      value: draftCount,
      icon: FileText,
      accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40',
    },
    {
      label: 'Active Breaking',
      value: breakingCount,
      icon: Radio,
      accent: 'text-red-600 bg-red-50 dark:bg-red-950/40',
    },
    {
      label: 'Total Views',
      value: totalViews.toLocaleString(),
      icon: Eye,
      accent: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40',
    },
  ];

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui-meta text-2xl font-bold text-neutral-950 dark:text-white">
            Newsroom Dashboard
          </h1>
          <p className="font-ui-meta mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Manage bilingual Bangla &amp; English coverage, breaking news, and
            categories.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/ads"
            className="tt-btn tt-btn-secondary"
          >
            Manage Ads
          </Link>
          <Link
            href="/admin/articles/new"
            className="tt-btn tt-btn-primary"
          >
            <FilePlus2 className="h-4 w-4" />
            Add News Story
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821]"
            >
              <div className="flex items-center justify-between">
                <span className="font-ui-meta text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {stat.label}
                </span>
                <span className={`rounded-md p-2 ${stat.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-ui-meta mt-3 text-3xl font-bold text-neutral-950 dark:text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Recent Articles Table */}
      <div className="mt-8 overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141821]">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4 dark:border-neutral-800">
          <h2 className="font-ui-meta text-base font-bold text-neutral-950 dark:text-white">
            Recent Articles
          </h2>
          <Link
            href="/admin/articles"
            className="font-ui-meta text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
          >
            Manage All Articles →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="font-ui-meta border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
              <tr>
                <th className="px-5 py-3">Headline</th>
                <th className="px-4 py-3">Lang</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {articles.slice(0, 10).map((article) => (
                <tr
                  key={article.id}
                  className="hover:bg-neutral-50/80 dark:hover:bg-neutral-900/40"
                >
                  <td className="max-w-md px-5 py-3.5">
                    <p className="bn-headline line-clamp-1 font-semibold text-neutral-900 dark:text-neutral-100">
                      {article.title}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {formatRelativeTime(article.updated_at, 'en')}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-ui-meta rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold uppercase text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                      {article.language}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-neutral-600 dark:text-neutral-300">
                    {article.category?.name_en || '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`font-ui-meta inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        article.status === 'published'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {article.status}
                    </span>
                  </td>
                  <td className="font-ui-meta px-4 py-3.5 text-xs text-neutral-600 dark:text-neutral-300">
                    {article.view_count.toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="font-ui-meta inline-flex items-center gap-1 rounded border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-200"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
              {articles.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-neutral-500"
                  >
                    No articles yet. Click &ldquo;Add News Story&rdquo; to publish
                    your first report.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
