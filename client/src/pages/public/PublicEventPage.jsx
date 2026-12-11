import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { getErrorMessage, publicApi } from '../../api';
import { Button, Spinner } from '../../components/ui';
import { formatDate, formatTimeRange } from '../../utils/formatters';

export default function PublicEventPage() {
  const { slug } = useParams();

  const [payload, setPayload] = useState(null);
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

  const { event } = payload;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="card-surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
          {event.organization?.name || event.organizer?.name}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-ink">{event.name}</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {formatDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)} ·{' '}
          {event.venue} ({event.mode})
        </p>
        {event.description && (
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">{event.description}</p>
        )}
      </div>
    </div>
  );
}
