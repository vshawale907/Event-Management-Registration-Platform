import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import {
  validateEventDetails,
  validateEventMedia,
  validateEventOrganizer,
  validateImageFile,
} from '../../utils/validators';
import { Button } from '../../components/ui';
import EventDetailsStep from '../../components/forms/EventDetailsStep';
import EventMediaStep from '../../components/forms/EventMediaStep';
import EventOrganizerStep from '../../components/forms/EventOrganizerStep';

const WIZARD_STEPS = [
  { id: 'details', title: 'Event Details', subtitle: 'Title, schedule, venue & limits' },
  { id: 'media', title: 'Media', subtitle: 'Banner, logo, gallery & video' },
  { id: 'organizer', title: 'Organizer & Contact', subtitle: 'Host & attendee support info' },
  { id: 'review', title: 'Review & Create', subtitle: 'Verify everything before saving' },
];

const INITIAL_FORM_STATE = {
  name: '',
  category: '',
  description: '',
  date: '',
  startTime: '09:00',
  endTime: '17:00',
  mode: 'offline',
  venue: '',
  maxRegistrations: '',
  registrationStart: '',
  registrationEnd: '',
  videoUrl: '',
  organizer: { name: '', email: '', phone: '' },
  contact: { email: '', phone: '' },
};

export default function CreateEventPage() {
  const { organization } = useAuth();

  const [step, setStep] = useState(0);
  const [values, setValues] = useState(INITIAL_FORM_STATE);
  const [media, setMedia] = useState({
    bannerFile: null,
    bannerPreview: '',
    logoFile: null,
    logoPreview: '',
    galleryFiles: [],
    galleryPreviews: [],
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const mediaRef = useRef(media);
  useEffect(() => {
    mediaRef.current = media;
  }, [media]);

  useEffect(() => {
    return () => {
      const m = mediaRef.current;
      if (m.bannerPreview) URL.revokeObjectURL(m.bannerPreview);
      if (m.logoPreview) URL.revokeObjectURL(m.logoPreview);
      m.galleryPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const clearErrorKey = (key) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
    if (formError) setFormError('');
  };

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    clearErrorKey(name);
  };

  const handleNestedChange = (group, field, value) => {
    setValues((prev) => ({
      ...prev,
      [group]: { ...prev[group], [field]: value },
    }));
    clearErrorKey(`${group}.${field}`);
  };

  const handlePrefillFromOrg = () => {
    if (!organization) return;
    setValues((prev) => ({
      ...prev,
      organizer: {
        name: organization.name || '',
        email: organization.email || '',
        phone: organization.phone || '',
      },
      contact: {
        email: organization.email || '',
        phone: organization.phone || '',
      },
    }));
    setFieldErrors((prev) => ({
      ...prev,
      'organizer.email': '',
      'organizer.phone': '',
      'contact.email': '',
      'contact.phone': '',
    }));
  };

  const handleSelectSingleMedia = (kind, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const err = validateImageFile(file);
    if (err) {
      setFieldErrors((prev) => ({ ...prev, [kind]: err }));
      event.target.value = '';
      return;
    }

    const fileKey = kind === 'banner' ? 'bannerFile' : 'logoFile';
    const previewKey = kind === 'banner' ? 'bannerPreview' : 'logoPreview';

    setMedia((prev) => {
      if (prev[previewKey]) URL.revokeObjectURL(prev[previewKey]);
      return {
        ...prev,
        [fileKey]: file,
        [previewKey]: URL.createObjectURL(file),
      };
    });
    clearErrorKey(kind);
  };

  const handleRemoveSingleMedia = (kind) => {
    const fileKey = kind === 'banner' ? 'bannerFile' : 'logoFile';
    const previewKey = kind === 'banner' ? 'bannerPreview' : 'logoPreview';
    setMedia((prev) => {
      if (prev[previewKey]) URL.revokeObjectURL(prev[previewKey]);
      return { ...prev, [fileKey]: null, [previewKey]: '' };
    });
  };

  const handleAddGalleryImages = (event) => {
    const chosen = Array.from(event.target.files || []);
    event.target.value = '';
    if (chosen.length === 0) return;

    if (media.galleryFiles.length + chosen.length > 10) {
      setFieldErrors((prev) => ({
        ...prev,
        images: 'Maximum 10 gallery images are allowed per event.',
      }));
      return;
    }

    for (const file of chosen) {
      const err = validateImageFile(file);
      if (err) {
        setFieldErrors((prev) => ({ ...prev, images: err }));
        return;
      }
    }

    setMedia((prev) => ({
      ...prev,
      galleryFiles: [...prev.galleryFiles, ...chosen],
      galleryPreviews: [
        ...prev.galleryPreviews,
        ...chosen.map((file) => URL.createObjectURL(file)),
      ],
    }));
    clearErrorKey('images');
  };

  const handleRemoveGalleryImage = (idx) => {
    setMedia((prev) => {
      const targetUrl = prev.galleryPreviews[idx];
      if (targetUrl) URL.revokeObjectURL(targetUrl);
      return {
        ...prev,
        galleryFiles: prev.galleryFiles.filter((_, i) => i !== idx),
        galleryPreviews: prev.galleryPreviews.filter((_, i) => i !== idx),
      };
    });
  };

  const validateStep = (targetStep) => {
    if (targetStep === 0) return validateEventDetails(values);
    if (targetStep === 1) return validateEventMedia(values, media);
    if (targetStep === 2) return validateEventOrganizer(values);
    return {};
  };

  const handleNext = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setFieldErrors(stepErrors);
      return;
    }
    setFieldErrors({});
    setFormError('');
    setStep((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
  };

  const handleBack = () => {
    setFormError('');
    setStep((prev) => Math.max(0, prev - 1));
  };

  const isLastStep = step === WIZARD_STEPS.length - 1;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Events</span>
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-ink">Create New Event</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Your event starts as a draft until you add tickets and publish it.
        </p>
      </div>

      {/* Stepper */}
      <nav aria-label="Event creation progress" className="card-surface p-4">
        <ol className="grid gap-3 sm:grid-cols-4">
          {WIZARD_STEPS.map((item, idx) => {
            const isCompleted = idx < step;
            const isCurrent = idx === step;
            const canClick = idx < step;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!canClick}
                  onClick={() => canClick && setStep(idx)}
                  className={[
                    'flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition',
                    isCurrent
                      ? 'border-brand-300 bg-brand-50/70'
                      : isCompleted
                        ? 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50'
                        : 'border-surface-border bg-surface-muted/50 opacity-75',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      isCurrent
                        ? 'bg-brand-600 text-white'
                        : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-ink-muted',
                    ].join(' ')}
                  >
                    {isCompleted ? <Check className="h-4 w-4" /> : idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 border-b border-surface-border pb-4">
          <h2 className="text-lg font-bold text-ink">
            {WIZARD_STEPS[step].title}
          </h2>
          <p className="text-sm text-ink-muted">
            {WIZARD_STEPS[step].subtitle}
          </p>
        </div>

        {step === 0 && (
          <EventDetailsStep
            values={values}
            errors={fieldErrors}
            onChange={handleFieldChange}
          />
        )}
        {step === 1 && (
          <EventMediaStep
            values={values}
            media={media}
            errors={fieldErrors}
            onChange={handleFieldChange}
            onSelectBanner={(e) => handleSelectSingleMedia('banner', e)}
            onRemoveBanner={() => handleRemoveSingleMedia('banner')}
            onSelectLogo={(e) => handleSelectSingleMedia('logo', e)}
            onRemoveLogo={() => handleRemoveSingleMedia('logo')}
            onAddGalleryImages={handleAddGalleryImages}
            onRemoveGalleryImage={handleRemoveGalleryImage}
          />
        )}
        {step === 2 && (
          <EventOrganizerStep
            values={values}
            errors={fieldErrors}
            onNestedChange={handleNestedChange}
            onPrefillFromOrg={handlePrefillFromOrg}
          />
        )}
        {step === 3 && (
          <div className="text-sm text-ink-muted">
            Ready to review {values.name || 'your event'}.
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-surface-border pt-5">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 0}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>

          {!isLastStep ? (
            <Button
              onClick={handleNext}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue
            </Button>
          ) : (
            <Button onClick={() => {}}>Create Draft Event</Button>
          )}
        </div>
      </div>
    </div>
  );
}
