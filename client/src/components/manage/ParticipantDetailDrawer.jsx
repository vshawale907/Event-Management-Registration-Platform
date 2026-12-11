import { useCallback, useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  Mail,
  Phone,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { getErrorMessage, manageApi } from '../../api';
import useToast from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { Badge, Button, Spinner } from '../ui';

function formatAnswerValue(val) {
  if (val === undefined || val === null || val === '') return '—';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.length ? val.join(', ') : '—';
  return String(val);
}

export default function ParticipantDetailDrawer({
  eventId,
  participantId,
  onClose,
}) {
  const toast = useToast();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const isOpen = Boolean(participantId);

  const fetchDetail = useCallback(async () => {
    if (!eventId || !participantId) return;
    setLoading(true);
    setError('');
    try {
      const data = await manageApi.getParticipantDetail(eventId, participantId);
      setDetail(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load participant details'));
    } finally {
      setLoading(false);
    }
  }, [eventId, participantId]);

  useEffect(() => {
    if (!isOpen) {
      setDetail(null);
      setError('');
      return undefined;
    }

    fetchDetail();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, fetchDetail, onClose]);

  if (!isOpen) return null;

  const participant = detail?.participant;
  const formFields = detail?.formFields || [];
  const answers = participant?.answers || {};

  // Build ordered answer rows: defined form fields first, then any extra stored keys
  const knownKeys = new Set(formFields.map((f) => f.key));
  const extraKeys = Object.keys(answers).filter((k) => !knownKeys.has(k));

  const answerRows = [
    ...formFields.map((field) => ({
      key: field.key,
      label: field.label,
      value: answers[field.key],
    })),
    ...extraKeys.map((key) => ({
      key,
      label: key.replaceAll('_', ' '),
      value: answers[key],
    })),
  ];

  const handleCopyId = async () => {
    const idText = participant?.registrationId;
    if (!idText) return;
    try {
      await navigator.clipboard.writeText(idText);
      setCopied(true);
      toast.success('Registration ID copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy Registration ID');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Participant details"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Participant Details</h2>
            <p className="text-xs text-ink-muted">
              Full registration record and submitted form responses.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-surface-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <Spinner size="lg" />
              <p className="text-sm text-ink-muted">Loading participant record...</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <p>{error}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchDetail}
                className="mt-3"
              >
                Retry
              </Button>
            </div>
          ) : participant ? (
            <div className="space-y-6">
              {/* Header summary */}
              <div className="rounded-xl border border-surface-border bg-surface-subtle/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white px-2.5 py-1 font-mono text-sm font-bold text-ink ring-1 ring-surface-border">
                      {participant.registrationId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      aria-label="Copy Registration ID"
                      className="rounded-lg border border-surface-border bg-white p-1.5 text-ink-muted hover:text-ink"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <Badge variant="brand">
                    {participant.ticketCategory?.name || 'General'}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-ink">
                    <User className="h-4 w-4 text-ink-subtle" />
                    <span>{participant.participant?.name || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-ink-muted">
                    <Mail className="h-4 w-4 text-ink-subtle" />
                    <span>{participant.participant?.email || '—'}</span>
                  </div>
                  {participant.participant?.phone && (
                    <div className="flex items-center gap-2 text-ink-muted">
                      <Phone className="h-4 w-4 text-ink-subtle" />
                      <span>{participant.participant.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-xs text-ink-subtle">
                    <Ticket className="h-3.5 w-3.5" />
                    <span>
                      {participant.ticketCategory?.name || 'Ticket'}
                      {participant.ticketCategory?.description
                        ? ` — ${participant.ticketCategory.description}`
                        : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ink-subtle">
                    <CalendarClock className="h-3.5 w-3.5" />
                    <span>Registered {formatDateTime(participant.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Form answers */}
              <div>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Submitted Form Responses
                </h3>
                {answerRows.length === 0 ? (
                  <p className="text-sm text-ink-muted">No form answers recorded.</p>
                ) : (
                  <dl className="divide-y divide-surface-border rounded-xl border border-surface-border">
                    {answerRows.map((item) => (
                      <div key={item.key} className="px-4 py-3">
                        <dt className="text-xs font-medium text-ink-subtle">
                          {item.label}
                        </dt>
                        <dd className="mt-1 whitespace-pre-wrap text-sm font-medium text-ink">
                          {formatAnswerValue(item.value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-surface-border px-6 py-3.5 text-right">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </aside>
    </div>
  );
}
