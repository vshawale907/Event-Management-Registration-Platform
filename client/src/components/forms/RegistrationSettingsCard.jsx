import { useEffect, useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { eventsApi, getErrorMessage, getFieldErrors } from '../../api';
import useToast from '../../hooks/useToast';
import { Button, Input } from '../ui';

const toLocalDatetimeInput = (isoValue) => {
  if (!isoValue) return '';
  const d = new Date(isoValue);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

const combineEventEndUtc = (dateValue, endTime) => {
  if (!dateValue || !endTime) return null;
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return null;
  const [h, m] = String(endTime).split(':').map(Number);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m, 0, 0));
};

export default function RegistrationSettingsCard({
  event,
  totalAllocated = 0,
  onUpdated,
}) {
  const toast = useToast();

  const [values, setValues] = useState({
    maxRegistrations: '',
    registrationStart: '',
    registrationEnd: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!event) return;
    setValues({
      maxRegistrations:
        event.maxRegistrations !== null && event.maxRegistrations !== undefined
          ? String(event.maxRegistrations)
          : '',
      registrationStart: toLocalDatetimeInput(event.registrationStart),
      registrationEnd: toLocalDatetimeInput(event.registrationEnd),
    });
    setErrors({});
    setServerError('');
  }, [event]);

  const validate = () => {
    const nextErrors = {};

    if (values.maxRegistrations !== '') {
      const cap = Number(values.maxRegistrations);
      if (!Number.isInteger(cap) || cap < 1) {
        nextErrors.maxRegistrations = 'Max registrations must be a whole number >= 1';
      } else if (cap < (event.registrationsCount || 0)) {
        nextErrors.maxRegistrations = `Cannot be less than current registrations (${event.registrationsCount})`;
      } else if (cap < totalAllocated) {
        nextErrors.maxRegistrations = `Cannot be less than allocated ticket quantities (${totalAllocated})`;
      }
    }

    const start = values.registrationStart ? new Date(values.registrationStart) : null;
    const end = values.registrationEnd ? new Date(values.registrationEnd) : null;

    if (start && end && end.getTime() <= start.getTime()) {
      nextErrors.registrationEnd = 'Registration close must be after registration open';
    }

    const eventEnd = combineEventEndUtc(event?.date, event?.endTime);
    if (eventEnd) {
      if (start && start.getTime() > eventEnd.getTime()) {
        nextErrors.registrationStart = 'Registration open cannot be after the event ends';
      }
      if (end && end.getTime() > eventEnd.getTime()) {
        nextErrors.registrationEnd = 'Registration close cannot be after the event ends';
      }
    }

    return nextErrors;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setServerError('');

    const validation = validate();
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      await eventsApi.updateEvent(event._id, {
        maxRegistrations:
          values.maxRegistrations === '' ? null : Number(values.maxRegistrations),
        registrationStart: values.registrationStart
          ? new Date(values.registrationStart).toISOString()
          : null,
        registrationEnd: values.registrationEnd
          ? new Date(values.registrationEnd).toISOString()
          : null,
      });
      toast.success('Registration window and capacity updated');
      onUpdated?.();
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      }
      setServerError(getErrorMessage(err, 'Failed to update registration settings'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card-surface p-5 sm:p-6">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <CalendarClock className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-ink">
            Registration Window &amp; Max Limit
          </h2>
          <p className="text-xs text-ink-muted">
            Control when attendees can register and cap total registrations across all ticket categories.
          </p>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSave} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Max Registrations"
            type="number"
            min={Math.max(1, totalAllocated, event?.registrationsCount || 0)}
            value={values.maxRegistrations}
            onChange={(e) => {
              setValues((p) => ({ ...p, maxRegistrations: e.target.value }));
              setErrors((p) => ({ ...p, maxRegistrations: '' }));
            }}
            placeholder="Unlimited"
            hint={`Currently allocated across tickets: ${totalAllocated}`}
            error={errors.maxRegistrations}
          />
          <Input
            label="Registration Opens"
            type="datetime-local"
            value={values.registrationStart}
            onChange={(e) => {
              setValues((p) => ({ ...p, registrationStart: e.target.value }));
              setErrors((p) => ({ ...p, registrationStart: '' }));
            }}
            error={errors.registrationStart}
          />
          <Input
            label="Registration Closes"
            type="datetime-local"
            value={values.registrationEnd}
            onChange={(e) => {
              setValues((p) => ({ ...p, registrationEnd: e.target.value }));
              setErrors((p) => ({ ...p, registrationEnd: '' }));
            }}
            error={errors.registrationEnd}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Save Window &amp; Limit
          </Button>
        </div>
      </form>
    </section>
  );
}
