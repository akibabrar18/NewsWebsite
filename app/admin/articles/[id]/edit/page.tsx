import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { getCategories } from '@/lib/queries';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticleEditorForm } from '@/components/admin/ArticleEditorForm';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';
import type { Article } from '@/types/news';

export const dynamic = 'force-dynamic';

interface EditArticlePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  const { id } = await params;
  const supabase = await createClient();
  const [articleRes, categories] = await Promise.all([
    supabase
      ? supabase.from('articles').select('*').eq('id', id).maybeSingle()
      : Promise.resolve({ data: null }),
    getCategories(),
  ]);

  if (!articleRes.data) {
    notFound();
  }

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <ArticleEditorForm
        categories={categories}
        initialArticle={articleRes.data as Article}
      />
    </AdminShell>
  );
}
