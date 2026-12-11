import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  eventsApi,
  formApi,
  getErrorMessage,
  getFieldErrors,
} from '../../api';
import useToast from '../../hooks/useToast';
import { Badge, Button, EmptyState, Input, SkeletonCard } from '../../components/ui';

const toSafeFieldKey = (label, existingKeys) => {
  let base = String(label || 'field')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!base || !/^[a-z]/.test(base)) {
    base = `field_${base || '1'}`;
  }
  base = base.slice(0, 42);

  let candidate = base;
  let counter = 2;
  while (existingKeys.has(candidate)) {
    candidate = `${base}_${counter}`;
    counter += 1;
  }
  return candidate;
};

const normalizeFieldsOrder = (list) =>
  list.map((field, index) => ({
    ...field,
    order: index + 1,
  }));

export default function FormBuilderPage() {
  const { id: eventId } = useParams();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evData, formData] = await Promise.all([
        eventsApi.getEvent(eventId),
        formApi.getForm(eventId),
      ]);
      setEvent(evData.event);
      const loaded = [...(formData.form?.fields || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      );
      setFields(normalizeFieldsOrder(loaded));
      setDirty(false);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load registration form'));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddField = () => {
    const existingKeys = new Set(fields.map((f) => f.key));
    const nextNum = fields.length + 1;
    const label = `Custom Field ${nextNum}`;
    const key = toSafeFieldKey(`custom_field_${nextNum}`, existingKeys);

    setFields((prev) =>
      normalizeFieldsOrder([
        ...prev,
        {
          key,
          label,
          type: 'text',
          required: false,
          options: [],
          placeholder: '',
          validation: {},
          isNew: true,
        },
      ])
    );
    setDirty(true);
    setFormError('');
  };

  const handleRemoveField = (index) => {
    if (fields.length <= 1) {
      toast.warning('A registration form must have at least one field');
      return;
    }
    setFields((prev) => normalizeFieldsOrder(prev.filter((_, i) => i !== index)));
    setFieldErrors({});
    setDirty(true);
  };

  const handleUpdateField = (index, patch) => {
    setFields((prev) =>
      prev.map((field, i) => (i === index ? { ...field, ...patch } : field))
    );
    setDirty(true);
    setFormError('');
  };

  const handleSave = async () => {
    setFormError('');
    setFieldErrors({});
    setSaving(true);

    try {
      const payloadFields = normalizeFieldsOrder(fields).map(
        ({ isNew, ...field }) => ({
          ...field,
          key: String(field.key || '').trim(),
          label: String(field.label || '').trim(),
          placeholder: String(field.placeholder || '').trim(),
        })
      );
      const data = await formApi.updateForm(eventId, payloadFields);
      const saved = [...(data.form?.fields || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      );
      setFields(normalizeFieldsOrder(saved));
      setDirty(false);
      toast.success('Registration form saved');
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      }
      setFormError(getErrorMessage(err, 'Failed to save registration form'));
    } finally {
      setSaving(false);
    }
  };

  const hasEmailField = fields.some(
    (f) => f.key === 'email' || f.type === 'email'
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={`/events/${eventId}/tickets`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Tickets</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-ink">
              Registration Form Builder
            </h1>
            {event && <Badge status={event.status}>{event.status}</Badge>}
            {dirty && <Badge variant="warning">Unsaved changes</Badge>}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {event ? event.name : 'Design the registration questions attendees complete.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to={`/events/${eventId}/landing`}>
            <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Next: Landing Builder
            </Button>
          </Link>
          <Button
            variant="secondary"
            onClick={handleAddField}
            disabled={loading || Boolean(error)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Field
          </Button>
          <Button
            onClick={handleSave}
            loading={saving}
            disabled={loading || Boolean(error)}
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save Form
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      {!loading && !error && !hasEmailField && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            Public registrations require at least one <strong>email</strong> field to send confirmations and prevent duplicate registrations.
          </span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="lg:col-span-5">
            <SkeletonCard />
          </div>
        </div>
      ) : fields.length === 0 ? (
        <EmptyState
          title="No form fields configured"
          description="Add fields so attendees can submit their registration details."
          action={
            <Button onClick={handleAddField} leftIcon={<Plus className="h-4 w-4" />}>
              Add First Field
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Fields editor */}
          <div className="space-y-4 lg:col-span-7">
            {fields.map((field, index) => (
              <div key={`${field.key}-${index}`} className="card-surface p-5">
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-surface-border pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand-50 text-xs font-bold text-brand-700">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-ink">
                      {field.label || 'Untitled field'}
                    </span>
                    <span className="rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted">
                      {field.key}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveField(index)}
                    aria-label={`Remove ${field.label}`}
                    className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Field Label"
                    value={field.label}
                    onChange={(e) => {
                      const nextLabel = e.target.value;
                      const patch = { label: nextLabel };
                      if (field.isNew) {
                        const others = new Set(
                          fields.filter((_, i) => i !== index).map((f) => f.key)
                        );
                        patch.key = toSafeFieldKey(nextLabel, others);
                      }
                      handleUpdateField(index, patch);
                    }}
                    required
                    error={fieldErrors[`fields.${index}.label`]}
                  />
                  <Input
                    label="Field Key"
                    value={field.key}
                    onChange={(e) =>
                      handleUpdateField(index, {
                        key: e.target.value.toLowerCase(),
                        isNew: false,
                      })
                    }
                    required
                    hint="Lowercase letters, numbers & underscores"
                    error={fieldErrors[`fields.${index}.key`]}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Live preview placeholder until Commit 8 */}
          <aside className="lg:col-span-5">
            <div className="card-surface sticky top-24 p-5">
              <h2 className="text-base font-bold text-ink">Live Form Preview</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Attendees will see {fields.length} field(s) in this order.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-ink-muted">
                {fields.map((f) => (
                  <li
                    key={f.key}
                    className="flex items-center justify-between rounded-lg border border-surface-border bg-surface-muted px-3 py-2"
                  >
                    <span>
                      {f.label}{' '}
                      {f.required && <span className="text-red-600">*</span>}
                    </span>
                    <span className="text-xs uppercase text-ink-subtle">{f.type}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
