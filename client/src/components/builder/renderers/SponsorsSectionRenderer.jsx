import { ExternalLink } from 'lucide-react';
import { resolveAssetUrl } from '../../../utils/assets';

export default function SponsorsSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';
  const items = data.items || [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'Sponsors'}
      </h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Sponsor information coming soon.</p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {items.map((sponsor, idx) => {
            const logoUrl = resolveAssetUrl(sponsor.logo);
            return (
              <div
                key={idx}
                className="flex flex-col items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-center"
              >
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt={sponsor.name}
                    className="h-12 max-w-[140px] object-contain"
                  />
                ) : (
                  <div className="flex h-12 items-center justify-center text-sm font-bold text-slate-700">
                    {sponsor.name || 'Sponsor'}
                  </div>
                )}

                <div className="mt-3 space-y-1">
                  <p className="text-sm font-bold text-slate-900">
                    {sponsor.name || 'Sponsor'}
                  </p>
                  {sponsor.tier && (
                    <span
                      style={{ color: accent, backgroundColor: `${accent}14` }}
                      className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    >
                      {sponsor.tier}
                    </span>
                  )}
                </div>

                {sponsor.website && (
                  <a
                    href={sponsor.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    <span>Website</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
