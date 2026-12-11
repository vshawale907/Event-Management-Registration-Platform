import { resolveAssetUrl } from '../../../utils/assets';

const initials = (name) =>
  String(name || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'S';

export default function SpeakersSectionRenderer({ data = {}, theme = {} }) {
  const accent = theme.primaryColor || '#4f46e5';
  const items = data.items || [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
      <h2 className="text-xl font-bold text-slate-900">
        {data.title || 'Speakers'}
      </h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Speaker lineup to be announced.</p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {items.map((speaker, idx) => {
            const avatarUrl = resolveAssetUrl(speaker.avatar);
            return (
              <div
                key={idx}
                className="flex gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={speaker.name}
                    className="h-14 w-14 shrink-0 rounded-full border border-slate-200 object-cover"
                  />
                ) : (
                  <div
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                  >
                    {initials(speaker.name)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900">
                    {speaker.name || 'Speaker'}
                  </h3>
                  {(speaker.role || speaker.company) && (
                    <p className="text-xs font-medium text-slate-500">
                      {[speaker.role, speaker.company].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  {speaker.bio && (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {speaker.bio}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
