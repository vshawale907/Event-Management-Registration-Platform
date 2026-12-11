import { Calendar, MapPin, Sparkles } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/assets';
import { formatDate, formatTimeRange } from '../../utils/formatters';
import SECTION_RENDERERS from './renderers';

export default function LandingPreviewRenderer({
  event,
  landing,
  sectionRenderers = SECTION_RENDERERS,
  actionSlot = null,
}) {
  const template = landing?.template || 'modern';
  const isBold = template === 'bold';
  const theme = landing?.theme || {};
  const hero = landing?.hero || {};
  const highlights = landing?.highlights || [];
  const primaryColor = theme.primaryColor || '#4f46e5';
  const background = theme.background || '#ffffff';
  const fontFamily = theme.fontFamily || 'Plus Jakarta Sans';

  const enabledSections = [...(landing?.sections || [])]
    .filter((s) => s.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const bannerUrl = resolveAssetUrl(hero.bannerImage || event?.banner);

  return (
    <div
      style={{ backgroundColor: background, fontFamily }}
      className="min-h-full text-slate-900"
    >
      {/* Hero Banner */}
      {isBold ? (
        <header
          style={{
            background: `radial-gradient(circle at top right, ${primaryColor}55, #0f172a 60%)`,
          }}
          className="relative overflow-hidden bg-slate-950 px-6 py-14 text-white sm:px-10 sm:py-20"
        >
          <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-12">
            <div className={bannerUrl ? 'lg:col-span-7' : 'lg:col-span-8'}>
              {event?.category && (
                <span
                  style={{ backgroundColor: primaryColor }}
                  className="inline-flex items-center rounded-md px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-white shadow-sm"
                >
                  {event.category}
                </span>
              )}
              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
                {hero.heading || event?.name || 'Event Title'}
              </h1>
              {(hero.subheading || event?.description) && (
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  {hero.subheading || event.description}
                </p>
              )}

              {event && (
                <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-200 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                    <Calendar className="h-4 w-4 text-brand-300" />
                    {formatDate(event.date)} · {formatTimeRange(event.startTime, event.endTime)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                    <MapPin className="h-4 w-4 text-brand-300" />
                    {event.venue} ({event.mode})
                  </span>
                </div>
              )}

              {actionSlot && <div className="mt-8">{actionSlot}</div>}
            </div>

            {bannerUrl ? (
              <div className="lg:col-span-5">
                <div
                  style={{ borderColor: primaryColor }}
                  className="overflow-hidden rounded-2xl border-2 bg-slate-900 shadow-2xl"
                >
                  <img
                    src={bannerUrl}
                    alt={hero.heading || event?.name || 'Event showcase'}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </div>
            ) : event ? (
              <div className="lg:col-span-4">
                <div
                  style={{ borderTopColor: primaryColor }}
                  className="rounded-2xl border border-white/15 border-t-4 bg-white/5 p-6 backdrop-blur-sm"
                >
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Quick Summary
                  </p>
                  <p className="mt-2 text-2xl font-extrabold text-white">
                    {formatDate(event.date)}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">
                    {formatTimeRange(event.startTime, event.endTime)}
                  </p>
                  <p className="mt-4 border-t border-white/10 pt-3 text-xs uppercase tracking-wider text-slate-400">
                    {event.mode === 'online' ? 'Virtual Access · Free' : 'In-Person · Free Pass'}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </header>
      ) : (
        <header
          style={{
            background: bannerUrl
              ? undefined
              : `linear-gradient(135deg, ${primaryColor}, #1e1b4b)`,
          }}
          className="relative overflow-hidden px-6 py-14 text-white sm:px-10 sm:py-20"
        >
          {bannerUrl && (
            <>
              <img
                src={bannerUrl}
                alt={hero.heading || event?.name || 'Event banner'}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 bg-slate-950/65"
                aria-hidden="true"
              />
            </>
          )}

          <div className="relative mx-auto max-w-4xl">
            {event?.category && (
              <span
                style={{ backgroundColor: primaryColor }}
                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white"
              >
                {event.category}
              </span>
            )}
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
              {hero.heading || event?.name || 'Event Title'}
            </h1>
            {(hero.subheading || event?.description) && (
              <p className="mt-3 max-w-2xl text-base text-slate-100/90 sm:text-lg">
                {hero.subheading || event.description}
              </p>
            )}

            {event && (
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-100">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {formatDate(event.date)} ·{' '}
                  {formatTimeRange(event.startTime, event.endTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {event.venue} ({event.mode})
                </span>
              </div>
            )}

            {actionSlot && <div className="mt-7">{actionSlot}</div>}
          </div>
        </header>
      )}

      {/* Highlights strip */}
      {highlights.length > 0 && (
        <div
          className={
            isBold
              ? 'border-b border-slate-800 bg-slate-900 px-6 py-4'
              : 'border-b border-slate-200/80 bg-white/80 px-6 py-4'
          }
        >
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2.5">
            {highlights.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                style={
                  isBold
                    ? { backgroundColor: primaryColor, color: '#ffffff' }
                    : { borderColor: `${primaryColor}33`, color: primaryColor }
                }
                className={
                  isBold
                    ? 'inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold shadow-xs'
                    : 'inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs font-semibold'
                }
              >
                <Sparkles className="h-3.5 w-3.5" />
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic Sections */}
      <div
        className={`mx-auto space-y-10 px-6 py-10 ${
          isBold ? 'max-w-5xl' : 'max-w-4xl'
        }`}
      >
        {enabledSections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
            Enable or add sections from the left panel to compose your landing page.
          </div>
        ) : (
          enabledSections.map((section) => {
            const Renderer = sectionRenderers[section.type];
            if (!Renderer) {
              return (
                <section
                  key={section.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <h2 className="text-lg font-bold capitalize text-slate-900">
                    {section.data?.title || section.type}
                  </h2>
                  <p className="mt-2 text-xs text-slate-500">
                    Section type: {section.type}
                  </p>
                </section>
              );
            }

            if (isBold) {
              return (
                <div
                  key={section.id}
                  style={{ borderLeftColor: primaryColor }}
                  className="overflow-hidden rounded-2xl border border-slate-200 border-l-4 shadow-sm"
                >
                  <Renderer
                    data={section.data || {}}
                    theme={{ primaryColor, background, fontFamily }}
                  />
                </div>
              );
            }

            return (
              <Renderer
                key={section.id}
                data={section.data || {}}
                theme={{ primaryColor, background, fontFamily }}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
