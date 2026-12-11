import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  MapPin,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import { eventsApi, getErrorMessage, manageApi } from '../../api';
import EventActionsMenu from '../../components/manage/EventActionsMenu';
import EventEditPanel from '../../components/manage/EventEditPanel';
import EventStatsOverview from '../../components/manage/EventStatsOverview';
import ParticipantsTab from '../../components/manage/ParticipantsTab';
import RegistrationsTimelineChart from '../../components/manage/RegistrationsTimelineChart';
import { Badge, Button, SkeletonCard } from '../../components/ui';
import { formatDate, formatTimeRange } from '../../utils/formatters';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'participants', label: 'Participants', icon: Users },
  { id: 'edit', label: 'Builders & Edit', icon: Settings },
];

export default function ManageEventPage() {
  const { id: eventId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [event, setEvent] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evData, statsData] = await Promise.all([
        eventsApi.getEvent(eventId),
        manageApi.getEventStats(eventId),
      ]);
      setEvent(evData.event);
      setStats(statsData);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load event management details'));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="card-surface p-8 text-center">
        <h1 className="text-lg font-bold text-ink">Unable to Load Event</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {error || 'Event not found or you do not have access.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link to="/events">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back to Events
            </Button>
          </Link>
          <Button onClick={loadOverview} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Events</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-ink">{event.name}</h1>
            <Badge status={event.status}>{event.status}</Badge>
            {event.isTakenDown && <Badge variant="danger">Taken Down</Badge>}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-ink-subtle" />
              {formatDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
              {event.venue} ({event.mode})
            </span>
          </div>
        </div>

        <EventActionsMenu
          event={event}
          onEventUpdated={(updated) => {
            setEvent(updated);
            setStats((prev) =>
              prev ? { ...prev, event: { ...prev.event, ...updated } } : prev
            );
          }}
        />
      </div>

      {/* Tabs */}
      <div className="border-b border-surface-border">
        <nav className="-mb-px flex flex-wrap gap-2" aria-label="Event management tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={[
                  'inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition',
                  active
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-ink-muted hover:border-slate-300 hover:text-ink',
                ].join(' ')}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <EventStatsOverview
            event={event}
            stats={stats}
            onViewParticipants={() => handleTabChange('participants')}
          />
          <RegistrationsTimelineChart eventId={eventId} />
        </div>
      )}

      {activeTab === 'participants' && (
        <ParticipantsTab
          eventId={eventId}
          eventSlug={event.slug}
          ticketCategories={stats?.ticketBreakdown || []}
        />
      )}

      {activeTab === 'edit' && (
        <EventEditPanel
          event={event}
          ticketCount={stats?.ticketBreakdown?.length || 0}
          onEventUpdated={(updated) => {
            setEvent(updated);
            setStats((prev) =>
              prev ? { ...prev, event: { ...prev.event, ...updated } } : prev
            );
          }}
        />
      )}
    </div>
  );
}
