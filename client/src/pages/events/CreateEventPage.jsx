import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '../../components/ui';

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
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');

  const isLastStep = step === WIZARD_STEPS.length - 1;

  const handleNext = () => {
    setStep((prev) => Math.min(WIZARD_STEPS.length - 1, prev + 1));
  };

  const handleBack = () => {
    setFormError('');
    setStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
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

      {/* Active step panel */}
      <div className="card-surface p-6 sm:p-8">
        <div className="mb-6 border-b border-surface-border pb-4">
          <h2 className="text-lg font-bold text-ink">
            {WIZARD_STEPS[step].title}
          </h2>
          <p className="text-sm text-ink-muted">
            {WIZARD_STEPS[step].subtitle}
          </p>
        </div>

        <div className="min-h-[220px] text-sm text-ink-muted">
          Step {step + 1}: {WIZARD_STEPS[step].title} ({values.name || 'New event'})
          {Object.keys(fieldErrors).length > 0 && (
            <p className="mt-2 text-red-600">Please fix highlighted fields.</p>
          )}
        </div>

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
            <Button onClick={() => setValues((prev) => prev)}>
              Create Draft Event
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
