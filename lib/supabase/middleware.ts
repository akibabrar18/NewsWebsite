import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabaseConfig } from './config';
import { ADMIN_SESSION_COOKIE } from '@/lib/rate-limit';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith('/admin');
  const isPublicAdminAuthRoute =
    pathname === '/admin/login' || pathname === '/admin/reset-password';

  // Ensure search engines never index any /admin page
  if (isAdminRoute) {
    supabaseResponse.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }

  const config = getSupabaseConfig();
  if (!config) {
    return supabaseResponse;
  }

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: CookieOptions;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        if (isAdminRoute) {
          supabaseResponse.headers.set(
            'X-Robots-Tag',
            'noindex, nofollow, noarchive'
          );
        }
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const expRaw = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const isExpired =
    Boolean(expRaw) &&
    (!Number.isFinite(Number(expRaw)) || Date.now() > Number(expRaw));

  if (isAdminRoute && !isPublicAdminAuthRoute) {
    if (!user || isExpired) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      if (isExpired) {
        url.searchParams.set('error', 'session_expired');
      } else {
        url.searchParams.set('next', pathname);
      }
      const res = NextResponse.redirect(url);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      if (isExpired) {
        res.cookies.delete(ADMIN_SESSION_COOKIE);
      }
      return res;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      url.searchParams.set('error', 'unauthorized');
      const res = NextResponse.redirect(url);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      return res;
    }

    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      const url = request.nextUrl.clone();
      url.pathname = '/admin/login';
      url.search = '';
      url.searchParams.set('mfa', 'required');
      const res = NextResponse.redirect(url);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      return res;
    }
  }

  if (pathname === '/admin/login' && user && !isExpired) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const needsMfa =
      aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2';

    if (
      !needsMfa &&
      profile &&
      (profile.role === 'admin' || profile.role === 'editor')
    ) {
      const url = request.nextUrl.clone();
      url.pathname = '/admin';
      url.search = '';
      const res = NextResponse.redirect(url);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
      return res;
    }
  }

  return supabaseResponse;
}
