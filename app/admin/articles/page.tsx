import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/AdminShell';
import { ArticlesManagerClient } from '@/components/admin/ArticlesManagerClient';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';
import type { ArticleWithCategory, Category } from '@/types/news';

export const dynamic = 'force-dynamic';

export default async function AdminArticlesPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const [articlesRes, categoriesRes] = supabase
    ? await Promise.all([
        supabase
          .from('articles')
          .select('*, category:categories(*)')
          .order('updated_at', { ascending: false })
          .limit(200),
        supabase
          .from('categories')
          .select('*')
          .order('display_order', { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }];

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <ArticlesManagerClient
        initialArticles={(articlesRes.data as ArticleWithCategory[]) ?? []}
        categories={(categoriesRes.data as Category[]) ?? []}
      />
    </AdminShell>
  );
}
