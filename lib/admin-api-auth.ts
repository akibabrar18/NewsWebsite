import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ADMIN_SESSION_COOKIE } from '@/lib/rate-limit';
import type { Profile } from '@/types/news';

export type AdminApiGuardResult =
  | {
      ok: true;
      userId: string;
      email: string;
      profile: Profile;
      supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>;
    }
  | {
      ok: false;
      response: NextResponse;
    };

export async function requireAdminApi(): Promise<AdminApiGuardResult> {
  const supabase = await createClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Service unavailable' },
        { status: 503 }
      ),
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      ),
    };
  }

  const cookieStore = await cookies();
  const expRaw = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (expRaw) {
    const expMs = Number(expRaw);
    if (!Number.isFinite(expMs) || Date.now() > expMs) {
      await supabase.auth.signOut();
      const res = NextResponse.json(
        { error: 'Session expired' },
        { status: 401 }
      );
      res.cookies.delete(ADMIN_SESSION_COOKIE);
      return { ok: false, response: res };
    }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Forbidden: admin access required' },
        { status: 403 }
      ),
    };
  }

  const { data: aal } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Two-factor authentication required' },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    userId: user.id,
    email: user.email || profile.email || '',
    profile: profile as Profile,
    supabase,
  };
}
