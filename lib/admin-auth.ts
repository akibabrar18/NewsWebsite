import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import type { Profile } from '@/types/news';

export interface AdminContext {
  configured: boolean;
  userId: string;
  email: string;
  profile: Profile;
}

export async function requireAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/admin/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
    redirect('/admin/login?error=unauthorized');
  }

  return {
    configured: true,
    userId: user.id,
    email: user.email || profile.email || '',
    profile: profile as Profile,
  };
}
