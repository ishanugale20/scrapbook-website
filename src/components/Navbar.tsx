import { useEffect, useRef, useState } from 'react';
import type { AuthUser } from '../lib/supabase';

export type PanelTopic =
  | 'Labs'
  | 'Studio'
  | 'Openings'
  | 'Shop'
  | 'Get in touch'
  | 'Pitch us an idea'
  | 'Come work here'
  | 'Send a brief hello'
  | 'See how we operate';

interface NavbarProps {
  user: AuthUser | null;
  authLoading: boolean;
  onOpenLogin: () => void;
  onOpenFeedback: () => void;
  onLogout: () => Promise<void> | void;
}

const SECTION_LINKS: Array<{ label: string; href: string }> = [
  { label: 'Home', href: '#top' },
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Early Access', href: '#early-access' },
  { label: 'Feedback', href: '#feedback' },
];

const HIDE_DELAY_MS = 280;
const TRIGGER_PADDING_PX = 18;

export function Navbar({
  user,
  authLoading,
  onOpenLogin,
  onOpenFeedback,
  onLogout,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [scrolledOut, setScrolledOut] = useState(false);
  const [menuRevealed, setMenuRevealed] = useState(false);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const profileDropdownRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const clearHideTimer = () => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!user) {
      setProfileMenuOpen(false);
    }
  }, [user]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.min(260, window.innerHeight * 0.45);
      const isOut = window.scrollY > threshold;
      setScrolledOut(isOut);
      if (!isOut) {
        clearHideTimer();
        setMenuRevealed(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!scrolledOut) {
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      const container = menuContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const insideTriggerZone =
        event.clientX >= rect.left - TRIGGER_PADDING_PX &&
        event.clientX <= rect.right + TRIGGER_PADDING_PX &&
        event.clientY >= rect.top - TRIGGER_PADDING_PX &&
        event.clientY <= rect.bottom + TRIGGER_PADDING_PX;

      if (insideTriggerZone || profileMenuOpen) {
        clearHideTimer();
        setMenuRevealed(true);
      } else if (menuRevealed && hideTimerRef.current === null) {
        hideTimerRef.current = window.setTimeout(() => {
          setMenuRevealed(false);
          hideTimerRef.current = null;
        }, HIDE_DELAY_MS);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearHideTimer();
    };
  }, [scrolledOut, menuRevealed, profileMenuOpen]);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const isMenuVisible = !scrolledOut || menuRevealed || profileMenuOpen;
  const accountStatusLabel = user?.emailConfirmedAt
    ? 'Verified'
    : 'Pending verification';

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-10 px-5 sm:px-8 py-4 sm:py-5 flex justify-between items-start gap-6 pointer-events-none">
        {/* Left: Scrapbook Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#top');
          }}
          className={`pointer-events-auto flex items-center gap-3 whitespace-nowrap shrink-0 transition-all duration-300 ${
            scrolledOut
              ? 'bg-black/75 backdrop-blur-md px-3.5 py-1.5 border border-white/10'
              : ''
          }`}
        >
          <span
            className="text-[21px] sm:text-[26px] tracking-tight text-white"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Scrapbook
          </span>
          <span
            aria-hidden="true"
            className="text-[25px] sm:text-[30px] text-white select-none leading-none"
            style={{ letterSpacing: '-0.02em' }}
          >
            ✳︎
          </span>
        </a>

        {/* Right: Account / Login + Row-wise Navigation Links below (desktop) */}
        <div
          ref={menuContainerRef}
          onMouseEnter={() => {
            if (scrolledOut) {
              clearHideTimer();
              setMenuRevealed(true);
            }
          }}
          onMouseLeave={() => {
            if (scrolledOut && !profileMenuOpen) {
              clearHideTimer();
              hideTimerRef.current = window.setTimeout(() => {
                setMenuRevealed(false);
                hideTimerRef.current = null;
              }, HIDE_DELAY_MS);
            }
          }}
          onFocus={() => {
            if (scrolledOut) {
              clearHideTimer();
              setMenuRevealed(true);
            }
          }}
          onBlur={(e) => {
            if (
              scrolledOut &&
              !profileMenuOpen &&
              !e.currentTarget.contains(e.relatedTarget as Node | null)
            ) {
              clearHideTimer();
              setMenuRevealed(false);
            }
          }}
          className={`hidden md:flex flex-col items-end transition-all duration-300 ${
            isMenuVisible ? 'pointer-events-auto' : 'pointer-events-none'
          } ${
            scrolledOut
              ? isMenuVisible
                ? 'bg-black/85 backdrop-blur-md px-5 py-3.5 border border-white/15'
                : 'px-5 py-3.5 border border-transparent'
              : 'px-2'
          }`}
        >
          {/* Account / Login Item (stagger index 0) */}
          <div
            ref={profileDropdownRef}
            className="nav-stagger-item relative"
            style={{
              opacity: isMenuVisible ? 1 : 0,
              transform: isMenuVisible ? 'translateY(0px)' : 'translateY(-6px)',
              transitionDelay: scrolledOut
                ? isMenuVisible
                  ? '0ms'
                  : '150ms'
                : '0ms',
            }}
          >
            {authLoading ? (
              <span
                aria-live="polite"
                className="inline-block px-1.5 text-[16px] lg:text-[18px] text-white/50 whitespace-nowrap select-none"
              >
                Checking...
              </span>
            ) : user ? (
              <>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Account menu for ${user.fullName}`}
                  className="nav-item-scale inline-flex items-center gap-2 px-1.5 py-0.5 text-[16px] lg:text-[18px] text-white/95 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c1.8-3.6 5-5.5 8-5.5s6.2 1.9 8 5.5" />
                  </svg>
                  <span className="max-w-[160px] truncate underline underline-offset-4">
                    {user.fullName}
                  </span>
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account details"
                    className="absolute right-0 top-full mt-2.5 w-64 bg-black/95 border border-white/20 backdrop-blur-md p-4 text-left z-30"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[11px] uppercase tracking-wider text-white/45">
                        Creator
                      </p>
                      <p className="text-[15px] text-white truncate">
                        {user.fullName}
                      </p>
                      <p className="text-[12px] text-white/65 truncate">
                        {user.email}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between gap-3 text-[12px]">
                      <span className="text-white/50">Account status</span>
                      <span className="text-white/90">{accountStatusLabel}</span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/15 flex flex-col gap-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onOpenFeedback();
                        }}
                        className="w-full text-left text-[13px] text-white/85 hover:text-white py-1 cursor-pointer transition-colors"
                      >
                        Coming Soon Feedback
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={async () => {
                          setProfileMenuOpen(false);
                          await onLogout();
                        }}
                        className="w-full text-left text-[13px] text-white/70 hover:text-white py-1 underline underline-offset-2 cursor-pointer transition-colors"
                      >
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenLogin();
                }}
                className="nav-item-scale inline-block px-1.5 text-[20px] lg:text-[22px] text-white/95 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Login
              </button>
            )}
          </div>

          <nav aria-label="Primary" className="mt-3 flex flex-col items-end gap-2">
            {SECTION_LINKS.map((item, index) => {
              const showDelay = scrolledOut
                ? `${(index + 1) * 38}ms`
                : '0ms';
              const hideDelay = scrolledOut
                ? `${(SECTION_LINKS.length - 1 - index) * 22}ms`
                : '0ms';

              return (
                <div
                  key={item.label}
                  className="nav-stagger-item"
                  style={{
                    opacity: isMenuVisible ? 1 : 0,
                    transform: isMenuVisible
                      ? 'translateY(0px)'
                      : 'translateY(-6px)',
                    transitionDelay: isMenuVisible ? showDelay : hideDelay,
                  }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.href);
                    }}
                    className="nav-item-scale inline-block px-1.5 py-0.5 text-right text-[16px] lg:text-[18px] text-white/85 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {item.label}
                  </a>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="pointer-events-auto md:hidden flex flex-col justify-center items-center gap-[5px] p-2 -mr-2 cursor-pointer"
        >
          <span
            className={`w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'rotate-45 translate-y-[7px]' : ''
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? 'opacity-0' : ''
            }`}
          />
          <span
            className={`w-6 h-[2px] bg-white transition-all duration-300 ${
              menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
            }`}
          />
        </button>
      </header>

      {/* Mobile overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`fixed inset-0 z-[9] bg-black/90 backdrop-blur-md flex flex-col justify-center items-start px-8 gap-6 md:hidden transition-opacity duration-300 ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {SECTION_LINKS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            tabIndex={menuOpen ? 0 : -1}
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(item.href);
            }}
            className="nav-item-scale text-[28px] font-medium text-white"
          >
            {item.label}
          </a>
        ))}

        {authLoading ? (
          <span className="text-[20px] text-white/50">Checking...</span>
        ) : user ? (
          <div className="pt-2 border-t border-white/20 w-full max-w-xs space-y-3">
            <div className="space-y-0.5">
              <p className="text-[18px] font-medium text-white">
                {user.fullName}
              </p>
              <p className="text-[14px] text-white/65 truncate">{user.email}</p>
              <p className="text-[12px] text-white/50">
                Status: {accountStatusLabel}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => {
                  setMenuOpen(false);
                  onOpenFeedback();
                }}
                className="text-[16px] text-white underline underline-offset-4 cursor-pointer"
              >
                Feedback Form
              </button>
              <button
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={async () => {
                  setMenuOpen(false);
                  await onLogout();
                }}
                className="text-[16px] text-white/75 underline underline-offset-4 cursor-pointer"
              >
                Log out
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => {
              setMenuOpen(false);
              onOpenLogin();
            }}
            className="nav-item-scale text-[28px] font-medium text-white underline underline-offset-4 cursor-pointer"
          >
            Login
          </button>
        )}
      </div>
    </>
  );
}
