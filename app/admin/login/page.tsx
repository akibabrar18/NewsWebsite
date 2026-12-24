'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/news/BrandLogo';

function LoginFormInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';
  const authError = searchParams.get('error');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    authError === 'unauthorized'
      ? 'Your account does not have Admin or Editor access. Ask a chief admin to add your user ID to public.profiles.'
      : null
  );

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data: authData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      if (authData.user) {
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .maybeSingle();

        if (profileError) {
          setError(`Profile check failed: ${profileError.message}`);
          return;
        }

        if (!profile || (profile.role !== 'admin' && profile.role !== 'editor')) {
          setError(
            'Your account does not have Admin or Editor access in public.profiles.'
          );
          return;
        }
      }

      window.location.assign(nextPath);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--tt-bg)] px-4 py-12">
      <div className="w-full max-w-md rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo surface="auto" variant="compact" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[var(--tt-text-muted)]">
            Newsroom Admin Login
          </p>
        </div>

        {!configured ? (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">Supabase is not configured yet.</p>
            <p className="mt-1">
              Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
              <code>.env.local</code>, then restart the server.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="font-ui-meta block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Editor Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@thetelecast.com"
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="font-ui-meta block text-xs font-semibold text-neutral-700 dark:text-neutral-300"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="tt-btn tt-btn-primary w-full"
            >
              <Lock className="h-4 w-4" />
              <span>{loading ? 'Signing in...' : 'Sign In to Newsroom'}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-neutral-200 pt-4 text-center dark:border-neutral-800">
          <Link
            href="/"
            className="font-ui-meta inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-red-600 dark:text-neutral-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Public Newspaper
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginFormInner />
    </Suspense>
  );
}
