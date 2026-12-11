const SIZES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-10 w-10 border-[3px]',
};

export default function Spinner({ size = 'md', label = '', className = '' }) {
  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 text-brand-600 ${className}`}
    >
      <span
        className={`animate-spin rounded-full border-current border-t-transparent ${SIZES[size] || SIZES.md}`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-sm font-medium text-ink-muted">{label}</span>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );
}
