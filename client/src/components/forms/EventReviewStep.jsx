import { Calendar, Edit3, MapPin, Users } from 'lucide-react';
import { formatDate, formatDateTime, formatTimeRange } from '../../utils/formatters';

function ReviewSection({ title, stepIndex, onEdit, children }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface-muted/50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink">{title}</h3>
        <button
          type="button"
          onClick={() => onEdit(stepIndex)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          <Edit3 className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>
      </div>
      {children}
    </div>
  );
}

export default function EventReviewStep({ values, media, onEditStep }) {
  return (
    <div className="space-y-4">
      <ReviewSection title="Event Details &amp; Schedule" stepIndex={0} onEdit={onEditStep}>
        <div className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-bold text-ink">{values.name}</span>
            <span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
              {values.category}
            </span>
          </div>
          {values.description && (
            <p className="whitespace-pre-line text-xs leading-relaxed text-ink-muted">
              {values.description}
            </p>
          )}
          <div className="grid gap-2 pt-2 text-xs text-ink-muted sm:grid-cols-3">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-ink-subtle" />
              {formatDate(values.date)} · {formatTimeRange(values.startTime, values.endTime)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
              {values.venue} ({values.mode})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-ink-subtle" />
              Max: {values.maxRegistrations ? `${values.maxRegistrations} seats` : 'Unlimited'}
            </span>
          </div>
          {(values.registrationStart || values.registrationEnd) && (
            <p className="text-xs text-ink-muted">
              Registration window: {values.registrationStart ? formatDateTime(values.registrationStart) : 'Immediate'} —{' '}
              {values.registrationEnd ? formatDateTime(values.registrationEnd) : 'Until event end'}
            </p>
          )}
        </div>
      </ReviewSection>

      <ReviewSection title="Media" stepIndex={1} onEdit={onEditStep}>
        <div className="space-y-3 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-4">
            {media.bannerPreview && (
              <div>
                <p className="mb-1 font-medium text-ink">Banner</p>
                <img
                  src={media.bannerPreview}
                  alt="Banner preview"
                  className="h-16 w-28 rounded-lg border border-surface-border object-cover"
                />
              </div>
            )}
            {media.logoPreview && (
              <div>
                <p className="mb-1 font-medium text-ink">Logo</p>
                <img
                  src={media.logoPreview}
                  alt="Logo preview"
                  className="h-16 w-16 rounded-lg border border-surface-border object-cover"
                />
              </div>
            )}
            {!media.bannerPreview && !media.logoPreview && media.galleryPreviews.length === 0 && (
              <p>No images selected (you can upload media anytime later).</p>
            )}
          </div>
          {media.galleryPreviews.length > 0 && (
            <p>{media.galleryPreviews.length} gallery photo(s) ready to upload.</p>
          )}
          {values.videoUrl && <p>Promo Video: {values.videoUrl}</p>}
        </div>
      </ReviewSection>

      <ReviewSection title="Organizer &amp; Contact" stepIndex={2} onEdit={onEditStep}>
        <div className="grid gap-3 text-xs text-ink-muted sm:grid-cols-2">
          <div>
            <p className="font-semibold text-ink">Organizer</p>
            <p>Name: {values.organizer.name || '—'}</p>
            <p>Email: {values.organizer.email || '—'}</p>
            <p>Phone: {values.organizer.phone || '—'}</p>
          </div>
          <div>
            <p className="font-semibold text-ink">Support Contact</p>
            <p>Email: {values.contact.email || '—'}</p>
            <p>Phone: {values.contact.phone || '—'}</p>
          </div>
        </div>
      </ReviewSection>
    </div>
  );
}
