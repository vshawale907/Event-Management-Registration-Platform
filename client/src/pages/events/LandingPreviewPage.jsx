import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Eye, Ticket } from 'lucide-react';
import { eventsApi, getErrorMessage, landingApi, ticketsApi } from '../../api';
import { Badge, Button, Spinner } from '../../components/ui';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';

export default function LandingPreviewPage() {
  const { id: eventId } = useParams();

  const [event, setEvent] = useState(null);
  const [landing, setLanding] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evData, landingData, ticketsData] = await Promise.all([
        eventsApi.getEvent(eventId),
        landingApi.getLanding(eventId),
        ticketsApi.listTickets(eventId),
      ]);
      setEvent(evData.event);
      setLanding(landingData.landing);
      setTickets(ticketsData.tickets || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load landing page preview'));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-subtle">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm font-medium text-ink-muted">Loading landing page preview...</p>
        </div>
      </div>
    );
  }

  if (error || !event || !landing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-subtle px-4">
        <div className="card-surface max-w-md p-6 text-center">
          <h1 className="text-lg font-bold text-ink">Unable to load preview</h1>
          <p className="mt-2 text-sm text-ink-muted">{error || 'Event or landing data missing.'}</p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Link to={`/events/${eventId}/landing`}>
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back to Builder
              </Button>
            </Link>
            <Button onClick={loadData}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="sticky top-0 z-30 border-b border-slate-200 bg-slate-900 text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/events/${eventId}/landing`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Builder
            </Link>
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-brand-300" />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Full-Page Preview
              </span>
              <Badge status={event.status}>{event.status}</Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/events/${eventId}/manage`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-500"
            >
              Publish &amp; Manage
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <LandingPreviewRenderer
        event={event}
        landing={landing}
        actionSlot={
          <a
            href="#tickets-preview"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100"
          >
            <Ticket className="h-4 w-4" />
            Register for Free (Preview)
          </a>
        }
      />

      <section
        id="tickets-preview"
        className="border-t border-slate-200 bg-slate-50 px-6 py-12 sm:px-10"
      >
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Free Ticket Categories</h2>
              <p className="mt-1 text-sm text-slate-600">
                Preview of tickets available when this event is published.
              </p>
            </div>
            <Link
              to={`/events/${eventId}/tickets`}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Edit Ticket Categories
            </Link>
          </div>

          {tickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
              No ticket categories configured yet. Add free ticket categories in Ticket Setup.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {tickets.map((ticket) => {
                const remaining = Math.max(0, (ticket.quantity || 0) - (ticket.sold || 0));
                return (
                  <div
                    key={ticket._id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-slate-900">{ticket.name}</h3>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Free
                        </span>
                      </div>
                      {ticket.description && (
                        <p className="mt-1.5 text-sm text-slate-600">{ticket.description}</p>
                      )}
                    </div>
                    <p className="mt-4 text-xs font-medium text-slate-500">
                      {remaining} of {ticket.quantity} spots remaining
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
