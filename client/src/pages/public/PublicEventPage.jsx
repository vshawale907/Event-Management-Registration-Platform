import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Ticket } from 'lucide-react';
import { getErrorMessage, publicApi } from '../../api';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';
import TicketSelector from '../../components/public/TicketSelector';
import { Button, Spinner } from '../../components/ui';
import { resolveAssetUrl } from '../../utils/assets';

export default function PublicEventPage() {
  const { slug } = useParams();

  const [payload, setPayload] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusCode, setStatusCode] = useState(null);

  const loadEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    setStatusCode(null);
    try {
      const data = await publicApi.getPublicEvent(slug);
      setPayload(data);
      const firstAvailable = (data.tickets || []).find(
        (t) => !t.isSoldOut && Number(t.remaining ?? 0) > 0
      );
      setSelectedTicketId(firstAvailable?._id || '');
    } catch (err) {
      setStatusCode(err?.response?.status || null);
      setError(getErrorMessage(err, 'Failed to load event'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadEvent();
  }, [loadEvent]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-ink-muted">Loading event details...</p>
      </div>
    );
  }

  if (error || !payload?.event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="card-surface p-8">
          <h1 className="text-xl font-bold text-ink">
            {statusCode === 404 ? 'Event Not Found' : 'Unable to Load Event'}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {error || 'This event may not exist or is no longer publicly available.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back Home
              </Button>
            </Link>
            {statusCode !== 404 && (
              <Button onClick={loadEvent} leftIcon={<RefreshCw className="h-4 w-4" />}>
                Try Again
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { event, landing, tickets = [], registration } = payload;
  const orgLogoUrl = resolveAssetUrl(event.organization?.logo);
  const isRegistrationOpen = Boolean(registration?.isOpen);

  return (
    <div>
      {event.organization && (
        <div className="border-b border-surface-border bg-surface px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {orgLogoUrl && (
                <img
                  src={orgLogoUrl}
                  alt={event.organization.name}
                  className="h-7 w-7 rounded-full border border-surface-border object-cover"
                />
              )}
              <span className="text-xs font-semibold text-ink-muted">
                Hosted by <strong className="text-ink">{event.organization.name}</strong>
              </span>
            </div>
            {isRegistrationOpen && (
              <a
                href="#register"
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Register Now
              </a>
            )}
          </div>
        </div>
      )}

      <LandingPreviewRenderer
        event={event}
        landing={landing}
        actionSlot={
          isRegistrationOpen ? (
            <a
              href="#register"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-slate-100"
            >
              <Ticket className="h-4 w-4" />
              Register for Free
            </a>
          ) : null
        }
      />

      <section
        id="register"
        className="border-t border-surface-border bg-surface-subtle px-4 py-12 sm:px-6"
      >
        <div className="mx-auto max-w-4xl space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-ink">Free Registration</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Choose a ticket category and complete your details to reserve a spot.
            </p>
          </div>

          <div className="card-surface p-6 sm:p-8">
            <TicketSelector
              tickets={tickets}
              selectedTicketId={selectedTicketId}
              onSelect={setSelectedTicketId}
              disabled={!isRegistrationOpen}
              overallRemainingSeats={registration?.remainingSeats}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
