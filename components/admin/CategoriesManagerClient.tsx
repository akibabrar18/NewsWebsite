'use client';

import { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { Category } from '@/types/news';
import { createClient } from '@/lib/supabase/client';
import { categorySchema } from '@/lib/validation';
import { generateSlug } from '@/lib/utils';

interface CategoriesManagerClientProps {
  initialCategories: Category[];
}

export function CategoriesManagerClient({
  initialCategories,
}: CategoriesManagerClientProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [displayOrder, setDisplayOrder] = useState(
    initialCategories.length + 1
  );
  const [showInNav, setShowInNav] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setNameBn('');
    setNameEn('');
    setSlug('');
    setDisplayOrder(categories.length + 1);
    setShowInNav(true);
    setError(null);
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setNameBn(cat.name_bn);
    setNameEn(cat.name_en);
    setSlug(cat.slug);
    setDisplayOrder(cat.display_order);
    setShowInNav(cat.show_in_nav);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsed = categorySchema.safeParse({
      slug: slug.trim() || generateSlug(nameEn),
      name_bn: nameBn,
      name_en: nameEn,
      display_order: displayOrder,
      show_in_nav: showInNav,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();

      if (editingId) {
        const { data, error: err } = await supabase
          .from('categories')
          .update(parsed.data)
          .eq('id', editingId)
          .select('*')
          .single();

        if (err) {
          setError(err.message);
          return;
        }

        setCategories((prev) =>
          prev
            .map((c) => (c.id === editingId ? (data as Category) : c))
            .sort((a, b) => a.display_order - b.display_order)
        );
      } else {
        const { data, error: err } = await supabase
          .from('categories')
          .insert(parsed.data)
          .select('*')
          .single();

        if (err) {
          setError(err.message);
          return;
        }

        setCategories((prev) =>
          [...prev, data as Category].sort(
            (a, b) => a.display_order - b.display_order
          )
        );
      }

      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const toggleNav = async (cat: Category) => {
    const supabase = createClient();
    const next = !cat.show_in_nav;
    const { error: err } = await supabase
      .from('categories')
      .update({ show_in_nav: next })
      .eq('id', cat.id);

    if (err) {
      alert(err.message);
      return;
    }

    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, show_in_nav: next } : c))
    );
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= categories.length) return;

    const current = categories[index];
    const neighbor = categories[targetIdx];
    const supabase = createClient();

    await Promise.all([
      supabase
        .from('categories')
        .update({ display_order: neighbor.display_order })
        .eq('id', current.id),
      supabase
        .from('categories')
        .update({ display_order: current.display_order })
        .eq('id', neighbor.id),
    ]);

    const updated = [...categories];
    updated[index] = { ...current, display_order: neighbor.display_order };
    updated[targetIdx] = { ...neighbor, display_order: current.display_order };
    updated.sort((a, b) => a.display_order - b.display_order);
    setCategories(updated);
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Delete category "${cat.name_en} / ${cat.name_bn}"?`)) {
      return;
    }
    const supabase = createClient();
    const { error: err } = await supabase
      .from('categories')
      .delete()
      .eq('id', cat.id);

    if (err) {
      alert(err.message);
      return;
    }

    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui-meta text-2xl font-bold text-neutral-950 dark:text-white">
          Bilingual Category Manager
        </h1>
        <p className="font-ui-meta mt-1 text-xs text-neutral-500">
          Configure Bangla and English section names, ordering, and navigation
          visibility.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form (4 cols) */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-lg border border-neutral-200 bg-white p-5 shadow-2xs dark:border-neutral-800 dark:bg-[#141821] lg:col-span-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-ui-meta text-sm font-bold text-neutral-900 dark:text-white">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-neutral-500 hover:text-neutral-900"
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
            <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              Bangla Name (বাংলা নাম) *
            </label>
            <input
              type="text"
              required
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              placeholder="জাতীয়"
              className="font-bangla mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div>
            <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              English Name *
            </label>
            <input
              type="text"
              required
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value);
                if (!editingId) setSlug(generateSlug(e.target.value));
              }}
              placeholder="National"
              className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div>
            <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="national"
              className="font-ui-meta mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-red-600 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-ui-meta block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={showInNav}
                  onChange={(e) => setShowInNav(e.target.checked)}
                  className="h-4 w-4 accent-red-600"
                />
                Show in Navbar
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="font-ui-meta flex w-full items-center justify-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
          </button>
        </form>

        {/* Table (8 cols) */}
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-[#141821] lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="font-ui-meta border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Bangla / English</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3 text-center">Navbar</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
                {categories.map((cat, idx) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-neutral-50/70 dark:hover:bg-neutral-900/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <span className="font-ui-meta w-6 text-xs font-semibold text-neutral-500">
                          {cat.display_order}
                        </span>
                        <button
                          type="button"
                          onClick={() => moveOrder(idx, -1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-neutral-500 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-800"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveOrder(idx, 1)}
                          disabled={idx === categories.length - 1}
                          className="rounded p-1 text-neutral-500 hover:bg-neutral-200 disabled:opacity-30 dark:hover:bg-neutral-800"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bangla font-semibold text-neutral-950 dark:text-white">
                        {cat.name_bn}
                      </p>
                      <p className="font-ui-meta text-xs text-neutral-500">
                        {cat.name_en}
                      </p>
                    </td>
                    <td className="font-ui-meta px-4 py-3 text-xs text-neutral-500">
                      /{cat.slug}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={cat.show_in_nav}
                        onChange={() => toggleNav(cat)}
                        className="h-4 w-4 cursor-pointer accent-red-600"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-300"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          className="rounded border border-neutral-200 p-1.5 text-neutral-600 hover:border-red-600 hover:text-red-600 dark:border-neutral-700 dark:text-neutral-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
