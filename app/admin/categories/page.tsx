import { requireAdmin } from '@/lib/admin-auth';
import { getCategories } from '@/lib/queries';
import { AdminShell } from '@/components/admin/AdminShell';
import { CategoriesManagerClient } from '@/components/admin/CategoriesManagerClient';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  const categories = await getCategories();

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <CategoriesManagerClient initialCategories={categories} />
    </AdminShell>
  );
}
