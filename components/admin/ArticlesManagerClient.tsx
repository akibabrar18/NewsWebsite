'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  FilePlus2,
  Search,
  Trash2,
} from 'lucide-react';
import type { ArticleWithCategory, Category } from '@/types/news';
import { createClient } from '@/lib/supabase/client';
import { formatRelativeTime } from '@/lib/utils';

interface ArticlesManagerClientProps {
  initialArticles: ArticleWithCategory[];
  categories: Category[];
}

export function ArticlesManagerClient({
  initialArticles,
  categories,
}: ArticlesManagerClientProps) {
  const [articles, setArticles] = useState<ArticleWithCategory[]>(initialArticles);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'bn' | 'en'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (langFilter !== 'all' && a.language !== langFilter) return false;
      if (categoryFilter !== 'all' && a.category_id !== categoryFilter) return false;
      if (q) {
        const hay = `${a.title} ${a.excerpt} ${a.author_name} ${a.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, search, statusFilter, langFilter, categoryFilter]);

  const toggleField = async (
    article: ArticleWithCategory,
    field: 'status' | 'is_lead' | 'is_featured' | 'is_breaking'
  ) => {
    setBusyId(article.id);
    try {
      const supabase = createClient();
      const patch =
        field === 'status'
          ? {
              status: article.status === 'published' ? 'draft' : 'published',
              published_at:
                article.status === 'draft'
                  ? article.published_at || new Date().toISOString()
                  : article.published_at,
            }
          : { [field]: !article[field] };

      const { error } = await supabase
        .from('articles')
        .update(patch)
        .eq('id', article.id);

      if (error) {
        alert(error.message);
        return;
      }

      setArticles((prev) =>
        prev.map((item) =>
          item.id === article.id ? { ...item, ...patch } as ArticleWithCategory : item
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (article: ArticleWithCategory) => {
    if (!window.confirm(`Delete "${article.title}" permanently?`)) return;
    setBusyId(article.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('articles')
        .delete()
        .eq('id', article.id);

      if (error) {
        alert(error.message);
        return;
      }

      setArticles((prev) => prev.filter((item) => item.id !== article.id));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-ui-meta text-2xl font-bold text-neutral-950 dark:text-white">
            Article Manager
          </h1>
          <p className="font-ui-meta text-xs text-neutral-500">
            Showing {filtered.length} of {articles.length} articles
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="font-ui-meta inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <FilePlus2 className="h-4 w-4" />
          Add News
        </Link>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-[#141821] sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search headline, author, slug..."
            className="w-full rounded-md border border-neutral-300 bg-neutral-50 py-2 pl-9 pr-3 text-sm focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
          className="font-ui-meta rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as 'all' | 'bn' | 'en')}
          className="font-ui-meta rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="all">All Languages</option>
          <option value="bn">Bangla (বাংলা)</option>
          <option value="en">English</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="font-ui-meta rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs font-medium dark:border-neutral-700 dark:bg-neutral-900"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name_en} ({cat.name_bn})
            </option>
          ))}
        </select>
      </div>

      {/* Articles Table */}
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141821]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="font-ui-meta border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
              <tr>
                <th className="px-4 py-3">Headline</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-center">Lead</th>
                <th className="px-3 py-3 text-center">Featured</th>
                <th className="px-3 py-3 text-center">Breaking</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filtered.map((article) => {
                const disabled = busyId === article.id;
                return (
                  <tr
                    key={article.id}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
                  >
                    <td className="max-w-md px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="font-ui-meta rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                          {article.language}
                        </span>
                        {article.category && (
                          <span className="font-ui-meta text-[11px] font-medium text-neutral-500">
                            {article.category.name_en}
                          </span>
                        )}
                      </div>
                      <p className="bn-headline mt-1 line-clamp-1 font-semibold text-neutral-950 dark:text-white">
                        {article.title}
                      </p>
                      <p className="font-ui-meta mt-0.5 text-[11px] text-neutral-500">
                        {article.author_name} •{' '}
                        {formatRelativeTime(article.updated_at, 'en')} •{' '}
                        {article.view_count} views
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => toggleField(article, 'status')}
                        className={`font-ui-meta rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                          article.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {article.status === 'published' ? 'Published' : 'Draft'}
                      </button>
                    </td>

                    <td className="px-3 py-3.5 text-center">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={article.is_lead}
                        onChange={() => toggleField(article, 'is_lead')}
                        aria-label="Toggle Lead"
                        className="h-4 w-4 cursor-pointer accent-red-600"
                      />
                    </td>

                    <td className="px-3 py-3.5 text-center">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={article.is_featured}
                        onChange={() => toggleField(article, 'is_featured')}
                        aria-label="Toggle Featured"
                        className="h-4 w-4 cursor-pointer accent-red-600"
                      />
                    </td>

                    <td className="px-3 py-3.5 text-center">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={article.is_breaking}
                        onChange={() => toggleField(article, 'is_breaking')}
                        aria-label="Toggle Breaking"
                        className="h-4 w-4 cursor-pointer accent-red-600"
                      />
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {article.status === 'published' && (
                          <Link
                            href={`/news/${article.slug}`}
                            target="_blank"
                            title="View live"
                            className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:text-neutral-950 dark:border-neutral-700 dark:text-neutral-300"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/articles/${article.id}/edit`}
                          title="Edit"
                          className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-300"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => handleDelete(article)}
                          title="Delete"
                          className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:border-red-600 hover:bg-red-50 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-red-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-neutral-500"
                  >
                    No matching articles found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
