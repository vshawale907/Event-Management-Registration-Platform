import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Ticket } from 'lucide-react';
import { getErrorMessage, getFieldErrors, publicApi } from '../../api';
import LandingPreviewRenderer from '../../components/builder/LandingPreviewRenderer';
import DynamicForm from '../../components/forms/DynamicForm';
import {
  EventAvailabilityBanner,
  PublicEventUnavailable,
} from '../../components/public/EventAvailabilityBanner';
import TicketSelector from '../../components/public/TicketSelector';
import { Badge, Spinner } from '../../components/ui';
import useDocumentMeta from '../../hooks/useDocumentMeta';
import useToast from '../../hooks/useToast';
import { resolveAssetUrl } from '../../utils/assets';
import {
  buildInitialDynamicAnswers,
  sanitizeDynamicFormPayload,
  validateDynamicFormAnswers,
} from '../../utils/dynamicFormValidation';

export default function PublicEventPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [payload, setPayload] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [answers, setAnswers] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusCode, setStatusCode] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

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
      setAnswers(buildInitialDynamicAnswers(data.form?.fields || []));
      setFieldErrors({});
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

  const { event, landing, tickets = [], form, registration } = payload;
  const formFields = form?.fields || [];
  const orgLogoUrl = resolveAssetUrl(event.organization?.logo);
  const isRegistrationOpen = Boolean(registration?.isOpen);

  const handleAnswerChange = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setSubmitError('');
    setFieldErrors((prev) => {
      if (!prev[key] && !prev[`answers.${key}`]) return prev;
      const next = { ...prev };
      delete next[key];
      delete next[`answers.${key}`];
      return next;
    });
  };

  const handleSelectTicket = (ticketId) => {
    setSelectedTicketId(ticketId);
    setSubmitError('');
    setFieldErrors((prev) => {
      if (!prev.ticketCategoryId) return prev;
      const next = { ...prev };
      delete next.ticketCategoryId;
      return next;
    });
  };

  const validateRegistrationForm = () => {
    const nextErrors = validateDynamicFormAnswers(formFields, answers);
    if (!selectedTicketId) {
      nextErrors.ticketCategoryId = 'Please select a ticket category.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!isRegistrationOpen || submitting) return;

    setSubmitError('');
    if (!validateRegistrationForm()) {
      setSubmitError('Please fix the highlighted fields below and try again.');
      return;
    }

    setSubmitting(true);
    try {
      const sanitizedAnswers = sanitizeDynamicFormPayload(formFields, answers);
      const data = await publicApi.registerForEvent(slug, {
        ticketCategoryId: selectedTicketId,
        answers: sanitizedAnswers,
      });

      const registrationId = data?.registration?.registrationId;
      toast.success('Registration confirmed!');
      navigate(`/registrations/${registrationId}`, {
        state: { registration: data.registration },
      });
    } catch (err) {
      const message = getErrorMessage(err, 'Could not complete registration. Please try again.');
      const mapped = getFieldErrors(err);

      // Map duplicate email conflict directly onto the email field if present
      if (err?.response?.status === 409 && /already registered/i.test(message)) {
        const emailField =
          formFields.find((f) => f.type === 'email') ||
          formFields.find((f) => f.key === 'email');
        if (emailField && !mapped[emailField.key]) {
          mapped[emailField.key] = message;
        }
      }

      if (Object.keys(mapped).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...mapped }));
      }
      setSubmitError(message);

      // Refresh event availability in case seat capacity or registration window changed concurrently
      if (err?.response?.status === 409 || err?.response?.status === 400) {
        publicApi
          .getPublicEvent(slug)
          .then((fresh) => {
            setPayload(fresh);
            const stillAvailable = (fresh.tickets || []).find(
              (t) => t._id === selectedTicketId && !t.isSoldOut && Number(t.remaining ?? 0) > 0
            );
            if (!stillAvailable) {
              const fallback = (fresh.tickets || []).find(
                (t) => !t.isSoldOut && Number(t.remaining ?? 0) > 0
              );
              setSelectedTicketId(fallback?._id || '');
            }
          })
          .catch(() => {});
      }
    } finally {
      setSubmitting(false);
    }
  };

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

          <div className="card-surface space-y-8 p-6 sm:p-8">
            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <TicketSelector
              tickets={tickets}
              selectedTicketId={selectedTicketId}
              onSelect={handleSelectTicket}
              disabled={!isRegistrationOpen || submitting}
              error={fieldErrors.ticketCategoryId}
              overallRemainingSeats={registration?.remainingSeats}
            />

            <div className="border-t border-surface-border pt-6">
              <h3 className="mb-4 text-base font-bold text-ink">Attendee Information</h3>
              <DynamicForm
                fields={formFields}
                values={answers}
                onChange={handleAnswerChange}
                errors={fieldErrors}
                disabled={!isRegistrationOpen || submitting}
                onSubmit={handleFormSubmit}
                submitLabel="Complete Free Registration"
                submitting={submitting}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
