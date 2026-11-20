import { useEffect, useState } from 'react';

interface HeroSectionProps {
  authLoading?: boolean;
  onGetStartedFree: () => void;
  onWatchDemo: () => void;
}

const CONTACT_EMAIL = 'deluludevs07@gmail.com';

const BENEFITS = [
  'No Editor Needed',
  'AI-Powered Highlights',
  'Find Best Moments',
];

export function HeroSection({
  authLoading = false,
  onGetStartedFree,
  onWatchDemo,
}: HeroSectionProps) {
  const [buttonsVisible, setButtonsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setButtonsVisible(true);
    }, 400);

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  };

  return (
    <section className="relative z-[1] min-h-screen flex flex-col justify-between px-5 sm:px-8 md:px-10 overflow-hidden">
      {/* Top spacer to keep hero block centered on desktop */}
      <div className="hidden md:block pt-20" aria-hidden="true" />

      {/* Hero content */}
      <div className="max-w-xl relative z-10 mt-auto md:my-auto pt-24 md:pt-0">
        {/* Small label */}
        <p className="text-[13px] sm:text-[15px] text-white/75 mb-3 tracking-wide">
          Turn Long Streams into Viral Clips
        </p>

        {/* Main headline */}
        <h1
          className="text-white tracking-tight text-balance mb-4"
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(28px, 4.5vw, 46px)',
            lineHeight: 1.08,
          }}
        >
          Your stream runs long, but your clips come out strong.
        </h1>

        {/* Description */}
        <p
          className="text-white/80 mb-6"
          style={{
            fontSize: 'clamp(15px, 2.2vw, 18px)',
            lineHeight: 1.45,
          }}
        >
          Let Scrapbook find the best moments, add captions, and turn hours of
          content into ready-to-post clips.
        </p>

        {/* Two buttons */}
        <div
          className="flex flex-wrap items-center gap-3"
          style={{
            opacity: buttonsVisible ? 1 : 0,
            transform: buttonsVisible ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        >
          <button
            type="button"
            onClick={onGetStartedFree}
            disabled={authLoading}
            aria-busy={authLoading}
            className="inline-flex items-center justify-center bg-white text-black border border-white rounded-full text-[13px] sm:text-[15px] px-5 py-[0.4em] whitespace-nowrap hover:bg-black hover:text-white transition-colors duration-200 cursor-pointer disabled:opacity-60"
          >
            {authLoading ? 'Checking Session...' : 'Get Started Free'}
          </button>

          <button
            type="button"
            onClick={onWatchDemo}
            className="inline-flex items-center justify-center text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-5 py-[0.4em] whitespace-nowrap hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer"
          >
            Watch Demo
          </button>
        </div>

        {/* Three small benefit labels */}
        <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] sm:text-[14px] text-white/75">
          {BENEFITS.map((benefit, index) => (
            <span key={benefit} className="inline-flex items-center gap-2.5">
              <span>{benefit}</span>
              {index < BENEFITS.length - 1 && (
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom: Reach us contact pill */}
      <div
        className="relative z-10 pt-8 pb-8 sm:pb-10"
        style={{
          opacity: buttonsVisible ? 1 : 0,
          transform: buttonsVisible ? 'translateY(0)' : 'translateY(8px)',
          transition: 'opacity 0.4s ease, transform 0.4s ease',
        }}
      >
        <button
          type="button"
          onClick={handleCopyEmail}
          aria-label={
            copied
              ? `Copied ${CONTACT_EMAIL} to clipboard`
              : `Copy email address ${CONTACT_EMAIL}`
          }
          className="inline-flex items-center justify-center text-white bg-transparent border border-white rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] whitespace-nowrap gap-2 sm:gap-3 hover:bg-white hover:text-black transition-colors duration-200 cursor-pointer"
        >
          <span>
            Reach us:{' '}
            <span className="underline underline-offset-1">
              {CONTACT_EMAIL}
            </span>
          </span>
          {copied ? (
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2.5 6.2L4.9 8.6L9.5 3.4"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="4"
                y="4"
                width="6.5"
                height="6.5"
                rx="1"
                stroke="currentColor"
                strokeWidth="1.1"
              />
              <path
                d="M8 4V2.5C8 1.94772 7.55228 1.5 7 1.5H2.5C1.94772 1.5 1.5 1.94772 1.5 2.5V7C1.5 7.55228 1.94772 8 2.5 8H4"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            </svg>
          )}
        </button>
      </div>
    </section>
  );
}
