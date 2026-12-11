import { ExternalLink, MapPin } from 'lucide-react';

export default function VenueSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'Venue'}
      </h2>

      <div className="mt-4 flex flex-col gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          {data.name && (
            <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <MapPin className="h-4 w-4 shrink-0" style={{ color: accent }} />
              <span>{data.name}</span>
            </p>
          )}
          {data.address && (
            <p className="whitespace-pre-line text-sm text-slate-600">
              {data.address}
            </p>
          )}
          {data.instructions && (
            <p className="pt-1 text-xs leading-relaxed text-slate-500">
              {data.instructions}
            </p>
          )}
          {!data.name && !data.address && !data.instructions && (
            <p className="text-sm text-slate-500">Venue details coming soon.</p>
          )}
        </div>

        {data.mapUrl && (
          <a
            href={data.mapUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: accent, borderColor: `${accent}44` }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border bg-white px-3.5 py-2 text-xs font-semibold transition hover:bg-slate-50"
          >
            <span>Open Map</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </section>
  );
}
