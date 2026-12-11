import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { Badge, Skeleton } from '../ui';
import { formatDate, formatTimeRange } from '../../utils/formatters';

export default function EventSummaryPanel({
  title,
  events = [],
  loading = false,
  emptyMessage = 'No events found.',
  viewAllTo = '/events',
}) {
  return (
    <section className="card-surface flex flex-col">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
        <h2 className="text-base font-semibold text-ink">{title}</h2>
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-surface-border">
        {loading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="space-y-2 p-5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-64" />
            </div>
          ))
        ) : events.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-muted">
            {emptyMessage}
          </p>
        ) : (
          events.map((event) => (
            <div
              key={event._id}
              className="flex flex-col gap-3 px-5 py-4 transition hover:bg-surface-muted/60 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/events/${event._id}/manage`}
                    className="truncate text-sm font-semibold text-ink hover:text-brand-600"
                  >
                    {event.name}
                  </Link>
                  <Badge status={event.status}>{event.status}</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-ink-subtle" />
                    {formatDate(event.date)} ·{' '}
                    {formatTimeRange(event.startTime, event.endTime)}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                    {event.venue}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-ink-subtle" />
                    {event.registrationsCount ?? 0}
                    {event.maxRegistrations ? ` / ${event.maxRegistrations}` : ''} registered
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to={`/events/${event._id}/manage`}
                  className="rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-subtle"
                >
                  Manage
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
