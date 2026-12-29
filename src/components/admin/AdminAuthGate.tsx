import { useState, useEffect, type FormEvent } from 'react';
import { ShieldCheck, KeyRound, Lock, LogOut, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { supabase, isSupabaseConfigured, getPasswordResetRedirectUrl } from '../../lib/supabaseClient';
import { isAllowedAdminEmail, validateEmail, validatePasswordComplexity } from '../../lib/security';

interface AdminAuthGateProps {
  isResetView: boolean;
  onNavigateHome: () => void;
  onGoToAdmin: () => void;
  onVerifiedAdmin: () => void;
}

type GateStage =
  | 'checking'
  | 'unconfigured'
  | 'login'
  | 'reset-request'
  | 'reset-password'
  | 'mfa-enroll'
  | 'mfa-verify';

const NEUTRAL_LOGIN_ERROR = 'Invalid email or password.';
const NEUTRAL_RESET_MESSAGE =
  'If that account is authorized, a password setup or reset link has been sent. Check your email inbox.';

export function AdminAuthGate({
  isResetView,
  onNavigateHome,
  onGoToAdmin,
  onVerifiedAdmin,
}: AdminAuthGateProps) {
  const [stage, setStage] = useState<GateStage>(
    !isSupabaseConfigured ? 'unconfigured' : isResetView ? 'reset-password' : 'checking'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [enrollFactorId, setEnrollFactorId] = useState<string | null>(null);
  const [enrollQrCode, setEnrollQrCode] = useState<string | null>(null);
  const [enrollSecret, setEnrollSecret] = useState<string | null>(null);
  const [verifyFactorId, setVerifyFactorId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const checkSessionAndMfa = async () => {
    if (!supabase) {
      setStage('unconfigured');
      return;
    }

    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;

    if (!session) {
      setStage(isResetView ? 'reset-password' : 'login');
      return;
    }

    // Confirm this user is strictly in admin_users and matches an authorized admin email
    const userEmail = session.user.email?.toLowerCase() ?? '';
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (!adminRow || !isAllowedAdminEmail(userEmail)) {
      await supabase.auth.signOut();
      setError(NEUTRAL_LOGIN_ERROR);
      setStage('login');
      return;
    }

    if (isResetView) {
      setStage('reset-password');
      return;
    }

    // Enforce TOTP MFA (aal2) before opening the dashboard
    const { data: aalData, error: aalErr } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aalErr) {
      setError('Could not verify two-factor status. Please sign in again.');
      setStage('login');
      return;
    }

    if (aalData.currentLevel === 'aal2') {
      onVerifiedAdmin();
      return;
    }

    const { data: factorsData } = await supabase.auth.mfa.listFactors();
    const verifiedTotp = (factorsData?.totp ?? []).find((f) => f.status === 'verified');

    if (verifiedTotp) {
      setVerifyFactorId(verifiedTotp.id);
      setStage('mfa-verify');
    } else {
      await startTotpEnrollment();
    }
  };

  const startTotpEnrollment = async () => {
    if (!supabase) return;
    setError(null);
    setBusy(true);
    try {
      // Remove any stale unverified factors before enrolling fresh
      const { data: existing } = await supabase.auth.mfa.listFactors();
      for (const f of existing?.totp ?? []) {
        if (f.status !== 'verified') {
          await supabase.auth.mfa.unenroll({ factorId: f.id });
        }
      }
      const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: 'Gabriel Portfolio Admin',
      });
      if (enrollErr || !data) {
        setError('Could not start authenticator setup. Please try signing out and back in.');
        return;
      }
      setEnrollFactorId(data.id);
      setEnrollQrCode(data.totp.qr_code);
      setEnrollSecret(data.totp.secret);
      setStage('mfa-enroll');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setStage('unconfigured');
      return;
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setStage('reset-password');
      }
    });

    void checkSessionAndMfa();

    return () => {
      listener.subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isResetView]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setNotice(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail) || !password) {
      setError(NEUTRAL_LOGIN_ERROR);
      return;
    }

    setBusy(true);
    try {
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInErr || !data.user) {
        setError(NEUTRAL_LOGIN_ERROR);
        return;
      }

      if (!isAllowedAdminEmail(data.user.email)) {
        await supabase.auth.signOut();
        setError(NEUTRAL_LOGIN_ERROR);
        return;
      }

      setPassword('');
      await checkSessionAndMfa();
    } catch {
      setError(NEUTRAL_LOGIN_ERROR);
    } finally {
      setBusy(false);
    }
  };

  const handleResetRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setNotice(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      // Only dispatch email for authorized admin accounts, while always showing neutral feedback
      if (isAllowedAdminEmail(trimmedEmail)) {
        await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: getPasswordResetRedirectUrl(),
        });
      }
      setNotice(NEUTRAL_RESET_MESSAGE);
    } catch {
      setNotice(NEUTRAL_RESET_MESSAGE);
    } finally {
      setBusy(false);
    }
  };

  const handleSetNewPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setNotice(null);

    const issues = validatePasswordComplexity(newPassword);
    if (issues.length > 0) {
      setError(`Password must include: ${issues.join(', ')}.`);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        setError('This reset link is invalid or expired. Request a new password setup email.');
        return;
      }

      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateErr) {
        setError(updateErr.message || 'Could not update password. Request a new link.');
        return;
      }

      setNewPassword('');
      setConfirmPassword('');
      setNotice('Password updated. Next, complete two-factor authentication.');
      onGoToAdmin();
      await checkSessionAndMfa();
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyMfa = async (e: FormEvent, factorId: string | null) => {
    e.preventDefault();
    if (!supabase || !factorId) return;
    setError(null);
    setNotice(null);

    const cleanCode = totpCode.replace(/\s+/g, '');
    if (!/^\d{6}$/.test(cleanCode)) {
      setError('Enter the 6-digit code from your authenticator app.');
      return;
    }

    setBusy(true);
    try {
      const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
      if (chErr || !challenge) {
        setError('Could not verify code. Please try again.');
        return;
      }
      const { error: verErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: cleanCode,
      });
      if (verErr) {
        setError('Incorrect or expired 6-digit code. Try again.');
        return;
      }
      setTotpCode('');
      onVerifiedAdmin();
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    setEmail('');
    setPassword('');
    setTotpCode('');
    setError(null);
    setNotice(null);
    setStage('login');
  };

  return (
    <div className="min-h-screen text-ink flex flex-col">
      <header className="relative bg-[#0E1230] border-b border-divider">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to portfolio</span>
          </button>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB]"
          aria-hidden="true"
        />
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[440px] bg-surface border border-border rounded-xl p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-link text-xs font-semibold uppercase tracking-wider">
            <Lock className="w-4 h-4 text-secondary shrink-0" aria-hidden="true" />
            <span>Portfolio Admin</span>
          </div>

          {stage === 'checking' && (
            <div className="py-10 text-center text-sm text-ink-muted">
              Checking session security…
            </div>
          )}

          {stage === 'unconfigured' && (
            <div className="mt-4 space-y-4">
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                Supabase setup required
              </h1>
              <p className="text-sm text-ink-muted leading-relaxed">
                Admin authentication requires <span className="font-mono text-xs">VITE_SUPABASE_URL</span> and{' '}
                <span className="font-mono text-xs">VITE_SUPABASE_ANON_KEY</span> to be configured in your environment variables, plus the SQL migration and authorized admin users in Supabase.
              </p>
              <button
                type="button"
                onClick={onNavigateHome}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Return to public portfolio
              </button>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-[8px] border border-highlight/60 bg-surface px-3.5 py-3 text-sm text-highlight"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-secondary/40 bg-bg px-3.5 py-3 text-sm text-ink"
            >
              <CheckCircle2 className="w-4 h-4 text-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{notice}</span>
            </div>
          )}

          {stage === 'login' && (
            <form onSubmit={handleSignIn} className="mt-5 space-y-4" noValidate>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Sign in
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Restricted to authorized portfolio administrators. Two-factor authentication is required.
                </p>
              </div>

              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-ink mb-1.5">
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-ink mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Signing in…' : 'Sign in'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setStage('reset-request');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer"
              >
                <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Set or reset password</span>
              </button>
            </form>
          )}

          {stage === 'reset-request' && (
            <form onSubmit={handleResetRequest} className="mt-5 space-y-4" noValidate>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Set or reset password
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Enter the admin email to receive a one-time link to set a new password.
                </p>
              </div>

              <div>
                <label htmlFor="reset-email" className="block text-sm font-medium text-ink mb-1.5">
                  Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Sending link…' : 'Send setup / reset link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setStage('login');
                }}
                className="w-full text-sm font-medium text-link hover:text-secondary hover:underline py-2 cursor-pointer"
              >
                Back to sign in
              </button>
            </form>
          )}

          {stage === 'reset-password' && (
            <form onSubmit={handleSetNewPassword} className="mt-5 space-y-4" noValidate>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Choose a new password
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Use at least 12 characters with an uppercase letter, lowercase letter, number, and symbol.
                </p>
              </div>

              <div>
                <label htmlFor="new-password" className="block text-sm font-medium text-ink mb-1.5">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-ink mb-1.5">
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Saving password…' : 'Save new password'}
              </button>
            </form>
          )}

          {stage === 'mfa-enroll' && (
            <form
              onSubmit={(e) => handleVerifyMfa(e, enrollFactorId)}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Set up two-factor login
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Scan this QR code with Google Authenticator, Authy, 1Password, or Microsoft Authenticator, then enter the 6-digit code.
                </p>
              </div>

              {enrollQrCode && (
                <div className="bg-[#FFFFFF] rounded-[10px] p-4 border border-border flex justify-center">
                  <img
                    src={enrollQrCode}
                    alt="Authenticator setup QR code"
                    className="w-44 h-44 object-contain"
                  />
                </div>
              )}

              {enrollSecret && (
                <div className="rounded-[10px] bg-bg border border-border p-3 text-xs">
                  <div className="text-ink-muted">Manual setup key</div>
                  <div className="mt-1 font-mono text-ink break-all select-all">
                    {enrollSecret}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="enroll-totp" className="block text-sm font-medium text-ink mb-1.5">
                  6-digit verification code
                </label>
                <input
                  id="enroll-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-center text-lg tracking-[0.35em] font-mono tabular-nums focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{busy ? 'Verifying…' : 'Enable & verify 2FA'}</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 text-sm text-ink-muted hover:text-ink py-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Cancel &amp; sign out</span>
              </button>
            </form>
          )}

          {stage === 'mfa-verify' && (
            <form
              onSubmit={(e) => handleVerifyMfa(e, verifyFactorId)}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-ink">
                  Two-factor verification
                </h1>
                <p className="mt-1.5 text-sm text-ink-muted">
                  Enter the current 6-digit code from your authenticator app to unlock the admin dashboard.
                </p>
              </div>

              <div>
                <label htmlFor="verify-totp" className="block text-sm font-medium text-ink mb-1.5">
                  Authenticator code
                </label>
                <input
                  id="verify-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-center text-lg tracking-[0.35em] font-mono tabular-nums focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{busy ? 'Verifying…' : 'Verify & open dashboard'}</span>
              </button>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-2 text-sm text-ink-muted hover:text-ink py-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
