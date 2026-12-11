import { resolveAssetUrl } from '../../../utils/assets';

export default function AboutSectionRenderer({ data = {}, theme = {} }) {
  const imageUrl = resolveAssetUrl(data.image);
  const accent = theme.primaryColor || '#4f46e5';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className={imageUrl ? 'grid gap-6 md:grid-cols-12 md:items-center' : ''}>
        <div className={imageUrl ? 'md:col-span-7' : ''}>
          <div className="mb-2 h-1 w-10 rounded-full" style={{ backgroundColor: accent }} />
          <h2 className="text-xl font-bold text-slate-900">
            {data.title || 'About'}
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
            {data.content || ''}
          </p>
        </div>

        {imageUrl && (
          <div className="md:col-span-5">
            <img
              src={imageUrl}
              alt={data.title || 'About event'}
              className="h-52 w-full rounded-xl border border-slate-200 object-cover"
            />
          </div>
        )}
      </div>
    </section>
  );
}
