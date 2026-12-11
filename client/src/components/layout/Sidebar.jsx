import { Link, NavLink, useParams } from 'react-router-dom';
import {
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  ListChecks,
  Settings,
  Shield,
  Ticket,
  X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const PRIMARY_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/events', label: 'Events', icon: ListChecks },
  { to: '/events/new', label: 'Create Event', icon: CalendarPlus },
];

export default function Sidebar({ onCloseMobile }) {
  const { organization, isAdmin } = useAuth();
  const { id: eventId } = useParams();

  const linkClass = ({ isActive }) =>
    [
      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
      isActive
        ? 'bg-brand-50 text-brand-700'
        : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
    ].join(' ');

  const eventNav = eventId
    ? [
        { to: `/events/${eventId}/manage`, label: 'Manage & Attendees', icon: Settings },
        { to: `/events/${eventId}/tickets`, label: 'Tickets & Limits', icon: Ticket },
        { to: `/events/${eventId}/form`, label: 'Form Builder', icon: FileText },
        { to: `/events/${eventId}/landing`, label: 'Landing Builder', icon: LayoutTemplate },
        { to: `/events/${eventId}/preview`, label: 'Full Preview', icon: ExternalLink },
      ]
    : [];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-surface-border px-5">
        <Link
          to="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 font-bold text-ink"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white shadow-sm">
            <CalendarDays className="h-4 w-4" />
          </span>
          <span className="text-base tracking-tight">EventCraft</span>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-ink-subtle hover:bg-surface-subtle lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Workspace
          </p>
          <nav className="space-y-1">
            {PRIMARY_NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/events'}
                onClick={onCloseMobile}
                className={linkClass}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {eventNav.length > 0 && (
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Selected Event
            </p>
            <nav className="space-y-1">
              {eventNav.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onCloseMobile}
                  className={linkClass}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        {isAdmin && (
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              Administration
            </p>
            <NavLink to="/admin" onClick={onCloseMobile} className={linkClass}>
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </NavLink>
          </div>
        )}
      </div>

      {organization && (
        <div className="border-t border-surface-border p-4">
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="truncate text-xs font-semibold text-ink">
              {organization.name}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-ink-subtle">
              {organization.email}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
