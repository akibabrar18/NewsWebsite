import { requireAdmin } from '@/lib/admin-auth';
import { AdminShell } from '@/components/admin/AdminShell';
import { SecurityMfaClient } from '@/components/admin/SecurityMfaClient';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';

export const dynamic = 'force-dynamic';

export default async function AdminSecurityPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <SecurityMfaClient />
    </AdminShell>
  );
}
