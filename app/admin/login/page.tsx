'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/news/BrandLogo';

type ViewMode = 'login' | 'mfa' | 'forgot';

function LoginFormInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';
  const authError = searchParams.get('error');
  const mfaParam = searchParams.get('mfa');

  const [mode, setMode] = useState<ViewMode>(
    mfaParam === 'required' ? 'mfa' : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [factorId, setFactorId] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    authError === 'session_expired'
      ? 'Your admin session has expired. Please sign in again.'
      : authError === 'unauthorized'
        ? 'Invalid email or password.'
        : null
  );

  const configured = isSupabaseConfigured();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid email or password.');
        return;
      }

      if (data.mfaRequired) {
        setFactorId(data.factorId || '');
        setMode('mfa');
        return;
      }

      window.location.assign(nextPath);
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ factorId, code: mfaCode.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Invalid verification code.');
        return;
      }

      window.location.assign(nextPath);
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Unable to process reset request.');
        return;
      }

      setNotice(
        data.message ||
          'If an authorized account exists for that email, a password reset link has been sent.'
      );
    } catch {
      setError('Unable to process reset request right now.');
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
            {mode === 'mfa'
              ? 'Two-Factor Verification'
              : mode === 'forgot'
                ? 'Reset Admin Password'
                : 'Restricted Admin Login'}
          </p>
        </div>

        {!configured ? (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">Supabase is not configured yet.</p>
          </div>
        ) : mode === 'mfa' ? (
          <form onSubmit={handleVerifyMfa} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <p className="text-xs text-[var(--tt-text-muted)]">
              Enter the 6-digit verification code from your authenticator app to
              complete sign-in.
            </p>

            <div>
              <label
                htmlFor="mfa-code"
                className="block text-xs font-semibold text-[var(--tt-text-muted)]"
              >
                Authenticator Code
              </label>
              <input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) =>
                  setMfaCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                placeholder="123456"
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-center font-mono text-lg tracking-[0.4em] text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>

            <button
              type="submit"
              disabled={loading || mfaCode.length !== 6}
              className="tt-btn tt-btn-primary w-full"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setMfaCode('');
                setError(null);
              }}
              className="w-full text-center text-xs font-medium text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]"
            >
              Use a different account
            </button>
          </form>
        ) : mode === 'forgot' ? (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="reset-email"
                className="block text-xs font-semibold text-[var(--tt-text-muted)]"
              >
                Admin Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@thetelecast.com"
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="tt-btn tt-btn-primary w-full"
            >
              <Mail className="h-4 w-4" />
              <span>{loading ? 'Sending...' : 'Send Reset Link'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setNotice(null);
              }}
              className="w-full text-center text-xs font-medium text-[var(--tt-text-muted)] hover:text-[var(--tt-primary)]"
            >
              Back to Sign In
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[var(--tt-text-muted)]"
              >
                Admin Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="editor@thetelecast.com"
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--tt-accent)]/25"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[var(--tt-text-muted)]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--tt-accent-text)] hover:underline"
                >
                  <KeyRound className="h-3 w-3" />
                  Forgot password?
                </button>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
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
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-[var(--tt-border)] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--tt-text-muted)] hover:text-[var(--tt-accent-text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to The Telecast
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
