import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  checkRateLimit,
  getClientIp,
  resetRateLimit,
} from '@/lib/rate-limit';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const code = typeof body?.code === 'string' ? body.code.replace(/\s+/g, '') : '';
    let factorId = typeof body?.factorId === 'string' ? body.factorId.trim() : '';

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: 'Enter the 6-digit code from your authenticator app.' },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const rateKey = `mfa:${ip}`;
    const limit = checkRateLimit(rateKey, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many verification attempts. Please try again later.' },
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

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: 'Session expired. Please sign in again.' },
        { status: 401 }
      );
    }

    if (!factorId) {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const verifiedTotp = factors?.totp?.find((f) => f.status === 'verified');
      if (!verifiedTotp) {
        return NextResponse.json(
          { error: 'No verified authenticator factor found.' },
          { status: 400 }
        );
      }
      factorId = verifiedTotp.id;
    }

    const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
      factorId,
      code,
    });

    if (verifyErr) {
      return NextResponse.json(
        { error: 'Invalid verification code. Please try again.' },
        { status: 401 }
      );
    }

    resetRateLimit(rateKey);

    const response = NextResponse.json({ ok: true });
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
    return NextResponse.json(
      { error: 'Verification failed. Please try again.' },
      { status: 500 }
    );
  }
}
