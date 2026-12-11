import { ExternalLink, Globe, Mail, Phone } from 'lucide-react';

export default function ContactSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';
  const socialEntries = Object.entries(data.socialLinks || {}).filter(
    ([, url]) => Boolean(url)
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'Contact'}
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {data.email && (
          <a
            href={`mailto:${data.email}`}
            className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <Mail className="h-4 w-4 shrink-0" style={{ color: accent }} />
            <span className="truncate">{data.email}</span>
          </a>
        )}
        {data.phone && (
          <a
            href={`tel:${data.phone}`}
            className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <Phone className="h-4 w-4 shrink-0" style={{ color: accent }} />
            <span className="truncate">{data.phone}</span>
          </a>
        )}
        {data.website && (
          <a
            href={data.website}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 text-sm text-slate-700 transition hover:bg-slate-100"
          >
            <Globe className="h-4 w-4 shrink-0" style={{ color: accent }} />
            <span className="truncate">Website</span>
          </a>
        )}
      </div>

      {socialEntries.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {socialEntries.map(([platform, url]) => (
            <a
              key={platform}
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold capitalize text-slate-700 hover:bg-slate-50"
            >
              <span>{platform}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      )}

      {!data.email && !data.phone && !data.website && socialEntries.length === 0 && (
        <p className="mt-4 text-sm text-slate-500">
          Contact details not configured yet.
        </p>
      )}
    </section>
  );
}
