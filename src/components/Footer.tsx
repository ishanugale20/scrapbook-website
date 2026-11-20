import type { AuthUser } from '../lib/supabase';

interface FooterProps {
  user: AuthUser | null;
  authLoading: boolean;
  onOpenLogin: () => void;
  onOpenFeedback: () => void;
  onLogout: () => void;
}

export function Footer({
  user,
  authLoading,
  onOpenLogin,
  onOpenFeedback,
  onLogout,
}: FooterProps) {
  return (
    <footer className="relative z-[1] bg-black text-white border-t border-white/15 px-5 sm:px-8 md:px-10 py-10 sm:py-12">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <span
            className="text-[18px] tracking-tight text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Scrapbook
          </span>
          <span
            aria-hidden="true"
            className="text-[20px] text-white select-none leading-none"
            style={{ letterSpacing: '-0.02em' }}
          >
            ✳︎
          </span>
          <span aria-hidden="true" className="text-white/40">
            ·
          </span>
          <span className="text-[14px] text-white/60">
            Stop Editing. Start Creating.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[14px] text-white/65">
          <a href="#top" className="hover:text-white transition-colors">
            Home
          </a>
          <a href="#features" className="hover:text-white transition-colors">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-white transition-colors">
            How It Works
          </a>
          <a href="#pricing" className="hover:text-white transition-colors">
            Pricing
          </a>
          <a href="#early-access" className="hover:text-white transition-colors">
            Early Access
          </a>
          <a href="#feedback" className="hover:text-white transition-colors">
            Feedback
          </a>
          {authLoading ? (
            <span className="text-white/45">Checking...</span>
          ) : user ? (
            <>
              <button
                type="button"
                onClick={onOpenFeedback}
                className="underline underline-offset-2 hover:text-white transition-colors cursor-pointer"
              >
                {user.fullName}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="underline underline-offset-2 hover:text-white transition-colors cursor-pointer"
              >
                Log out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="underline underline-offset-2 hover:text-white transition-colors cursor-pointer"
            >
              Login
            </button>
          )}
          <a
            href="mailto:deluludevs07@gmail.com"
            className="underline underline-offset-2 hover:text-white transition-colors"
          >
            deluludevs07@gmail.com
          </a>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-white/10">
        <p className="text-[13px] text-white/50">Made by Delulu Devs</p>
      </div>
    </footer>
  );
}
