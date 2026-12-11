import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { eventsApi, getErrorMessage, getFieldErrors } from '../../api';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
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
import EventReviewStep from '../../components/forms/EventReviewStep';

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
  const toast = useToast();
  const navigate = useNavigate();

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
  const [submitting, setSubmitting] = useState(false);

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

  const resolveStepForField = (field) => {
    if (field === 'videoUrl' || field === 'banner' || field === 'logo' || field === 'images') {
      return 1;
    }
    if (field.startsWith('organizer.') || field.startsWith('contact.')) {
      return 2;
    }
    return 0;
  };

  const handleSubmit = async () => {
    setFormError('');

    const step0Errors = validateEventDetails(values);
    if (Object.keys(step0Errors).length > 0) {
      setFieldErrors(step0Errors);
      setStep(0);
      return;
    }
    const step1Errors = validateEventMedia(values, media);
    if (Object.keys(step1Errors).length > 0) {
      setFieldErrors(step1Errors);
      setStep(1);
      return;
    }
    const step2Errors = validateEventOrganizer(values);
    if (Object.keys(step2Errors).length > 0) {
      setFieldErrors(step2Errors);
      setStep(2);
      return;
    }

    setSubmitting(true);
    let createdEvent;

    try {
      const payload = {
        name: values.name.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
        mode: values.mode,
        venue: values.venue.trim(),
        videoUrl: values.videoUrl.trim(),
        maxRegistrations: values.maxRegistrations
          ? Number(values.maxRegistrations)
          : null,
        registrationStart: values.registrationStart
          ? new Date(values.registrationStart).toISOString()
          : null,
        registrationEnd: values.registrationEnd
          ? new Date(values.registrationEnd).toISOString()
          : null,
        organizer: {
          name: values.organizer.name.trim(),
          email: values.organizer.email.trim(),
          phone: values.organizer.phone.trim(),
        },
        contact: {
          email: values.contact.email.trim(),
          phone: values.contact.phone.trim(),
        },
      };

      const data = await eventsApi.createEvent(payload);
      createdEvent = data.event;
    } catch (error) {
      const mapped = getFieldErrors(error);
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
        setStep(resolveStepForField(Object.keys(mapped)[0]));
      }
      setFormError(getErrorMessage(error, 'Failed to create event'));
      setSubmitting(false);
      return;
    }

    const hasMediaFiles =
      Boolean(media.bannerFile) ||
      Boolean(media.logoFile) ||
      media.galleryFiles.length > 0;

    if (hasMediaFiles) {
      try {
        const mediaForm = new FormData();
        if (media.bannerFile) mediaForm.append('banner', media.bannerFile);
        if (media.logoFile) mediaForm.append('logo', media.logoFile);
        for (const file of media.galleryFiles) {
          mediaForm.append('images', file);
        }
        await eventsApi.uploadEventMedia(createdEvent._id, mediaForm);
      } catch (mediaErr) {
        toast.warning(
          `Event created, but media upload failed: ${getErrorMessage(mediaErr)}`
        );
        setSubmitting(false);
        navigate(`/events/${createdEvent._id}/manage`, { replace: true });
        return;
      }
    }

    setSubmitting(false);
    toast.success('Event created! Now add free ticket categories.');
    navigate(`/events/${createdEvent._id}/tickets`, { replace: true });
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
          <EventReviewStep
            values={values}
            media={media}
            onEditStep={(target) => setStep(target)}
          />
        )}

        <div className="mt-8 flex items-center justify-between border-t border-surface-border pt-5">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 0 || submitting}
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
            <Button loading={submitting} onClick={handleSubmit}>
              Create Draft Event
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
