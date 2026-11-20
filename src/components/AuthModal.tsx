import { FormEvent, useEffect, useState } from 'react';
import {
  isSupabaseConfigured,
  resendConfirmationEmail,
  signInWithEmail,
  signOut,
  signUpWithEmail,
  type AuthCallbackResult,
  type AuthSession,
  type SupabaseResult,
} from '../lib/supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess?: () => void;
  session: AuthSession | null;
  onSessionChange: (session: AuthSession | null) => void;
  callbackNotice: AuthCallbackResult | null;
  onClearCallbackNotice: () => void;
}

type AuthMode = 'login' | 'signup';

export function AuthModal({
  open,
  onClose,
  onAuthSuccess,
  session,
  onSessionChange,
  callbackNotice,
  onClearCallbackNotice,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [result, setResult] = useState<SupabaseResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setResult(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setResult(null);
    onClearCallbackNotice();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setResult(null);
    onClearCallbackNotice();

    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your name or creator handle.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setError('');
    setSubmitting(true);

    const response =
      mode === 'login'
        ? await signInWithEmail({ email: email.trim(), password })
        : await signUpWithEmail({
            email: email.trim(),
            password,
            fullName: fullName.trim(),
          });

    setSubmitting(false);
    setResult(response);

    if (response.ok && !response.requiresConfirmation) {
      onAuthSuccess?.();
    }
  };

  const handleResend = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter your email address above first.');
      return;
    }
    setError('');
    setResending(true);
    const response = await resendConfirmationEmail(email.trim());
    setResending(false);
    setResult(response);
  };

  const handleSignOut = async () => {
    await signOut();
    onSessionChange(null);
    onClearCallbackNotice();
    setResult(null);
  };

  const supabaseReady = isSupabaseConfigured();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-md px-5 py-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md border border-white/20 bg-black/95 text-white p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-[12px] text-white/50 mb-1">
              Scrapbook Account · Supabase Auth Ready
            </p>
            <h2
              id="auth-modal-title"
              className="text-[24px] sm:text-[28px] tracking-tight text-white"
              style={{ fontFamily: 'var(--font-heading)' }}
            >
              {session
                ? 'Signed in'
                : mode === 'login'
                ? 'Log in'
                : 'Create account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="text-white/70 hover:text-white transition-colors text-[22px] leading-none px-2 py-1 cursor-pointer"
          >
            ×
          </button>
        </div>

        {callbackNotice && (
          <div
            role="status"
            className="border border-white/30 bg-neutral-950 p-3.5 text-[13px] text-white/90 mb-5"
          >
            {callbackNotice.message}
          </div>
        )}

        {session ? (
          <div className="space-y-5">
            <div className="border border-white/20 bg-neutral-950 p-4 space-y-1">
              <p className="text-[12px] text-white/50">Active account</p>
              <p className="text-[15px] text-white">{session.user.email}</p>
              {session.user.fullName && (
                <p className="text-[13px] text-white/65">
                  {session.user.fullName}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center text-white/75 border border-white/25 rounded-full text-[14px] px-4 py-2 hover:border-white hover:text-white transition-colors cursor-pointer"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={() => onAuthSuccess?.()}
                className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                Continue to Feedback
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 border border-white/20 p-1 mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 text-[14px] transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-black'
                    : 'bg-transparent text-white/70 hover:text-white'
                }`}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`py-2 text-[14px] transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-black'
                    : 'bg-transparent text-white/70 hover:text-white'
                }`}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="block text-[13px] text-white/70 mb-1.5"
                  >
                    Creator name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your channel or name"
                    className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="block text-[13px] text-white/70 mb-1.5"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="creator@channel.com"
                  className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="auth-password"
                    className="block text-[13px] text-white/70"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-[12px] text-white/60 hover:text-white underline underline-offset-2 cursor-pointer"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-transparent border border-white/25 px-3.5 py-2.5 text-[15px] text-white placeholder:text-white/35 focus:outline-none focus:border-white transition-colors"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-[13px] text-white underline underline-offset-2"
                >
                  {error}
                </p>
              )}

              {result && (
                <div
                  role="status"
                  className="border border-white/30 bg-neutral-950 p-3.5 text-[13px] text-white/85 space-y-2"
                >
                  <p>{result.message}</p>
                  {result.emailNotConfirmed && (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={resending}
                      className="text-[12px] text-white underline underline-offset-2 hover:opacity-75 cursor-pointer disabled:opacity-50"
                    >
                      {resending
                        ? 'Sending verification email...'
                        : 'Resend verification email'}
                    </button>
                  )}
                </div>
              )}

              <p className="text-[12px] text-white/45 pt-1">
                {supabaseReady
                  ? 'Supabase Auth connected.'
                  : 'UI ready for Supabase Auth. Authentication is inactive until Supabase credentials are connected.'}
              </p>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center justify-center text-white/75 border border-white/25 rounded-full text-[14px] px-4 py-2 hover:border-white hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[14px] px-5 py-2 hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer whitespace-nowrap disabled:opacity-50"
                >
                  {submitting
                    ? 'Checking...'
                    : mode === 'login'
                    ? 'Log in'
                    : 'Sign up'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
