'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { BrandLogo } from '@/components/news/BrandLogo';

export default function AdminResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 10) {
      setError('Password must be at least 10 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateErr } = await supabase.auth.updateUser({ password });
      if (updateErr) {
        setError(updateErr.message);
        return;
      }
      setDone(true);
    } catch {
      setError('Unable to update password. Please request a fresh reset link.');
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
            Set New Admin Password
          </p>
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Your password has been updated successfully.</span>
            </div>
            <Link href="/admin/login" className="tt-btn tt-btn-primary w-full">
              Continue to Sign In
            </Link>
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
                htmlFor="new-password"
                className="block text-xs font-semibold text-[var(--tt-text-muted)]"
              >
                New Password (min 10 characters)
              </label>
              <input
                id="new-password"
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold text-[var(--tt-text-muted)]"
              >
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                required
                minLength={10}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1.5 h-[44px] w-full rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3.5 text-sm text-[var(--tt-text)] focus:border-[var(--tt-accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="tt-btn tt-btn-primary w-full"
            >
              <KeyRound className="h-4 w-4" />
              <span>{loading ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
