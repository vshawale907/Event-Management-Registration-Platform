import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardList,
  Eye,
  LayoutTemplate,
  Save,
  Ticket,
} from 'lucide-react';
import { eventsApi, getErrorMessage, getFieldErrors } from '../../api';
import useToast from '../../hooks/useToast';
import { validateEventDetails } from '../../utils/validators';
import { Button, Input, Select, Textarea } from '../ui';

const MODE_OPTIONS = [
  { value: 'offline', label: 'Offline (In-Person)' },
  { value: 'online', label: 'Online (Virtual)' },
];

const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

export default function EventEditPanel({ event, ticketCount = 0, onEventUpdated }) {
  const toast = useToast();

  const [values, setValues] = useState({
    name: event?.name || '',
    category: event?.category || '',
    description: event?.description || '',
    date: toDateInput(event?.date),
    startTime: event?.startTime || '',
    endTime: event?.endTime || '',
    venue: event?.venue || '',
    mode: event?.mode || 'offline',
    videoUrl: event?.videoUrl || '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!event) return;
    setValues({
      name: event.name || '',
      category: event.category || '',
      description: event.description || '',
      date: toDateInput(event.date),
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      venue: event.venue || '',
      mode: event.mode || 'offline',
      videoUrl: event.videoUrl || '',
    });
    setErrors({});
    setServerError('');
  }, [event]);

  const updateField = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setServerError('');
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!event || saving) return;

    setServerError('');
    const nextErrors = validateEventDetails(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        date: new Date(`${values.date}T00:00:00.000Z`).toISOString(),
        startTime: values.startTime,
        endTime: values.endTime,
        venue: values.venue.trim(),
        mode: values.mode,
        videoUrl: values.videoUrl.trim(),
      };
      const data = await eventsApi.updateEvent(event._id, payload);
      onEventUpdated?.(data.event);
      toast.success('Event details updated');
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      }
      setServerError(getErrorMessage(err, 'Failed to update event details'));
    } finally {
      setSaving(false);
    }
  };

  const builders = [
    {
      title: 'Landing Page Builder',
      description: 'Edit hero banner, highlights, theme colors, and content sections.',
      to: `/events/${event._id}/landing`,
      cta: 'Edit Landing Page',
      icon: LayoutTemplate,
      secondaryLink: {
        to: `/events/${event._id}/preview`,
        label: 'Full Preview',
      },
    },
    {
      title: 'Registration Form Builder',
      description: 'Add, reorder, or customize attendee questions and validation rules.',
      to: `/events/${event._id}/form`,
      cta: 'Edit Registration Form',
      icon: ClipboardList,
    },
    {
      title: 'Tickets & Registration Dates',
      description: `Manage ${ticketCount} free ticket ${ticketCount === 1 ? 'category' : 'categories'}, start/end window, and overall cap.`,
      to: `/events/${event._id}/tickets`,
      cta: 'Edit Tickets & Window',
      icon: Ticket,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Builder Shortcuts */}
      <div className="grid gap-4 md:grid-cols-3">
        {builders.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.to}
              className="card-surface flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-base font-bold text-ink">{card.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 pt-2">
                <Link to={card.to}>
                  <Button
                    size="sm"
                    variant="outline"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    {card.cta}
                  </Button>
                </Link>
                {card.secondaryLink && (
                  <Link
                    to={card.secondaryLink.to}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      {card.secondaryLink.label}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Inline Event Details Form */}
      <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6">
        <div>
          <h2 className="text-base font-bold text-ink">Core Event Details</h2>
          <p className="text-xs text-ink-muted">
            Update schedule, venue, format, or description shown across your event pages.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Event Name"
            required
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            error={errors.name}
          />
          <Input
            label="Category"
            required
            value={values.category}
            onChange={(e) => updateField('category', e.target.value)}
            error={errors.category}
          />
          <Input
            label="Date"
            type="date"
            required
            value={values.date}
            onChange={(e) => updateField('date', e.target.value)}
            error={errors.date}
          />
          <Select
            label="Event Mode"
            required
            value={values.mode}
            onChange={(e) => updateField('mode', e.target.value)}
            options={MODE_OPTIONS}
            error={errors.mode}
          />
          <Input
            label="Start Time"
            type="time"
            required
            value={values.startTime}
            onChange={(e) => updateField('startTime', e.target.value)}
            error={errors.startTime}
          />
          <Input
            label="End Time"
            type="time"
            required
            value={values.endTime}
            onChange={(e) => updateField('endTime', e.target.value)}
            error={errors.endTime}
          />
          <Input
            label="Venue / Platform"
            required
            value={values.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            error={errors.venue}
          />
          <Input
            label="Promo Video URL (optional)"
            type="url"
            value={values.videoUrl}
            onChange={(e) => updateField('videoUrl', e.target.value)}
            placeholder="https://..."
            error={errors.videoUrl}
          />
        </div>

        <Textarea
          label="Description"
          rows={4}
          value={values.description}
          onChange={(e) => updateField('description', e.target.value)}
          error={errors.description}
        />

        <div className="flex justify-end border-t border-surface-border pt-4">
          <Button
            type="submit"
            loading={saving}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save Event Details
          </Button>
        </div>
      </form>
    </div>
  );
}
