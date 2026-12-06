import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, Moon, Sun, UserRound, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import NotificationBell from './NotificationBell.jsx';
import { ButtonLink } from './ui.jsx';

export function roleHome(role) {
  if (role === 'provider') return '/jobs';
  if (role === 'admin') return '/admin';
  return '/services';
}

export default function Navbar({ onMenuClick, mobileMenuOpen = false, publicPage = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark');
  const accountRef = useRef(null);

  useEffect(() => {
    if (!accountOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [accountOpen]);

  function signOut() {
    logout();
    navigate('/');
  }

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      nextTheme === 'dark' ? '#0E1512' : '#FBF7EF'
    );
    localStorage.setItem('sahulat-theme', nextTheme);
    setTheme(nextTheme);
  }

  const initials = user?.name
    ?.split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <>
      <header className="relative z-50 border-b border-border/80 bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {user && !publicPage && (
              <button
                type="button"
                onClick={onMenuClick}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sageSoft hover:bg-surface2 md:hidden"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-sidebar"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
            <Link to={user && !publicPage ? roleHome(user.role) : '/'} className="inline-flex min-w-0 shrink items-center">
              <img
                src="/brand/sahulat-calligraphy.png"
                alt="Sahulat"
                className="h-8 w-12 shrink-0 object-contain sm:h-9 sm:w-16"
              />
            </Link>
            {user && !publicPage && <span className="hidden border-l border-border pl-4 text-sm capitalize text-muted sm:inline">{user.role}</span>}
          </div>

          {publicPage && (
            <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
              <Link to="/" className="text-sm font-medium text-sageSoft transition-colors hover:text-sage">Home</Link>
              <a href="#services" className="text-sm font-medium text-sageSoft transition-colors hover:text-sage">Services</a>
              <a href="#how-it-works" className="text-sm font-medium text-sageSoft transition-colors hover:text-sage">How it works</a>
            </nav>
          )}

          {publicPage ? (
            <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Account navigation">
              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-9 w-9 place-items-center rounded-xl text-sageSoft transition-colors hover:bg-surface2 hover:text-sage"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <Link to="/login" className="rounded-xl px-2 py-2 text-xs font-medium text-sageSoft hover:text-sage sm:px-3 sm:text-sm">Sign in</Link>
              <ButtonLink to="/register" size="sm" className="px-2.5 py-2 text-[11px] sm:px-3 sm:text-xs">Get started</ButtonLink>
            </nav>
          ) : user ? (
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-surface2 text-sageSoft transition-colors hover:text-sage"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <NotificationBell />
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-xl px-1.5 py-1.5 text-left hover:bg-surface2 sm:px-2"
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-surface2 text-xs font-semibold text-sage">
                    {user.profilePictureUrl
                      ? <img src={user.profilePictureUrl} alt="" className="h-full w-full object-cover" />
                      : initials || <UserRound size={16} />}
                  </span>
                  <span className="hidden max-w-32 sm:block">
                    <span className="block truncate text-sm font-medium text-ivory">{user.name}</span>
                    <span className="block text-[10px] capitalize tracking-wide text-muted">{user.role}</span>
                  </span>
                  <ChevronDown size={15} className="hidden text-muted sm:block" />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 top-full z-[60] mt-2 w-56 overflow-hidden border border-border bg-surface py-1 shadow-soft" role="menu">
                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-sageSoft hover:bg-surface2"
                    >
                      <UserRound size={16} /> Profile settings
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={signOut}
                      className="flex w-full items-center gap-3 border-t border-border px-4 py-3 text-left text-sm text-sageSoft hover:bg-surface2"
                    >
                      <LogOut size={16} /> Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Account navigation">
              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-9 w-9 place-items-center rounded-xl text-sageSoft transition-colors hover:bg-surface2 hover:text-sage"
                aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              <Link to="/login" className="rounded-xl px-2 py-2 text-xs font-medium text-sageSoft hover:text-sage sm:px-3 sm:text-sm">Sign in</Link>
              <ButtonLink to="/register" size="sm" className="px-2.5 py-2 text-[11px] sm:px-3 sm:text-xs">Get started</ButtonLink>
            </nav>
          )}
        </div>
        {publicPage && (
          <nav aria-label="Main navigation" className="flex items-center justify-center gap-7 border-t border-border/70 px-4 py-2 md:hidden">
            <Link to="/" className="text-xs font-medium text-sageSoft transition-colors hover:text-sage">Home</Link>
            <a href="#services" className="text-xs font-medium text-sageSoft transition-colors hover:text-sage">Services</a>
            <a href="#how-it-works" className="text-xs font-medium text-sageSoft transition-colors hover:text-sage">How it works</a>
          </nav>
        )}
      </header>
    </>
  );
}
