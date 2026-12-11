import { forwardRef, useId } from 'react';

const Select = forwardRef(function Select(
  {
    label,
    error,
    hint,
    required = false,
    options = [],
    placeholder = '',
    className = '',
    id: providedId,
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const feedbackId = `${id}-feedback`;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-ink"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? feedbackId : undefined}
        className={[
          'block w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-ink shadow-sm transition',
          'focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-subtle',
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
            : 'border-surface-border focus:border-brand-500 focus:ring-brand-100',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {placeholder && (
          <option value="">{placeholder}</option>
        )}
        {options.map((option) => {
          const item =
            typeof option === 'string'
              ? { value: option, label: option }
              : option;
          return (
            <option
              key={item.value}
              value={item.value}
              disabled={item.disabled}
            >
              {item.label}
            </option>
          );
        })}
        {children}
      </select>
      {(error || hint) && (
        <p
          id={feedbackId}
          className={`mt-1.5 text-xs ${error ? 'font-medium text-red-600' : 'text-ink-subtle'}`}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});

export default Select;
