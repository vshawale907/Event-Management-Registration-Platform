import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Mail,
  MapPin,
  QrCode,
  RefreshCw,
  Ticket,
  User,
} from 'lucide-react';
import { getErrorMessage, publicApi } from '../../api';
import { Badge, Button, Spinner } from '../../components/ui';
import useDocumentMeta from '../../hooks/useDocumentMeta';
import useToast from '../../hooks/useToast';
import { formatDate, formatDateTime, formatTimeRange } from '../../utils/formatters';

function formatAnswerValue(val) {
  if (val === undefined || val === null || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.length ? val.join(', ') : '—';
  return String(val);
}

export default function RegistrationConfirmationPage() {
  const { registrationId } = useParams();
  const location = useLocation();
  const toast = useToast();

  const initialReg = location.state?.registration || null;
  const [registration, setRegistration] = useState(
    initialReg?.registrationId === registrationId ? initialReg : null
  );
  const [loading, setLoading] = useState(!registration);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);

  const loadRegistration = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await publicApi.getRegistration(registrationId);
      setRegistration(data.registration);
    } catch (err) {
      setError(getErrorMessage(err, 'Registration not found'));
    } finally {
      setLoading(false);
    }
  }, [registrationId]);

  useEffect(() => {
    if (!registration || registration.registrationId !== registrationId) {
      loadRegistration();
    }
  }, [loadRegistration, registration, registrationId]);

  useDocumentMeta({
    title: registration?.event?.name
      ? `Ticket Confirmed (${registration.registrationId}) · ${registration.event.name}`
      : 'Registration Confirmation',
    description: 'Your free event registration confirmation and ticket pass.',
  });

  const handleCopyId = async () => {
    const idText = registration?.registrationId || registrationId;
    try {
      await navigator.clipboard.writeText(idText);
      setCopiedId(true);
      toast.success('Registration ID copied');
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      toast.error('Could not copy Registration ID');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
        <Spinner size="lg" />
        <p className="text-sm font-medium text-ink-muted">Loading confirmation details...</p>
      </div>
    );
  }

  if (error || !registration) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="card-surface p-8">
          <h1 className="text-xl font-bold text-ink">Confirmation Not Found</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {error || `No registration found for ID "${registrationId}".`}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/">
              <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                Back Home
              </Button>
            </Link>
            <Button onClick={loadRegistration} leftIcon={<RefreshCw className="h-4 w-4" />}>
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { event = {}, ticketCategory = {}, participant = {}, answers = {} } = registration;
  const answerEntries = Object.entries(answers);
  const qrTicketUrl = publicApi.getTicketQrUrl(registration.registrationId);

  const handleDownloadQr = async () => {
    setDownloadingQr(true);
    try {
      const response = await fetch(qrTicketUrl);
      if (!response.ok) {
        throw new Error('Failed to download QR ticket');
      }
      const blob = await response.blob();
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.setAttribute('download', `ticket-${registration.registrationId}.png`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(objectUrl);
      toast.success('QR ticket downloaded');
    } catch {
      toast.error('Could not download QR pass right now');
    } finally {
      setDownloadingQr(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="card-surface overflow-hidden">
        {/* Top confirmation banner */}
        <div className="border-b border-emerald-200 bg-emerald-50 px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <Badge variant="success">Confirmed · Free Ticket</Badge>
                <h1 className="mt-1.5 text-2xl font-extrabold text-slate-900">
                  You&apos;re Registered!
                </h1>
                <p className="mt-0.5 text-sm text-slate-700">
                  Save your Registration ID below for check-in at the event.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 shadow-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Registration ID
                </p>
                <p className="font-mono text-lg font-extrabold text-ink">
                  {registration.registrationId}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                aria-label="Copy Registration ID"
                className="ml-2 rounded-lg border border-surface-border p-2 text-ink-muted transition hover:bg-surface-subtle hover:text-ink"
              >
                {copiedId ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main details */}
        <div className="space-y-6 p-6 sm:p-8">
          {/* Event summary */}
          <div className="rounded-xl border border-surface-border bg-surface-subtle p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  Event Details
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">{event.name || 'Event'}</h2>
              </div>
              {event.status && <Badge status={event.status}>{event.status}</Badge>}
            </div>

            <div className="mt-4 grid gap-3 text-sm text-ink-muted sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  {formatDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  {event.venue || '—'} {event.mode ? `(${event.mode})` : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Ticket className="h-4 w-4 shrink-0 text-brand-600" />
                <span>
                  Ticket: <strong className="text-ink">{ticketCategory.name || 'General'}</strong>{' '}
                  (Free)
                </span>
              </div>
              {registration.createdAt && (
                <div className="text-xs text-ink-subtle sm:text-right">
                  Registered {formatDateTime(registration.createdAt)}
                </div>
              )}
            </div>
          </div>

          {/* Attendee & QR Pass */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-surface-border p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                <User className="h-3.5 w-3.5" />
                <span>Attendee</span>
              </div>
              <p className="mt-2 text-base font-bold text-ink">{participant.name || '—'}</p>
              {participant.email && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
                  <Mail className="h-3.5 w-3.5 text-ink-subtle" />
                  <span>{participant.email}</span>
                </p>
              )}
              {participant.phone && (
                <p className="mt-0.5 text-sm text-ink-muted">{participant.phone}</p>
              )}

              {answerEntries.length > 0 && (
                <div className="mt-4 border-t border-surface-border pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Submitted Responses
                  </p>
                  <dl className="mt-2 space-y-1.5 text-sm">
                    {answerEntries.map(([key, val]) => (
                      <div key={key} className="flex items-baseline justify-between gap-2">
                        <dt className="truncate font-medium text-ink-muted">
                          {key.replaceAll('_', ' ')}
                        </dt>
                        <dd className="text-right font-semibold text-ink">
                          {formatAnswerValue(val)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-between rounded-xl border border-surface-border bg-surface-subtle/50 p-5 text-center">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  <QrCode className="h-3.5 w-3.5 text-brand-600" />
                  <span>Check-in QR Ticket</span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  Present this QR code at the venue entrance for quick check-in.
                </p>
              </div>

              <div className="my-4 flex h-40 w-40 items-center justify-center overflow-hidden rounded-xl border border-surface-border bg-white p-2 shadow-sm">
                {qrFailed ? (
                  <div className="flex flex-col items-center gap-1 text-xs text-ink-subtle">
                    <QrCode className="h-8 w-8 text-slate-300" />
                    <span>Preview unavailable</span>
                  </div>
                ) : (
                  <img
                    src={qrTicketUrl}
                    alt={`QR code for ${registration.registrationId}`}
                    onError={() => setQrFailed(true)}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <Button
                type="button"
                size="sm"
                loading={downloadingQr}
                onClick={handleDownloadQr}
                leftIcon={<Download className="h-4 w-4" />}
              >
                Download QR Ticket
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-border pt-5">
            {event.slug ? (
              <Link to={`/events/${event.slug}`}>
                <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back to Event Page
                </Button>
              </Link>
            ) : (
              <Link to="/">
                <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                  Back Home
                </Button>
              </Link>
            )}
            <p className="text-xs text-ink-subtle">
              Confirmation details have been recorded for{' '}
              <span className="font-medium text-ink">{participant.email}</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
