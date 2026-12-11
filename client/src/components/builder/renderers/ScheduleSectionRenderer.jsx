import { Clock, User } from 'lucide-react';

export default function ScheduleSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';
  const items = data.items || [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'Schedule'}
      </h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Schedule items coming soon.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-start sm:gap-5"
            >
              <div
                style={{ color: accent }}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold sm:w-36 sm:pt-0.5"
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{item.time || 'TBD'}</span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-900">
                  {item.title || 'Session Title'}
                </h3>
                {item.description && (
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                )}
                {item.speaker && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <User className="h-3 w-3" />
                    <span>{item.speaker}</span>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
