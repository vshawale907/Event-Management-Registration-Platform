import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, ListChecks, LogOut, Shield } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { resolveAssetUrl } from '../../utils/assets';

const getInitials = (name) =>
  String(name || 'Org')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'O';

export default function UserMenu() {
  const { organization, logout, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!organization) {
    return null;
  }

  const logoUrl = resolveAssetUrl(organization.logo);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.info('Signed out successfully');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
      setOpen(false);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-xl border border-surface-border bg-surface px-2.5 py-1.5 text-left transition hover:bg-surface-muted focus:outline-none focus:ring-2 focus:ring-brand-200"
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={organization.name}
            className="h-7 w-7 rounded-lg object-cover"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-100 text-xs font-bold text-brand-700">
            {getInitials(organization.name)}
          </span>
        )}
        <span className="hidden max-w-[140px] truncate text-sm font-semibold text-ink sm:block">
          {organization.name}
        </span>
        <ChevronDown className="h-4 w-4 text-ink-subtle" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl border border-surface-border bg-surface p-1.5 shadow-elevated z-40"
        >
          <div className="border-b border-surface-border px-3 py-2.5">
            <p className="truncate text-sm font-semibold text-ink">
              {organization.name}
            </p>
            <p className="truncate text-xs text-ink-muted">{organization.email}</p>
          </div>

          <div className="py-1">
            <Link
              to="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-muted transition hover:bg-surface-subtle hover:text-ink"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>
            <Link
              to="/events"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-muted transition hover:bg-surface-subtle hover:text-ink"
            >
              <ListChecks className="h-4 w-4" />
              <span>Events</span>
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-muted transition hover:bg-surface-subtle hover:text-ink"
              >
                <Shield className="h-4 w-4" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>

          <div className="border-t border-surface-border pt-1">
            <button
              type="button"
              role="menuitem"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
