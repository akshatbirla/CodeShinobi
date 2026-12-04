import { useState, type FormEvent } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { GradientText } from './reactbits/GradientText';

interface PasswordGateProps {
  hasPassword: boolean;
  onUnlock: (password: string, isSetup: boolean) => Promise<string | null>;
}

export function PasswordGate({ hasPassword, onUnlock }: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (!hasPassword && password !== confirm) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const err = await onUnlock(password, !hasPassword);
    setSubmitting(false);
    if (err) setError(err);
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
      <div className="glass-panel w-full max-w-md rounded-3xl border border-amber-500/30 p-7 text-center shadow-2xl sm:p-9">
        {/* Logo + EXP Orb */}
        <div className="relative mx-auto mb-5 flex w-fit items-center justify-center">
          <img
            src="/images/logo.png"
            alt="Java + DSA Logo"
            className="h-32 w-32 rounded-full border-2 border-amber-500/40 object-cover shadow-[0_0_30px_rgba(220,38,38,0.35)]"
          />
          <img
            src="/images/exp-orb.png"
            alt="EXP Orb"
            className="animate-orb-pulse absolute -bottom-2 -right-2 h-12 w-12 rounded-full border border-amber-400/50 object-cover"
          />
        </div>

        <h1 className="font-display text-2xl font-bold tracking-wider sm:text-3xl">
          <GradientText>CodeShinobi</GradientText>
        </h1>
        <p className="mt-1.5 text-xs uppercase tracking-[0.22em] text-zinc-400">
          Java + DSA • Akshat&apos;s Private Quest Tracker
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4 text-left">
          <div className="rounded-xl border border-red-900/50 bg-red-950/25 px-3.5 py-2.5 text-xs text-zinc-300">
            {hasPassword ? (
              <span className="flex items-center gap-2">
                <Lock className="h-4 w-4 shrink-0 text-amber-400" />
                Enter your password to unlock your saved progress.
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                First time here! Set your private password. Use the same password on phone &amp;
                laptop.
              </span>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              {hasPassword ? 'Password' : 'Create Password'}
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                autoFocus
                className="w-full rounded-xl border border-zinc-700/80 bg-black/60 px-4 py-3 pr-11 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-amber-300"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {!hasPassword && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Confirm Password
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password..."
                className="w-full rounded-xl border border-zinc-700/80 bg-black/60 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400"
              />
            </div>
          )}

          {error && (
            <p className="rounded-lg border border-red-700/60 bg-red-950/50 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-red-800 via-red-700 to-amber-600 px-5 py-3 text-sm font-semibold tracking-wide text-white shadow-lg transition hover:brightness-110 active:scale-[0.97] disabled:opacity-60"
          >
            {submitting
              ? 'Unlocking...'
              : hasPassword
                ? 'Unlock Quest Tracker'
                : 'Set Password & Start'}
          </button>
        </form>
      </div>
    </div>
  );
}
