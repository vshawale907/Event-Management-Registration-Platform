import { Trash2 } from 'lucide-react';
import { Input, Select } from '../ui';

export const FIELD_TYPE_OPTIONS = [
  { value: 'text', label: 'Short Text' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'email', label: 'Email Address' },
  { value: 'phone', label: 'Phone Number' },
  { value: 'number', label: 'Number' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'radio', label: 'Radio Choice' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'date', label: 'Date' },
];

const CHOICE_REQUIRED_TYPES = new Set(['dropdown', 'radio']);
const CHOICE_ALLOWED_TYPES = new Set(['dropdown', 'radio', 'checkbox']);
const TEXT_LENGTH_TYPES = new Set(['text', 'textarea', 'email', 'phone']);

export default function FormFieldEditor({
  field,
  index,
  errors = {},
  onLabelChange,
  onUpdate,
  onRemove,
}) {
  const handleTypeChange = (nextType) => {
    const patch = { type: nextType };

    if (!CHOICE_ALLOWED_TYPES.has(nextType)) {
      patch.options = [];
    } else if (
      CHOICE_REQUIRED_TYPES.has(nextType) &&
      (!field.options || field.options.length === 0)
    ) {
      patch.options = ['Option 1', 'Option 2'];
    }

    if (nextType === 'number') {
      patch.validation = {
        ...(field.validation?.min !== undefined ? { min: field.validation.min } : {}),
        ...(field.validation?.max !== undefined ? { max: field.validation.max } : {}),
      };
    } else if (TEXT_LENGTH_TYPES.has(nextType)) {
      patch.validation = {
        ...(field.validation?.minLength !== undefined
          ? { minLength: field.validation.minLength }
          : {}),
        ...(field.validation?.maxLength !== undefined
          ? { maxLength: field.validation.maxLength }
          : {}),
      };
    } else {
      patch.validation = {};
    }

    onUpdate(patch);
  };

  return (
    <div className="card-surface p-5">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-surface-border pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-50 text-xs font-bold text-brand-700">
            {index + 1}
          </span>
          <span className="truncate text-sm font-semibold text-ink">
            {field.label || 'Untitled field'}
          </span>
          <span className="hidden rounded bg-surface-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted sm:inline">
            {field.key}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-muted">
            <input
              type="checkbox"
              checked={Boolean(field.required)}
              onChange={(e) => onUpdate({ required: e.target.checked })}
              className="h-4 w-4 rounded border-surface-border text-brand-600 focus:ring-brand-500"
            />
            <span>Required</span>
          </label>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${field.label}`}
            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Field Label"
          value={field.label}
          onChange={(e) => onLabelChange(e.target.value)}
          required
          error={errors[`fields.${index}.label`]}
        />
        <Input
          label="Field Key"
          value={field.key}
          onChange={(e) =>
            onUpdate({ key: e.target.value.toLowerCase(), isNew: false })
          }
          required
          hint="Lowercase letters, numbers & underscores"
          error={errors[`fields.${index}.key`]}
        />
        <Select
          label="Field Type"
          value={field.type}
          onChange={(e) => handleTypeChange(e.target.value)}
          options={FIELD_TYPE_OPTIONS}
          error={errors[`fields.${index}.type`]}
        />
        <Input
          label="Placeholder"
          value={field.placeholder || ''}
          onChange={(e) => onUpdate({ placeholder: e.target.value })}
          placeholder="Optional helper text..."
          error={errors[`fields.${index}.placeholder`]}
        />
      </div>
    </div>
  );
}
