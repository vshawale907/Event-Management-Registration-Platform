import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  ExternalLink,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { eventsApi, getErrorMessage } from '../../api';
import { resolveAssetUrl } from '../../utils/assets';
import { formatDate, formatTimeRange } from '../../utils/formatters';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  SkeletonTable,
} from '../../components/ui';
import CopyPublicLinkButton from '../../components/events/CopyPublicLinkButton';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function EventsListPage() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (status) params.status = status;
      if (searchQuery) params.search = searchQuery;

      const data = await eventsApi.listEvents(params);
      setEvents(data.events || []);
      setPagination(
        data.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, [page, status, searchQuery]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleStatusChange = (nextStatus) => {
    setStatus(nextStatus);
    setPage(1);
  };

  const handleClearFilters = () => {
    setStatus('');
    setSearchInput('');
    setSearchQuery('');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Events</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage all events created by your organization.
          </p>
        </div>
        <Button
          onClick={() => navigate('/events/new')}
          leftIcon={<CalendarPlus className="h-4 w-4" />}
        >
          Create Event
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="card-surface flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = status === tab.value;
            return (
              <button
                key={tab.value || 'all'}
                type="button"
                onClick={() => handleStatusChange(tab.value)}
                className={[
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-surface-subtle text-ink-muted hover:text-ink',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full gap-2 lg:max-w-sm"
        >
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name, category, or venue..."
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchEvents}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <SkeletonTable rows={5} columns={4} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={
            status || searchQuery
              ? 'No matching events found'
              : 'No events created yet'
          }
          description={
            status || searchQuery
              ? 'Try clearing your search or status filter.'
              : 'Launch your first event and start collecting free registrations.'
          }
          action={
            status || searchQuery ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button
                onClick={() => navigate('/events/new')}
                leftIcon={<CalendarPlus className="h-4 w-4" />}
              >
                Create Event
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4">
            {events.map((event) => {
              const thumbUrl = resolveAssetUrl(event.banner || event.logo);

              return (
                <article
                  key={event._id}
                  className="card-surface flex flex-col gap-4 p-4 transition hover:shadow-elevated sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    {thumbUrl ? (
                      <img
                        src={thumbUrl}
                        alt={event.name}
                        className="h-16 w-20 shrink-0 rounded-xl border border-surface-border object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-50 to-indigo-100 text-brand-600">
                        <Calendar className="h-6 w-6" />
                      </div>
                    )}

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/events/${event._id}/manage`}
                          className="truncate text-base font-bold text-ink hover:text-brand-600"
                        >
                          {event.name}
                        </Link>
                        <Badge status={event.status}>{event.status}</Badge>
                        {event.isTakenDown && (
                          <Badge variant="danger">Taken Down</Badge>
                        )}
                        <span className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-medium text-ink-muted">
                          {event.category}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-ink-subtle" />
                          {formatDate(event.date)} ·{' '}
                          {formatTimeRange(event.startTime, event.endTime)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                          {event.venue} ({event.mode})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-ink-subtle" />
                          {event.registrationsCount ?? 0}
                          {event.maxRegistrations
                            ? ` / ${event.maxRegistrations}`
                            : ''}{' '}
                          registered
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <Link
                      to={`/events/${event._id}/manage`}
                      className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700"
                    >
                      Manage
                    </Link>
                    <Link
                      to={`/events/${event._id}/tickets`}
                      className="rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-subtle"
                    >
                      Tickets
                    </Link>
                    <Link
                      to={`/events/${event._id}/form`}
                      className="rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-subtle"
                    >
                      Form
                    </Link>
                    <Link
                      to={`/events/${event._id}/landing`}
                      className="rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-subtle"
                    >
                      Landing
                    </Link>
                    {event.status === 'published' && event.slug && !event.isTakenDown && (
                      <>
                        <CopyPublicLinkButton slug={event.slug} compact />
                        <Link
                          to={`/events/${event.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
                        >
                          <span>Public</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-sm text-ink-muted">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} events)
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
