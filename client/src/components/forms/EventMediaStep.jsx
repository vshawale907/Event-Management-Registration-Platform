import { ImagePlus, Trash2, Video } from 'lucide-react';
import { Button, Input } from '../ui';

export default function EventMediaStep({
  values,
  media,
  errors,
  onChange,
  onSelectBanner,
  onRemoveBanner,
  onSelectLogo,
  onRemoveLogo,
  onAddGalleryImages,
  onRemoveGalleryImage,
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Banner upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Event Banner <span className="text-xs text-ink-subtle">(16:9 recommended)</span>
          </label>
          {media.bannerPreview ? (
            <div className="overflow-hidden rounded-xl border border-surface-border bg-surface-muted">
              <img
                src={media.bannerPreview}
                alt="Event banner preview"
                className="h-36 w-full object-cover"
              />
              <div className="flex items-center justify-between px-3 py-2">
                <span className="truncate text-xs text-ink-muted">
                  {media.bannerFile?.name}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={onRemoveBanner}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-surface-muted px-4 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-6 w-6 text-brand-600" />
              <span className="mt-2 text-xs font-semibold text-ink">
                Upload Banner Image
              </span>
              <span className="mt-0.5 text-[11px] text-ink-subtle">
                JPEG, PNG, WebP, GIF up to 5 MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={onSelectBanner}
                className="sr-only"
              />
            </label>
          )}
          {errors.banner && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{errors.banner}</p>
          )}
        </div>

        {/* Event Logo upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Event Logo / Badge
          </label>
          {media.logoPreview ? (
            <div className="flex h-36 items-center gap-4 rounded-xl border border-surface-border bg-surface-muted p-4">
              <img
                src={media.logoPreview}
                alt="Event logo preview"
                className="h-20 w-20 rounded-xl border border-surface-border bg-white object-cover"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <p className="truncate text-xs font-medium text-ink">
                  {media.logoFile?.name}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onRemoveLogo}
                  leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Remove
                </Button>
              </div>
            </div>
          ) : (
            <label className="flex h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-surface-muted px-4 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-6 w-6 text-brand-600" />
              <span className="mt-2 text-xs font-semibold text-ink">
                Upload Event Logo
              </span>
              <span className="mt-0.5 text-[11px] text-ink-subtle">
                Square image recommended
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={onSelectLogo}
                className="sr-only"
              />
            </label>
          )}
          {errors.logo && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{errors.logo}</p>
          )}
        </div>
      </div>

      {/* Gallery images */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-sm font-medium text-ink">
            Gallery Images <span className="text-xs text-ink-subtle">(up to 10)</span>
          </label>
          <span className="text-xs text-ink-subtle">
            {media.galleryFiles.length} / 10 selected
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {media.galleryPreviews.map((url, idx) => (
            <div
              key={url}
              className="group relative overflow-hidden rounded-xl border border-surface-border bg-surface-muted"
            >
              <img
                src={url}
                alt={`Gallery preview ${idx + 1}`}
                className="h-24 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemoveGalleryImage(idx)}
                aria-label={`Remove gallery image ${idx + 1}`}
                className="absolute right-1.5 top-1.5 rounded-md bg-slate-900/70 p-1 text-white opacity-90 transition hover:bg-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {media.galleryFiles.length < 10 && (
            <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-surface-muted text-center transition hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-5 w-5 text-brand-600" />
              <span className="mt-1 text-xs font-medium text-ink-muted">
                Add Photos
              </span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={onAddGalleryImages}
                className="sr-only"
              />
            </label>
          )}
        </div>
        {errors.images && (
          <p className="mt-1.5 text-xs font-medium text-red-600">{errors.images}</p>
        )}
      </div>

      <Input
        label="Promo Video URL"
        name="videoUrl"
        type="url"
        value={values.videoUrl}
        onChange={onChange}
        leftIcon={<Video className="h-4 w-4" />}
        placeholder="https://youtube.com/watch?v=..."
        error={errors.videoUrl}
      />
    </div>
  );
}
