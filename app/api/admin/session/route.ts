import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAdminApi } from '@/lib/admin-api-auth';
import { ADMIN_SESSION_COOKIE } from '@/lib/rate-limit';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    authenticated: true,
    userId: auth.userId,
    email: auth.email,
    role: auth.profile.role,
  });
}

export async function DELETE() {
  const supabase = await createClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_SESSION_COOKIE);
  return response;
}
