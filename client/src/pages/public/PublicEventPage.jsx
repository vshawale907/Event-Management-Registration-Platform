import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { getErrorMessage, publicApi } from '../../api';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';
import {
  EventAvailabilityBanner,
  PublicEventUnavailable,
} from '../../components/public/EventAvailabilityBanner';
import TicketSelector from '../../components/public/TicketSelector';
import { Badge, Spinner } from '../../components/ui';
import useDocumentMeta from '../../hooks/useDocumentMeta';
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

  const seoTitle = payload?.event
    ? `${payload.landing?.hero?.heading || payload.event.name}${
        payload.event.organization?.name ? ` · ${payload.event.organization.name}` : ''
      }`
    : statusCode === 404
      ? 'Event Not Found'
      : 'Event Registration';
  const seoDescription =
    payload?.landing?.hero?.subheading ||
    payload?.event?.description ||
    'Register for free on EventFlow.';
  const seoImage = resolveAssetUrl(
    payload?.landing?.hero?.bannerImage || payload?.event?.banner
  );

  useDocumentMeta({
    title: seoTitle,
    description: seoDescription,
    image: seoImage,
    type: 'event',
  });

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
      <PublicEventUnavailable
        statusCode={statusCode}
        message={error}
        onRetry={loadEvent}
      />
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
            <div className="flex items-center gap-2.5">
              {!isRegistrationOpen && registration?.state && (
                <Badge status={registration.state}>
                  {registration.state.replace('_', ' ')}
                </Badge>
              )}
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
          ) : (
            <a
              href="#register"
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 backdrop-blur-sm transition hover:bg-white/25"
            >
              View Registration Status
            </a>
          )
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

          <EventAvailabilityBanner registration={registration} />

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
