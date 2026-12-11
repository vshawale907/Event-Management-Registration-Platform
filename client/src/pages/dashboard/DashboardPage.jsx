import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  FileEdit,
  Users,
} from 'lucide-react';
import { getErrorMessage, orgApi } from '../../api';
import useAuth from '../../hooks/useAuth';
import {
  Button,
  EmptyState,
  SkeletonCard,
  StatCard,
} from '../../components/ui';
import EventSummaryPanel from '../../components/layout/EventSummaryPanel';
import RecentRegistrationsPanel from '../../components/layout/RecentRegistrationsPanel';

export default function DashboardPage() {
  const { organization } = useAuth();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await orgApi.getDashboard();
      setDashboard(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard overview'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const totals = dashboard?.totals || {
    totalEvents: 0,
    activeEvents: 0,
    draftEvents: 0,
    publishedEvents: 0,
    closedEvents: 0,
    cancelledEvents: 0,
    totalRegistrations: 0,
  };

  const hasNoEvents = !loading && !error && totals.totalEvents === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Welcome back, {organization?.name || 'Organizer'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Track active events, registrations, and upcoming schedules at a glance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/events">
            <Button variant="outline">View All Events</Button>
          </Link>
          <Button
            onClick={() => navigate('/events/new')}
            leftIcon={<CalendarPlus className="h-4 w-4" />}
          >
            Create Event
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchDashboard}>
            Retry
          </Button>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, idx) => <SkeletonCard key={idx} />)
        ) : (
          <>
            <StatCard
              label="Total Events"
              value={totals.totalEvents}
              hint={`${totals.closedEvents} closed · ${totals.cancelledEvents} cancelled`}
              icon={Calendar}
              tone="brand"
            />
            <StatCard
              label="Active Events"
              value={totals.activeEvents}
              hint={`${totals.publishedEvents} published overall`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Total Registrations"
              value={totals.totalRegistrations}
              hint="Across all organization events"
              icon={Users}
              tone="brand"
            />
            <StatCard
              label="Draft Events"
              value={totals.draftEvents}
              hint="Waiting to be published"
              icon={FileEdit}
              tone="amber"
            />
          </>
        )}
      </section>

      {hasNoEvents ? (
        <EmptyState
          icon={CalendarPlus}
          title="Create your first event"
          description="Set up your event details, define free ticket categories and custom registration questions, customize your landing page, and share a public link."
          action={
            <Button
              onClick={() => navigate('/events/new')}
              leftIcon={<CalendarPlus className="h-4 w-4" />}
            >
              Create Your First Event
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <EventSummaryPanel
              title="Upcoming Events"
              events={dashboard?.upcomingEvents || []}
              loading={loading}
              emptyMessage="No upcoming events scheduled yet."
            />
            <EventSummaryPanel
              title="Past Events"
              events={dashboard?.pastEvents || []}
              loading={loading}
              emptyMessage="No past events yet."
            />
          </div>

          <RecentRegistrationsPanel
            registrations={dashboard?.recentRegistrations || []}
            loading={loading}
          />
        </>
      )}
    </div>
  );
}
