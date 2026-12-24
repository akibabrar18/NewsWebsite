import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { ADMIN_SESSION_COOKIE } from '@/lib/rate-limit';
import type { Profile } from '@/types/news';

export interface AdminContext {
  configured: boolean;
  userId: string;
  email: string;
  profile: Profile;
  mfaEnabled: boolean;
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

  // Enforce explicit 8-hour admin session expiry if expiry cookie is present & expired
  const cookieStore = await cookies();
  const expRaw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (expRaw) {
    const expMs = Number(expRaw);
    if (!Number.isFinite(expMs) || Date.now() > expMs) {
      await supabase.auth.signOut();
      redirect('/admin/login?error=session_expired');
    }
  }

  // Verify authorized role in public.profiles
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
    await supabase.auth.signOut();
    redirect('/admin/login?error=unauthorized');
  }

  // Enforce 2FA (AAL2) whenever the admin has enrolled a verified TOTP authenticator
  const { data: aal } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const mfaEnabled = aal?.nextLevel === 'aal2';
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
    redirect('/admin/login?mfa=required');
  }

  return {
    configured: true,
    userId: user.id,
    email: user.email || profile.email || '',
    profile: profile as Profile,
    mfaEnabled,
  };
}
