import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { parseJsonSafely } from '../utils/googleSheets';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (token: string) => void;
  targetDescription?: string;
}

interface AuthStatusResponse {
  configured: boolean;
  needsSetup: boolean;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onAuthenticated,
  targetDescription,
}) => {
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setConfirmPassword('');
    setError(null);
    setLoadingStatus(true);

    let active = true;
    fetch('/api/auth/status')
      .then((res) =>
        parseJsonSafely<AuthStatusResponse>(
          res,
          'Unable to reach the authentication server. Please try again.'
        )
      )
      .then((parsed) => {
        if (!active) return;
        if (parsed.data) {
          setNeedsSetup(Boolean(parsed.data.needsSetup));
        } else {
          setError(parsed.errorMessage || 'Unable to verify authentication status.');
        }
        setLoadingStatus(false);
      })
      .catch(() => {
        if (!active) return;
        setError('Unable to reach the authentication server. Please try again.');
        setLoadingStatus(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsSetup) {
      if (password.trim().length < 6) {
        setError('Please choose a password with at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!password) {
      setError('Please enter the admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const parsed = await parseJsonSafely<{ token?: string; error?: string }>(
        res,
        'Authentication failed.'
      );
      if (!parsed.data || !parsed.data.token) {
        setError(parsed.errorMessage || 'Authentication failed.');
        setSubmitting(false);
        return;
      }

      setSubmitting(false);
      onAuthenticated(parsed.data.token);
    } catch {
      setError('Network error while verifying password. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-[2px] blue:bg-blue-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl sm:p-7 blue:border-blue-200 dark:border-emerald-800/60 dark:bg-[#0e1e1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm blue:from-blue-600 blue:to-sky-500">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="admin-login-title"
                className="text-base font-bold tracking-tight text-emerald-950 blue:text-blue-950 dark:text-emerald-50"
              >
                {needsSetup ? 'Set Admin Password' : 'Admin Access Required'}
              </h2>
              <p className="text-xs text-emerald-700/80 blue:text-blue-700 dark:text-emerald-300/80">
                Chalo Trip Pe Araku · Coordinator Unlock
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-700/70 transition-colors hover:bg-emerald-50 hover:text-emerald-950 blue:text-blue-700/70 blue:hover:bg-blue-50 blue:hover:text-blue-950 dark:text-emerald-300/70 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 blue:border-blue-200 blue:bg-blue-50/75 blue:text-blue-950 dark:border-emerald-800/50 dark:bg-emerald-950/50 dark:text-emerald-200">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 blue:text-blue-600 dark:text-emerald-400" />
            <p className="leading-relaxed">
              {targetDescription
                ? `Sign in as admin to open ${targetDescription}. Public visitors can view Overview analytics and the Places Guide.`
                : 'Overview analytics and the Places Guide are public. Individual student choices, names, advice, and trip planning tabs require the admin password.'}
            </p>
          </div>
        </div>

        {loadingStatus ? (
          <div className="mt-5 space-y-3" aria-busy="true">
            <div className="h-10 animate-pulse rounded-lg bg-emerald-100/70 blue:bg-blue-100/70 dark:bg-emerald-900/30" />
            <div className="h-10 animate-pulse rounded-lg bg-emerald-100/70 blue:bg-blue-100/70 dark:bg-emerald-900/30" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {needsSetup && (
              <p className="text-xs text-emerald-800/80 blue:text-slate-600 dark:text-emerald-300/80">
                No <code className="font-mono">DASHBOARD_PASSWORD</code> environment secret is set yet. Create an admin password below to protect student data.
              </p>
            )}

            <div>
              <label
                htmlFor="admin-password-input"
                className="block text-xs font-medium text-emerald-900 blue:text-blue-950 dark:text-emerald-200"
              >
                {needsSetup ? 'Create Admin Password (min. 6 characters)' : 'Admin Password'}
              </label>
              <div className="relative mt-1.5">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/60 blue:text-blue-600/60 dark:text-emerald-400/60" />
                <input
                  id="admin-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  placeholder="Enter password..."
                  className="h-11 w-full rounded-lg border border-emerald-200 bg-white pl-9 pr-10 text-sm text-emerald-950 placeholder:text-emerald-600/40 focus:border-emerald-600 focus:outline-none blue:border-blue-200 blue:text-slate-900 blue:placeholder:text-slate-400 blue:focus:border-blue-600 dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-emerald-700/60 hover:text-emerald-950 blue:text-blue-700/60 blue:hover:text-blue-950 dark:text-emerald-300/60 dark:hover:text-emerald-50"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label
                  htmlFor="admin-confirm-password"
                  className="block text-xs font-medium text-emerald-900 dark:text-emerald-200"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600/60 dark:text-emerald-400/60" />
                  <input
                    id="admin-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter password..."
                    className="h-11 w-full rounded-lg border border-emerald-200 bg-white pl-9 pr-3 text-sm text-emerald-950 placeholder:text-emerald-600/40 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-50"
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-lg px-4 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 blue:text-blue-800 blue:hover:bg-blue-50 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
              >
                Back to Overview
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-5 text-xs font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-md disabled:opacity-60 blue:bg-blue-600 blue:hover:bg-blue-700"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>
                  {submitting
                    ? 'Verifying...'
                    : needsSetup
                    ? 'Save & Unlock'
                    : 'Unlock Admin Tabs'}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
