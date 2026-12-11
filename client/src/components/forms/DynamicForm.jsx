import { Button, Input, Select, Textarea } from '../ui';

const buildRuleHint = (field) => {
  const v = field.validation || {};
  const parts = [];
  if (v.minLength !== undefined) parts.push(`Min ${v.minLength} chars`);
  if (v.maxLength !== undefined) parts.push(`Max ${v.maxLength} chars`);
  if (v.min !== undefined) parts.push(`Min ${v.min}`);
  if (v.max !== undefined) parts.push(`Max ${v.max}`);
  return parts.join(' · ');
};

export default function DynamicForm({
  fields = [],
  values = {},
  onChange,
  errors = {},
  disabled = false,
  embedded = false,
  onSubmit,
  submitLabel = 'Submit',
  submitting = false,
}) {
  const orderedFields = [...fields].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const getFieldError = (key) => errors[key] || errors[`answers.${key}`] || '';

  const handleFieldValueChange = (key, value) => {
    onChange?.(key, value);
  };

  const handleMultiCheckboxToggle = (key, option, checked) => {
    const current = Array.isArray(values[key]) ? values[key] : [];
    const next = checked
      ? [...new Set([...current, option])]
      : current.filter((item) => item !== option);
    handleFieldValueChange(key, next);
  };

  const renderedFields = (
    <div className="space-y-4">
      {orderedFields.map((field) => {
        const value = values[field.key];
        const error = getFieldError(field.key);
        const hint = buildRuleHint(field);
        const options = field.options || [];

        if (field.type === 'textarea') {
          return (
            <Textarea
              key={field.key}
              label={field.label}
              value={value ?? ''}
              onChange={(e) => handleFieldValueChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              disabled={disabled}
              hint={hint}
              error={error}
            />
          );
        }

        if (field.type === 'dropdown') {
          return (
            <Select
              key={field.key}
              label={field.label}
              value={value ?? ''}
              onChange={(e) => handleFieldValueChange(field.key, e.target.value)}
              options={options}
              placeholder={field.placeholder || `Select ${field.label}`}
              required={field.required}
              disabled={disabled}
              error={error}
            />
          );
        }

        if (field.type === 'radio') {
          return (
            <fieldset key={field.key} className="space-y-2">
              <legend className="text-sm font-medium text-ink">
                {field.label}
                {field.required && <span className="ml-0.5 text-red-600">*</span>}
              </legend>
              <div className="space-y-2 rounded-lg border border-surface-border bg-surface p-3">
                {options.map((opt) => (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"
                  >
                    <input
                      type="radio"
                      name={`dynamic-${field.key}`}
                      value={opt}
                      checked={value === opt}
                      disabled={disabled}
                      onChange={(e) =>
                        handleFieldValueChange(field.key, e.target.value)
                      }
                      className="h-4 w-4 border-surface-border text-brand-600 focus:ring-brand-500"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {error && (
                <p className="text-xs font-medium text-red-600">{error}</p>
              )}
            </fieldset>
          );
        }

        if (field.type === 'checkbox') {
          if (options.length > 0) {
            const selectedList = Array.isArray(value) ? value : [];
            return (
              <fieldset key={field.key} className="space-y-2">
                <legend className="text-sm font-medium text-ink">
                  {field.label}
                  {field.required && <span className="ml-0.5 text-red-600">*</span>}
                </legend>
                <div className="space-y-2 rounded-lg border border-surface-border bg-surface p-3">
                  {options.map((opt) => (
                    <label
                      key={opt}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-ink"
                    >
                      <input
                        type="checkbox"
                        checked={selectedList.includes(opt)}
                        disabled={disabled}
                        onChange={(e) =>
                          handleMultiCheckboxToggle(
                            field.key,
                            opt,
                            e.target.checked
                          )
                        }
                        className="h-4 w-4 rounded border-surface-border text-brand-600 focus:ring-brand-500"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {error && (
                  <p className="text-xs font-medium text-red-600">{error}</p>
                )}
              </fieldset>
            );
          }

          return (
            <div key={field.key}>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-surface-border bg-surface p-3 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  disabled={disabled}
                  onChange={(e) =>
                    handleFieldValueChange(field.key, e.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 rounded border-surface-border text-brand-600 focus:ring-brand-500"
                />
                <span>
                  {field.label}
                  {field.required && (
                    <span className="ml-0.5 text-red-600">*</span>
                  )}
                </span>
              </label>
              {error && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
              )}
            </div>
          );
        }

        const inputType =
          field.type === 'phone'
            ? 'tel'
            : field.type === 'number' ||
                field.type === 'email' ||
                field.type === 'date'
              ? field.type
              : 'text';

        return (
          <Input
            key={field.key}
            label={field.label}
            type={inputType}
            value={value ?? ''}
            onChange={(e) => handleFieldValueChange(field.key, e.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            disabled={disabled}
            min={field.type === 'number' ? field.validation?.min : undefined}
            max={field.type === 'number' ? field.validation?.max : undefined}
            hint={hint}
            error={error}
          />
        );
      })}
    </div>
  );

  if (embedded) {
    return renderedFields;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {renderedFields}
      <Button type="submit" fullWidth loading={submitting} disabled={disabled}>
        {submitLabel}
      </Button>
    </form>
  );
}
