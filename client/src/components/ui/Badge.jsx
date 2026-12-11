const VARIANT_STYLES = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
};

const STATUS_TO_VARIANT = {
  draft: 'neutral',
  published: 'success',
  open: 'success',
  active: 'success',
  closed: 'warning',
  upcoming: 'brand',
  ended: 'warning',
  cancelled: 'danger',
  sold_out: 'danger',
  inactive: 'danger',
};

export default function Badge({ children, variant, status, className = '' }) {
  const resolvedVariant =
    variant || STATUS_TO_VARIANT[String(status || '').toLowerCase()] || 'neutral';

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset',
        VARIANT_STYLES[resolvedVariant] || VARIANT_STYLES.neutral,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
