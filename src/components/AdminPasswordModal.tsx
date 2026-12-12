import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { parseJsonSafely } from '../utils/googleSheets';

interface AdminPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  authToken: string;
  onTokenUpdated: (newToken: string) => void;
}

export const AdminPasswordModal: React.FC<AdminPasswordModalProps> = ({
  isOpen,
  onClose,
  authToken,
  onTokenUpdated,
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccess(false);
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
    setSuccess(false);

    if (!currentPassword) {
      setError('Please enter your current admin password.');
      return;
    }
    if (newPassword.trim().length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const parsed = await parseJsonSafely<{
        ok?: boolean;
        token?: string;
        error?: string;
      }>(res, 'Could not update admin password.');
      if (!parsed.data || !parsed.data.token) {
        setError(parsed.errorMessage || 'Could not update admin password.');
        setSubmitting(false);
        return;
      }

      onTokenUpdated(parsed.data.token);
      setSuccess(true);
      setSubmitting(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Network error while updating password.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-[2px] blue:bg-blue-950/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-password-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl blue:border-blue-200 dark:border-emerald-800/60 dark:bg-[#0e1e1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 blue:bg-blue-50 blue:text-blue-600 dark:bg-emerald-900/50 dark:text-emerald-300">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="update-password-title"
                className="text-base font-bold text-emerald-950 blue:text-blue-950 dark:text-emerald-50"
              >
                Update Admin Password
              </h2>
              <p className="text-xs text-emerald-700/80 blue:text-slate-600 dark:text-emerald-300/80">
                Change the coordinator password used to unlock restricted tabs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-700/70 hover:bg-emerald-50 blue:text-blue-700/70 blue:hover:bg-blue-50 dark:text-emerald-300/70 dark:hover:bg-emerald-900/40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-emerald-900 dark:text-emerald-200">
              Current Password
            </label>
            <div className="relative mt-1">
              <input
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className="h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 pr-10 text-sm text-emerald-950 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-50"
              />
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-700/60 dark:text-emerald-300/60"
              >
                {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-emerald-900 dark:text-emerald-200">
              New Password (min. 6 characters)
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              className="mt-1 h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-950 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-50"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-emerald-900 dark:text-emerald-200">
              Confirm New Password
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="mt-1 h-10 w-full rounded-lg border border-emerald-200 bg-white px-3 text-sm text-emerald-950 focus:border-emerald-600 focus:outline-none dark:border-emerald-800 dark:bg-[#071310] dark:text-emerald-50"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Admin password updated and saved securely.</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-lg px-4 text-xs font-medium text-emerald-800 hover:bg-emerald-50 blue:text-blue-800 blue:hover:bg-blue-50 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 rounded-lg bg-emerald-600 px-4 text-xs font-semibold text-white transition-all hover:bg-emerald-700 hover:shadow-md disabled:opacity-60 blue:bg-blue-600 blue:hover:bg-blue-700"
            >
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
