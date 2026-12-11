import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-950',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  error: {
    container: 'border-red-200 bg-red-50 text-red-950',
    icon: AlertCircle,
    iconColor: 'text-red-600',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-950',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  info: {
    container: 'border-brand-200 bg-brand-50 text-brand-950',
    icon: Info,
    iconColor: 'text-brand-600',
  },
};

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-96"
    >
      {toasts.map((item) => {
        const config = TOAST_STYLES[item.type] || TOAST_STYLES.info;
        const Icon = config.icon;

        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-elevated ${config.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconColor}`} />
            <div className="min-w-0 flex-1 text-sm">
              {item.title && <p className="font-semibold">{item.title}</p>}
              <p className={item.title ? 'mt-0.5 text-xs opacity-90' : 'font-medium'}>
                {item.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
