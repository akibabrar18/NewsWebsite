import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from '@/lib/rate-limit';

const GENERIC_AUTH_ERROR = 'Invalid email or password.';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 400 });
    }

    const ip = getClientIp(request);
    const rateKey = `login:${ip}:${email}`;
    const limit = checkRateLimit(rateKey, 5, 15 * 60 * 1000);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          error:
            'Too many login attempts. Please wait 15 minutes before trying again.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Authentication service is not configured.' },
        { status: 503 }
      );
    }

    const { data: authData, error: signInError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (signInError || !authData.user) {
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    // Verify user has an authorized admin/editor role
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', authData.user.id)
      .maybeSingle();

    if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
      await supabase.auth.signOut();
      return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 401 });
    }

    // Credentials + role valid: clear rate limit counter
    resetRateLimit(rateKey);

    // Check if 2FA (TOTP authenticator) is required
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified');
      if (verifiedTotp) {
        return NextResponse.json({
          ok: true,
          mfaRequired: true,
          factorId: verifiedTotp.id,
        });
      }
    }

    const response = NextResponse.json({ ok: true, mfaRequired: false });
    const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
    response.cookies.set(ADMIN_SESSION_COOKIE, String(expiresAt), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
    });
    return response;
  } catch {
    return NextResponse.json({ error: GENERIC_AUTH_ERROR }, { status: 500 });
  }
}
