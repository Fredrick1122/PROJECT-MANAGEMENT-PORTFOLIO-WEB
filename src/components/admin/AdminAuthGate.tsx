import { useState, useEffect, type FormEvent } from 'react';
import { Lock, ArrowLeft, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';

export type AdminAuthSource = 'env' | 'setup';

interface AdminAuthGateProps {
  onNavigateHome: () => void;
  onUnlocked: (token: string, source: AdminAuthSource) => void;
}

type GateStage = 'checking' | 'setup' | 'login' | 'error';

export function AdminAuthGate({ onNavigateHome, onUnlocked }: AdminAuthGateProps) {
  const [stage, setStage] = useState<GateStage>('checking');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkStatus = async () => {
    setStage('checking');
    setError(null);
    try {
      const res = await fetch('/api/admin/status', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error('Could not reach the authentication server.');
      }
      const data = (await res.json()) as { configured?: boolean; source?: string };
      setStage(data.configured ? 'login' : 'setup');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to check admin lock status. Please try again.'
      );
      setStage('error');
    }
  };

  useEffect(() => {
    void checkStatus();
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Please enter the admin password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as {
        token?: string;
        source?: AdminAuthSource;
        error?: string;
      };
      if (res.status === 409) {
        setPassword('');
        setStage('setup');
        return;
      }
      if (!res.ok || !data.token) {
        setError(data.error || 'Incorrect password.');
        return;
      }
      setPassword('');
      onUnlocked(data.token, data.source === 'env' ? 'env' : 'setup');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ password, confirmPassword }),
      });
      const data = (await res.json()) as {
        token?: string;
        source?: AdminAuthSource;
        error?: string;
      };
      if (res.status === 409) {
        setPassword('');
        setConfirmPassword('');
        setError(data.error || 'A password is already set. Please enter it to unlock.');
        setStage('login');
        return;
      }
      if (!res.ok || !data.token) {
        setError(data.error || 'Could not save admin password.');
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onUnlocked(data.token, data.source === 'env' ? 'env' : 'setup');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col text-ink">
      <header className="relative bg-[#0E1230] border-b border-divider">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-link shrink-0" aria-hidden="true" />
            <span className="text-base font-semibold text-ink">Admin Access</span>
          </div>
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-[8px] border border-[#5B7CFA] bg-transparent text-ink text-sm font-semibold hover:bg-[#5B7CFA]/15 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to portfolio</span>
          </button>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB]"
          aria-hidden="true"
        />
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-xl shadow-[#0E1230]/40">
          {stage === 'checking' && (
            <div className="py-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-full border border-border bg-[#0E1230] flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-link animate-pulse" aria-hidden="true" />
              </div>
              <p className="text-sm text-ink-muted">Checking admin access…</p>
            </div>
          )}

          {stage === 'error' && (
            <div className="space-y-5 text-center">
              <div className="w-12 h-12 rounded-xl border border-highlight/50 bg-[#0E1230] flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6 text-highlight" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-ink">Unable to connect</h1>
                <p className="mt-2 text-sm text-ink-muted">
                  {error || 'Could not reach the authentication server.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void checkStatus()}
                className="w-full px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Try again
              </button>
            </div>
          )}

          {stage === 'setup' && (
            <form onSubmit={handleSetup} className="space-y-5" noValidate>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl border border-border bg-[#0E1230] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-link" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-ink">Set admin password</h1>
                  <p className="mt-1 text-sm text-ink-muted">
                    Create a password to lock your admin dashboard. You will only need this password to open it.
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[10px] border border-highlight/60 bg-[#0E1230] px-3.5 py-2.5 text-sm text-highlight"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label htmlFor="admin-setup-password" className="block text-sm font-medium text-ink mb-1.5">
                    New password
                  </label>
                  <div className="relative">
                    <input
                      id="admin-setup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      autoFocus
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm placeholder:text-ink-muted/60 focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-ink-muted hover:text-ink cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="admin-setup-confirm" className="block text-sm font-medium text-ink mb-1.5">
                    Confirm password
                  </label>
                  <input
                    id="admin-setup-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm placeholder:text-ink-muted/60 focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Saving password…' : 'Set password & open dashboard'}
              </button>
            </form>
          )}

          {stage === 'login' && (
            <form onSubmit={handleLogin} className="space-y-5" noValidate>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl border border-border bg-[#0E1230] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-link" aria-hidden="true" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-ink">Admin Dashboard</h1>
                  <p className="mt-1 text-sm text-ink-muted">
                    Enter your admin password to unlock and manage your portfolio.
                  </p>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-[10px] border border-highlight/60 bg-[#0E1230] px-3.5 py-2.5 text-sm text-highlight"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-ink mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-3.5 py-2.5 pr-11 min-h-[44px] rounded-[10px] border border-border bg-bg text-ink text-sm placeholder:text-ink-muted/60 focus-visible:border-link focus-visible:outline-2 focus-visible:outline-link/30"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full px-4 py-2.5 min-h-[44px] rounded-[8px] bg-gradient-to-r from-[#5B7CFA] to-[#3DD9EB] text-[#0E1230] text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {busy ? 'Unlocking…' : 'Unlock dashboard'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
