import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  ExternalLink,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { adminApi, getErrorMessage } from '../../api';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  SkeletonCard,
  SkeletonTable,
  StatCard,
} from '../../components/ui';
import useToast from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

const ORG_ACTIVE_OPTIONS = [
  { value: 'true', label: 'Active Only' },
  { value: 'false', label: 'Deactivated Only' },
];

const EVENT_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'published', label: 'Published' },
  { value: 'closed', label: 'Closed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const EVENT_TAKEDOWN_OPTIONS = [
  { value: 'false', label: 'Visible (Not Taken Down)' },
  { value: 'true', label: 'Taken Down' },
];

export default function AdminPanelPage() {
  const toast = useToast();

  const [tab, setTab] = useState('orgs');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  // Organizations state
  const [orgs, setOrgs] = useState([]);
  const [orgsPagination, setOrgsPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [orgSearchInput, setOrgSearchInput] = useState('');
  const [orgSearch, setOrgSearch] = useState('');
  const [orgActiveFilter, setOrgActiveFilter] = useState('');
  const [orgPage, setOrgPage] = useState(1);
  const [orgsLoading, setOrgsLoading] = useState(true);
  const [orgsError, setOrgsError] = useState('');

  // Events state
  const [events, setEvents] = useState([]);
  const [eventsPagination, setEventsPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [eventSearchInput, setEventSearchInput] = useState('');
  const [eventSearch, setEventSearch] = useState('');
  const [eventStatusFilter, setEventStatusFilter] = useState('');
  const [eventTakedownFilter, setEventTakedownFilter] = useState('');
  const [eventPage, setEventPage] = useState(1);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');

  // Confirmation modal state
  const [pendingAction, setPendingAction] = useState(null);
  const [mutating, setMutating] = useState(false);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError('');
    try {
      const data = await adminApi.getAdminStats();
      setStats(data);
    } catch (err) {
      setStatsError(getErrorMessage(err, 'Failed to load platform stats'));
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadOrgs = useCallback(async () => {
    setOrgsLoading(true);
    setOrgsError('');
    try {
      const params = { page: orgPage, limit: 15 };
      if (orgSearch) params.search = orgSearch;
      if (orgActiveFilter !== '') params.isActive = orgActiveFilter;
      const data = await adminApi.listAdminOrgs(params);
      setOrgs(data.organizations || []);
      setOrgsPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setOrgsError(getErrorMessage(err, 'Failed to load organizations'));
    } finally {
      setOrgsLoading(false);
    }
  }, [orgPage, orgSearch, orgActiveFilter]);

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError('');
    try {
      const params = { page: eventPage, limit: 15 };
      if (eventSearch) params.search = eventSearch;
      if (eventStatusFilter) params.status = eventStatusFilter;
      if (eventTakedownFilter !== '') params.isTakenDown = eventTakedownFilter;
      const data = await adminApi.listAdminEvents(params);
      setEvents(data.events || []);
      setEventsPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setEventsError(getErrorMessage(err, 'Failed to load platform events'));
    } finally {
      setEventsLoading(false);
    }
  }, [eventPage, eventSearch, eventStatusFilter, eventTakedownFilter]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    loadOrgs();
  }, [loadOrgs]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const executePendingAction = async () => {
    if (!pendingAction || mutating) return;
    setMutating(true);
    try {
      if (pendingAction.kind === 'org') {
        await adminApi.setOrgActive(pendingAction.item._id, pendingAction.nextValue);
        toast.success(
          pendingAction.nextValue
            ? 'Organization activated'
            : 'Organization deactivated'
        );
        await Promise.all([loadOrgs(), loadStats()]);
      } else {
        await adminApi.setEventTakedown(pendingAction.item._id, pendingAction.nextValue);
        toast.success(
          pendingAction.nextValue ? 'Event taken down' : 'Event restored'
        );
        await Promise.all([loadEvents(), loadStats()]);
      }
      setPendingAction(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to complete moderation action'));
    } finally {
      setMutating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
          <Shield className="h-3.5 w-3.5" />
          <span>Platform Admin Console</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold text-ink">Moderation &amp; Platform Metrics</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Review platform-wide registrations, manage organization accounts, and moderate events.
        </p>
      </div>

      {/* Platform Stats */}
      {statsLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : statsError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{statsError}</span>
          <Button size="sm" variant="outline" onClick={loadStats}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Organizations"
            value={stats?.organizations?.total ?? 0}
            hint={`${stats?.organizations?.active ?? 0} active · ${stats?.organizations?.inactive ?? 0} inactive`}
            icon={Building2}
            tone="brand"
          />
          <StatCard
            label="Published Events"
            value={stats?.events?.published ?? 0}
            hint={`${stats?.events?.total ?? 0} total across platform`}
            icon={Calendar}
            tone="emerald"
          />
          <StatCard
            label="Total Registrations"
            value={stats?.totalRegistrations ?? 0}
            hint="Across all free passes"
            icon={Users}
            tone="brand"
          />
          <StatCard
            label="Taken Down Events"
            value={stats?.events?.takenDown ?? 0}
            hint={`${stats?.events?.cancelled ?? 0} cancelled · ${stats?.events?.closed ?? 0} closed`}
            icon={ShieldAlert}
            tone={(stats?.events?.takenDown ?? 0) > 0 ? 'amber' : 'slate'}
          />
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-surface-border">
        <nav className="-mb-px flex gap-2" aria-label="Admin moderation sections">
          <button
            type="button"
            onClick={() => setTab('orgs')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'orgs'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Organizations ({orgsPagination.total})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('events')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === 'events'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Events ({eventsPagination.total})</span>
          </button>
        </nav>
      </div>

      {/* Organizations Tab */}
      {tab === 'orgs' && (
        <div className="space-y-4">
          <div className="card-surface grid gap-3 p-4 sm:grid-cols-12 sm:items-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setOrgPage(1);
                setOrgSearch(orgSearchInput.trim());
              }}
              className="flex gap-2 sm:col-span-8"
            >
              <div className="flex-1">
                <Input
                  label="Search organizations"
                  value={orgSearchInput}
                  onChange={(e) => setOrgSearchInput(e.target.value)}
                  placeholder="Name or email..."
                />
              </div>
              <div className="pt-6">
                <Button type="submit" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
                  Search
                </Button>
              </div>
            </form>

            <div className="sm:col-span-4">
              <Select
                label="Account Status"
                value={orgActiveFilter}
                onChange={(e) => {
                  setOrgActiveFilter(e.target.value);
                  setOrgPage(1);
                }}
                placeholder="All statuses"
                options={ORG_ACTIVE_OPTIONS}
              />
            </div>
          </div>

          {orgsError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <span>{orgsError}</span>
              <Button size="sm" variant="outline" onClick={loadOrgs}>
                Retry
              </Button>
            </div>
          )}

          {orgsLoading ? (
            <SkeletonTable rows={5} />
          ) : orgs.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No organizations match your filters"
              description="Adjust your search term or status filter."
            />
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                  <thead className="bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3">Organization</th>
                      <th className="px-4 py-3">Events</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border bg-white">
                    {orgs.map((org) => (
                      <tr key={org._id}>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink">{org.name}</p>
                          <p className="text-xs text-ink-muted">{org.email}</p>
                        </td>
                        <td className="px-4 py-3.5 text-ink">{org.eventsCount ?? 0}</td>
                        <td className="px-4 py-3.5">
                          <Badge status={org.isActive ? 'active' : 'inactive'}>
                            {org.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-muted">
                          {formatDate(org.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant={org.isActive ? 'danger' : 'outline'}
                            onClick={() =>
                              setPendingAction({
                                kind: 'org',
                                item: org,
                                nextValue: !org.isActive,
                              })
                            }
                            leftIcon={
                              org.isActive ? (
                                <ShieldAlert className="h-3.5 w-3.5" />
                              ) : (
                                <ShieldCheck className="h-3.5 w-3.5" />
                              )
                            }
                          >
                            {org.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {orgsPagination.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-surface-border px-4 py-3 text-xs text-ink-muted">
                  <span>
                    Page {orgsPagination.page} of {orgsPagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={orgsPagination.page <= 1}
                      onClick={() => setOrgPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={orgsPagination.page >= orgsPagination.totalPages}
                      onClick={() => setOrgPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Events Tab */}
      {tab === 'events' && (
        <div className="space-y-4">
          <div className="card-surface grid gap-3 p-4 md:grid-cols-12 md:items-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setEventPage(1);
                setEventSearch(eventSearchInput.trim());
              }}
              className="flex gap-2 md:col-span-6"
            >
              <div className="flex-1">
                <Input
                  label="Search events"
                  value={eventSearchInput}
                  onChange={(e) => setEventSearchInput(e.target.value)}
                  placeholder="Name, slug, category, or venue..."
                />
              </div>
              <div className="pt-6">
                <Button type="submit" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
                  Search
                </Button>
              </div>
            </form>

            <div className="md:col-span-3">
              <Select
                label="Status"
                value={eventStatusFilter}
                onChange={(e) => {
                  setEventStatusFilter(e.target.value);
                  setEventPage(1);
                }}
                placeholder="All statuses"
                options={EVENT_STATUS_OPTIONS}
              />
            </div>

            <div className="md:col-span-3">
              <Select
                label="Moderation"
                value={eventTakedownFilter}
                onChange={(e) => {
                  setEventTakedownFilter(e.target.value);
                  setEventPage(1);
                }}
                placeholder="All visibility"
                options={EVENT_TAKEDOWN_OPTIONS}
              />
            </div>
          </div>

          {eventsError && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <span>{eventsError}</span>
              <Button size="sm" variant="outline" onClick={loadEvents}>
                Retry
              </Button>
            </div>
          )}

          {eventsLoading ? (
            <SkeletonTable rows={5} />
          ) : events.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No events match your filters"
              description="Try adjusting your search query or filters."
            />
          ) : (
            <div className="card-surface overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-surface-border text-left text-sm">
                  <thead className="bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    <tr>
                      <th className="px-4 py-3">Event</th>
                      <th className="px-4 py-3">Organization</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Registrations</th>
                      <th className="px-4 py-3 text-right">Moderation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border bg-white">
                    {events.map((ev) => (
                      <tr key={ev._id}>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink">{ev.name}</span>
                            {ev.isTakenDown && <Badge variant="danger">Taken Down</Badge>}
                          </div>
                          <p className="text-xs text-ink-muted">
                            {formatDate(ev.date)} · {ev.category}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-ink">{ev.org?.name || '—'}</p>
                          <p className="text-xs text-ink-muted">{ev.org?.email || ''}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge status={ev.status}>{ev.status}</Badge>
                        </td>
                        <td className="px-4 py-3.5 text-ink">{ev.registrationsCount ?? 0}</td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {ev.status === 'published' && ev.slug && !ev.isTakenDown && (
                              <Link
                                to={`/events/${ev.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-surface-border p-1.5 text-ink-muted hover:text-ink"
                                aria-label={`Open public page for ${ev.name}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                            )}
                            <Button
                              size="sm"
                              variant={ev.isTakenDown ? 'outline' : 'danger'}
                              onClick={() =>
                                setPendingAction({
                                  kind: 'event',
                                  item: ev,
                                  nextValue: !ev.isTakenDown,
                                })
                              }
                            >
                              {ev.isTakenDown ? 'Restore' : 'Take Down'}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {eventsPagination.totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-surface-border px-4 py-3 text-xs text-ink-muted">
                  <span>
                    Page {eventsPagination.page} of {eventsPagination.totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={eventsPagination.page <= 1}
                      onClick={() => setEventPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={eventsPagination.page >= eventsPagination.totalPages}
                      onClick={() => setEventPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        open={Boolean(pendingAction)}
        onClose={() => !mutating && setPendingAction(null)}
        title={
          pendingAction?.kind === 'org'
            ? pendingAction.nextValue
              ? 'Activate Organization?'
              : 'Deactivate Organization?'
            : pendingAction?.nextValue
              ? 'Take Down Event?'
              : 'Restore Event?'
        }
        description={
          pendingAction?.kind === 'org'
            ? pendingAction.nextValue
              ? 'This organization will be able to log in again and expose its published events.'
              : 'Deactivating blocks login, invalidates active access, and hides its public event pages.'
            : pendingAction?.nextValue
              ? 'Taking down returns 404 on the public event URL and prevents re-publishing until restored.'
              : 'Restoring lifts the admin takedown on this event.'
        }
        footer={
          <>
            <Button
              variant="outline"
              disabled={mutating}
              onClick={() => setPendingAction(null)}
            >
              Cancel
            </Button>
            <Button
              variant={
                pendingAction?.kind === 'org'
                  ? pendingAction.nextValue
                    ? 'primary'
                    : 'danger'
                  : pendingAction?.nextValue
                    ? 'danger'
                    : 'primary'
              }
              loading={mutating}
              onClick={executePendingAction}
            >
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Target:{' '}
          <strong className="text-ink">{pendingAction?.item?.name || ''}</strong>
        </p>
      </Modal>
    </div>
  );
}
