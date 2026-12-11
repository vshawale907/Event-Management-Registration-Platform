import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CalendarClock,
  Lock,
  RefreshCw,
  SearchX,
  TicketX,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';
import { Button } from '../ui';

const STATE_CONFIG = {
  cancelled: {
    icon: Ban,
    tone: 'border-red-200 bg-red-50 text-red-900',
    iconTone: 'text-red-600',
    title: 'Event Cancelled',
    getMessage: () =>
      'This event has been cancelled by the organizer and is no longer accepting registrations.',
  },
  closed: {
    icon: Lock,
    tone: 'border-amber-200 bg-amber-50 text-amber-900',
    iconTone: 'text-amber-600',
    title: 'Registrations Closed',
    getMessage: () =>
      'The organizer has closed registrations for this event.',
  },
  sold_out: {
    icon: TicketX,
    tone: 'border-red-200 bg-red-50 text-red-900',
    iconTone: 'text-red-600',
    title: 'Sold Out',
    getMessage: () =>
      'All free spots for this event have been claimed.',
  },
  upcoming: {
    icon: CalendarClock,
    tone: 'border-brand-200 bg-brand-50 text-brand-950',
    iconTone: 'text-brand-600',
    title: 'Registrations Not Open Yet',
    getMessage: (reg) =>
      reg?.registrationStart
        ? `Registrations will open on ${formatDateTime(reg.registrationStart)}.`
        : 'Registrations have not opened yet. Please check back soon.',
  },
  ended: {
    icon: CalendarClock,
    tone: 'border-amber-200 bg-amber-50 text-amber-900',
    iconTone: 'text-amber-600',
    title: 'Registration Window Ended',
    getMessage: (reg) =>
      reg?.registrationEnd
        ? `Registrations closed on ${formatDateTime(reg.registrationEnd)}.`
        : 'The registration deadline for this event has passed.',
  },
};

export function EventAvailabilityBanner({ registration }) {
  if (!registration || registration.isOpen) {
    return null;
  }

  const config = STATE_CONFIG[registration.state] || {
    icon: AlertTriangle,
    tone: 'border-slate-200 bg-slate-100 text-slate-900',
    iconTone: 'text-slate-600',
    title: 'Registrations Unavailable',
    getMessage: () => 'Registrations are currently unavailable for this event.',
  };

  const Icon = config.icon;

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-xl border p-4 ${config.tone}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconTone}`} />
      <div>
        <h3 className="text-sm font-bold">{config.title}</h3>
        <p className="mt-0.5 text-sm opacity-90">{config.getMessage(registration)}</p>
      </div>
    </div>
  );
}

export function PublicEventUnavailable({ statusCode, message, onRetry }) {
  const isNotFound = statusCode === 404;

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center">
      <div className="card-surface p-8 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-subtle text-ink-muted">
          {isNotFound ? (
            <SearchX className="h-6 w-6 text-ink-subtle" />
          ) : (
            <AlertTriangle className="h-6 w-6 text-amber-600" />
          )}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-ink">
          {isNotFound ? 'Event Not Found' : 'Unable to Load Event'}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {isNotFound
            ? 'This event page does not exist, has not been published yet, or is no longer available.'
            : message || 'We could not load the event details right now.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back Home
            </Button>
          </Link>
          {!isNotFound && onRetry && (
            <Button onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
