import { requireAdmin } from '@/lib/admin-auth';
import { createClient } from '@/lib/supabase/server';
import { AdminShell } from '@/components/admin/AdminShell';
import { AdsManagerClient } from '@/components/admin/AdsManagerClient';
import { SetupRequiredNotice } from '@/components/news/SetupRequiredNotice';
import type { Ad } from '@/types/news';

export const dynamic = 'force-dynamic';

export default async function AdminAdsPage() {
  const admin = await requireAdmin();
  if (!admin) {
    return (
      <div className="min-h-screen p-6">
        <SetupRequiredNotice />
      </div>
    );
  }

  const supabase = await createClient();
  let ads: Ad[] = [];
  let tableMissing = false;

  if (supabase) {
    const { data, error } = await supabase
      .from('ads')
      .select('*')
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false });

    if (error && error.message.toLowerCase().includes('ads')) {
      tableMissing = true;
    } else if (data) {
      ads = data as Ad[];
    }
  }

  return (
    <AdminShell userEmail={admin.email} userRole={admin.profile.role}>
      <AdsManagerClient initialAds={ads} tableMissing={tableMissing} />
    </AdminShell>
  );
}
