import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const GENERIC_SUCCESS =
  'If an authorized account exists for that email, a password reset link has been sent.';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!email) {
      return NextResponse.json(
        { error: 'Please enter your email address.' },
        { status: 400 }
      );
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`reset:${ip}`, 3, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: 'Too many reset requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const supabase = await createClient();
    if (supabase) {
      const origin =
        process.env.NEXT_PUBLIC_SITE_URL ||
        request.headers.get('origin') ||
        'http://localhost:3000';

      await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin.replace(/\/$/, '')}/admin/reset-password`,
      });
    }

    // Always return the same generic message to prevent email enumeration
    return NextResponse.json({ ok: true, message: GENERIC_SUCCESS });
  } catch {
    return NextResponse.json({ ok: true, message: GENERIC_SUCCESS });
  }
}
