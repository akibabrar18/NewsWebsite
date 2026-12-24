'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface TotpFactor {
  id: string;
  friendly_name?: string;
  status: string;
  created_at: string;
}

export function SecurityMfaClient() {
  const [factors, setFactors] = useState<TotpFactor[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadFactors = async () => {
    setLoadingList(true);
    try {
      const supabase = createClient();
      const { data } = await supabase.auth.mfa.listFactors();
      setFactors((data?.totp as TotpFactor[]) ?? []);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void loadFactors();
  }, []);

  const handleStartEnroll = async () => {
    setError(null);
    setNotice(null);
    setEnrolling(true);
    try {
      const supabase = createClient();
      const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'The Telecast Authenticator',
      });
      if (enrollErr || !data) {
        setError(enrollErr?.message || 'Unable to start 2FA setup.');
        return;
      }
      setPendingFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
    } finally {
      setEnrolling(false);
    }
  };

  const handleVerifyEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFactorId) return;
    setError(null);
    setVerifying(true);
    try {
      const supabase = createClient();
      const { error: verifyErr } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingFactorId,
        code: code.trim(),
      });
      if (verifyErr) {
        setError(verifyErr.message);
        return;
      }
      setQrCode(null);
      setSecret(null);
      setPendingFactorId(null);
      setCode('');
      setNotice(
        'Two-factor authentication is now enabled. Future admin sign-ins will require your 6-digit authenticator code.'
      );
      await loadFactors();
    } finally {
      setVerifying(false);
    }
  };

  const handleRemoveFactor = async (factorId: string) => {
    if (!window.confirm('Disable this authenticator app?')) return;
    setError(null);
    const supabase = createClient();
    const { error: delErr } = await supabase.auth.mfa.unenroll({ factorId });
    if (delErr) {
      setError(delErr.message);
      return;
    }
    setNotice('Authenticator removed.');
    await loadFactors();
  };

  const verifiedFactors = factors.filter((f) => f.status === 'verified');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-ui-meta text-2xl font-bold text-[var(--tt-primary)]">
          Admin Security &amp; Two-Factor Authentication
        </h1>
        <p className="font-ui-meta mt-1 text-xs text-[var(--tt-text-muted)]">
          Protect your editorial account with a TOTP authenticator app (Google
          Authenticator, 1Password, Authy). Sessions expire automatically after
          8 hours.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="rounded-lg border border-[var(--tt-border)] bg-[var(--tt-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--tt-surface-muted)] text-[#D62027]">
              <Smartphone className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--tt-primary)]">
                Authenticator App (TOTP)
              </h2>
              <p className="text-xs text-[var(--tt-text-muted)]">
                {verifiedFactors.length > 0
                  ? 'Active — 6-digit code required on sign-in'
                  : 'Not enabled yet — strongly recommended for all admins'}
              </p>
            </div>
          </div>

          {!qrCode && (
            <button
              type="button"
              disabled={enrolling}
              onClick={handleStartEnroll}
              className="tt-btn tt-btn-primary"
            >
              {enrolling ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>
                {verifiedFactors.length > 0
                  ? 'Add Another Authenticator'
                  : 'Enable 2FA'}
              </span>
            </button>
          )}
        </div>

        {/* Enrollment QR Step */}
        {qrCode && (
          <div className="mt-6 rounded-md border border-[var(--tt-border)] bg-[var(--tt-surface-muted)] p-5">
            <h3 className="text-sm font-bold text-[var(--tt-primary)]">
              1. Scan this QR code with your authenticator app
            </h3>
            <div className="mt-4 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="rounded-md bg-white p-3 shadow-xs">
                <img
                  src={qrCode}
                  alt="2FA Authenticator QR Code"
                  className="h-44 w-44"
                />
              </div>
              <div className="flex-1 space-y-3">
                {secret && (
                  <div>
                    <p className="text-xs font-semibold text-[var(--tt-text-muted)]">
                      Or enter this setup key manually:
                    </p>
                    <code className="mt-1 block break-all rounded bg-[var(--tt-surface)] px-3 py-2 font-mono text-xs text-[var(--tt-primary)]">
                      {secret}
                    </code>
                  </div>
                )}

                <form onSubmit={handleVerifyEnroll} className="space-y-3">
                  <div>
                    <label
                      htmlFor="setup-code"
                      className="block text-xs font-semibold text-[var(--tt-text-muted)]"
                    >
                      2. Enter the 6-digit code to confirm
                    </label>
                    <input
                      id="setup-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) =>
                        setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="123456"
                      className="mt-1 h-[44px] w-44 rounded-md border border-[var(--tt-border)] bg-[var(--tt-bg)] px-3 text-center font-mono text-base tracking-[0.3em] text-[var(--tt-text)]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={verifying || code.length !== 6}
                      className="tt-btn tt-btn-primary"
                    >
                      {verifying ? 'Verifying...' : 'Confirm & Activate 2FA'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setQrCode(null);
                        setSecret(null);
                        setPendingFactorId(null);
                      }}
                      className="tt-btn tt-btn-secondary"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Enrolled Factors List */}
        {!loadingList && verifiedFactors.length > 0 && (
          <div className="mt-6 border-t border-[var(--tt-border)] pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--tt-text-muted)]">
              Enrolled Authenticators
            </h3>
            <ul className="mt-3 divide-y divide-[var(--tt-border)]">
              {verifiedFactors.map((f) => (
                <li
                  key={f.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[var(--tt-primary)]">
                      {f.friendly_name || 'Authenticator App'}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      Verified • Active
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFactor(f.id)}
                    className="inline-flex items-center gap-1 rounded border border-[var(--tt-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--tt-text-muted)] hover:border-[#D62027] hover:text-[#D62027]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
