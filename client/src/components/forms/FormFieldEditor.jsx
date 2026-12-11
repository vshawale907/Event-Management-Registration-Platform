import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import { Button, Input, Select } from '../ui';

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
  totalFields = 1,
  errors = {},
  onLabelChange,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onRemove,
}) {
  const [draftOption, setDraftOption] = useState('');

  const options = field.options || [];
  const showOptions = CHOICE_ALLOWED_TYPES.has(field.type);
  const showTextRules = TEXT_LENGTH_TYPES.has(field.type);
  const showNumberRules = field.type === 'number';
  const validation = field.validation || {};

  const handleValidationChange = (ruleKey, rawValue) => {
    const nextValidation = { ...validation };
    if (rawValue === '' || rawValue === null) {
      delete nextValidation[ruleKey];
    } else {
      nextValidation[ruleKey] = Number(rawValue);
    }
    onUpdate({ validation: nextValidation });
  };

  const handleAddOption = () => {
    const trimmed = draftOption.trim();
    if (!trimmed) return;
    onUpdate({ options: [...options, trimmed] });
    setDraftOption('');
  };

  const handleOptionEdit = (optIdx, value) => {
    const updated = options.map((opt, i) => (i === optIdx ? value : opt));
    onUpdate({ options: updated });
  };

  const handleOptionRemove = (optIdx) => {
    onUpdate({ options: options.filter((_, i) => i !== optIdx) });
  };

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

        <div className="flex items-center gap-2">
          <label className="mr-1 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-muted">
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
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label={`Move ${field.label} up`}
            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowUp className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onMoveDown}
            disabled={index >= totalFields - 1}
            aria-label={`Move ${field.label} down`}
            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-surface-subtle hover:text-ink disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowDown className="h-4 w-4" />
          </button>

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

      {showOptions && (
        <div className="mt-4 rounded-xl border border-surface-border bg-surface-muted/60 p-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              Options{' '}
              {field.type === 'checkbox' ? (
                <span className="font-normal text-ink-subtle">
                  (leave empty for a single checkbox, or add options for multi-select)
                </span>
              ) : (
                <span className="text-red-600">*</span>
              )}
            </span>
          </div>

          {options.length > 0 && (
            <div className="mb-3 space-y-2">
              {options.map((opt, optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => handleOptionEdit(optIdx, e.target.value)}
                    placeholder={`Option ${optIdx + 1}`}
                    className="block w-full rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleOptionRemove(optIdx)}
                    aria-label={`Remove option ${optIdx + 1}`}
                    className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={draftOption}
              onChange={(e) => setDraftOption(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddOption();
                }
              }}
              placeholder="Add an option..."
              className="block w-full rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={handleAddOption}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add
            </Button>
          </div>

          {errors[`fields.${index}.options`] && (
            <p className="mt-2 text-xs font-medium text-red-600">
              {errors[`fields.${index}.options`]}
            </p>
          )}
        </div>
      )}

      {(showTextRules || showNumberRules) && (
        <div className="mt-4 rounded-xl border border-surface-border bg-surface-muted/40 p-3.5">
          <p className="mb-2.5 text-xs font-semibold text-ink">
            Validation Rules <span className="font-normal text-ink-subtle">(optional)</span>
          </p>
          {showTextRules && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Min Length"
                type="number"
                min={0}
                value={validation.minLength ?? ''}
                onChange={(e) => handleValidationChange('minLength', e.target.value)}
                placeholder="e.g. 2"
                error={errors[`fields.${index}.validation.minLength`]}
              />
              <Input
                label="Max Length"
                type="number"
                min={1}
                value={validation.maxLength ?? ''}
                onChange={(e) => handleValidationChange('maxLength', e.target.value)}
                placeholder="e.g. 100"
                error={
                  errors[`fields.${index}.validation.maxLength`] ||
                  errors[`fields.${index}.validation`]
                }
              />
            </div>
          )}

          {showNumberRules && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Minimum Value"
                type="number"
                value={validation.min ?? ''}
                onChange={(e) => handleValidationChange('min', e.target.value)}
                placeholder="e.g. 0"
                error={errors[`fields.${index}.validation.min`]}
              />
              <Input
                label="Maximum Value"
                type="number"
                value={validation.max ?? ''}
                onChange={(e) => handleValidationChange('max', e.target.value)}
                placeholder="e.g. 100"
                error={
                  errors[`fields.${index}.validation.max`] ||
                  errors[`fields.${index}.validation`]
                }
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
