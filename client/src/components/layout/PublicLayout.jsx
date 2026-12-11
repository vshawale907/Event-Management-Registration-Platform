import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { CalendarDays, Menu, X } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import UserMenu from './UserMenu';

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-surface-muted text-ink">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <header className="sticky top-0 z-30 border-b border-surface-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="text-lg tracking-tight">EventCraft</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium md:flex"
          >
            <Link to="/" className="text-ink-muted transition hover:text-ink">
              Home
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-ink-muted transition hover:text-ink"
                >
                  Dashboard
                </Link>
                <UserMenu />
              </>
            ) : (
              <>
                <Link to="/login" className="text-ink-muted transition hover:text-ink">
                  Organizer Login
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-brand-600 px-4 py-2 text-white shadow-sm transition hover:bg-brand-700"
                >
                  Create Event
                </Link>
              </>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-nav"
            className="rounded-lg p-2 text-ink-muted hover:bg-surface-subtle md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="public-mobile-nav"
            aria-label="Mobile navigation"
            className="border-t border-surface-border bg-surface px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-ink-muted hover:bg-surface-subtle hover:text-ink"
              >
                Home
              </Link>
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-brand-600 px-3 py-2 text-center text-white"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-ink-muted hover:bg-surface-subtle hover:text-ink"
                  >
                    Organizer Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-brand-600 px-3 py-2 text-center text-white"
                  >
                    Create Event
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="border-t border-surface-border bg-surface py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <p>EventCraft — Event Management &amp; Registration Platform</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-ink">
              Organizer Portal
            </Link>
            <Link to="/admin/login" className="hover:text-ink">
              Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
