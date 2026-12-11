import { Input, Select, Textarea } from '../ui';

const MODE_OPTIONS = [
  { value: 'offline', label: 'In-Person (Offline)' },
  { value: 'online', label: 'Virtual (Online)' },
];

export default function EventDetailsStep({ values, errors, onChange }) {
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Event Name"
          name="name"
          value={values.name}
          onChange={onChange}
          placeholder="TechSpark Dev Summit 2026"
          required
          error={errors.name}
        />
        <Input
          label="Category"
          name="category"
          value={values.category}
          onChange={onChange}
          placeholder="Technology, Design, Workshop..."
          required
          error={errors.category}
        />
      </div>

      <Textarea
        label="Description"
        name="description"
        rows={4}
        value={values.description}
        onChange={onChange}
        placeholder="Describe what attendees will learn or experience..."
        error={errors.description}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Event Date"
          name="date"
          type="date"
          value={values.date}
          onChange={onChange}
          required
          error={errors.date}
        />
        <Input
          label="Start Time"
          name="startTime"
          type="time"
          value={values.startTime}
          onChange={onChange}
          required
          error={errors.startTime}
        />
        <Input
          label="End Time"
          name="endTime"
          type="time"
          value={values.endTime}
          onChange={onChange}
          required
          error={errors.endTime}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Select
          label="Event Mode"
          name="mode"
          value={values.mode}
          onChange={onChange}
          options={MODE_OPTIONS}
          error={errors.mode}
        />
        <div className="sm:col-span-2">
          <Input
            label={values.mode === 'online' ? 'Meeting / Stream Venue' : 'Venue Address'}
            name="venue"
            value={values.venue}
            onChange={onChange}
            placeholder={
              values.mode === 'online'
                ? 'Zoom / YouTube Live Link'
                : 'Bengaluru Convention Centre'
            }
            required
            error={errors.venue}
          />
        </div>
      </div>

      <div className="rounded-xl border border-surface-border bg-surface-muted/60 p-4">
        <h3 className="text-sm font-semibold text-ink">
          Capacity &amp; Registration Window <span className="font-normal text-ink-subtle">(optional)</span>
        </h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <Input
            label="Max Registrations"
            name="maxRegistrations"
            type="number"
            min={1}
            value={values.maxRegistrations}
            onChange={onChange}
            placeholder="Unlimited"
            hint="Total cap across all ticket tiers"
            error={errors.maxRegistrations}
          />
          <Input
            label="Registration Opens"
            name="registrationStart"
            type="datetime-local"
            value={values.registrationStart}
            onChange={onChange}
            error={errors.registrationStart}
          />
          <Input
            label="Registration Closes"
            name="registrationEnd"
            type="datetime-local"
            value={values.registrationEnd}
            onChange={onChange}
            error={errors.registrationEnd}
          />
        </div>
      </div>
    </div>
  );
}
