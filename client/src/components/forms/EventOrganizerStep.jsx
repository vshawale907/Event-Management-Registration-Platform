import { Sparkles } from 'lucide-react';
import { Button, Input } from '../ui';

export default function EventOrganizerStep({
  values,
  errors,
  onNestedChange,
  onPrefillFromOrg,
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-brand-100 bg-brand-50/60 px-4 py-3">
        <p className="text-xs text-brand-900">
          Display host details and attendee support contact on your public event page.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={onPrefillFromOrg}
          leftIcon={<Sparkles className="h-3.5 w-3.5" />}
        >
          Use Organization Profile
        </Button>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-ink">Organizer Details</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Organizer Name"
            value={values.organizer.name}
            onChange={(e) => onNestedChange('organizer', 'name', e.target.value)}
            placeholder="TechSpark Collective"
            error={errors['organizer.name']}
          />
          <Input
            label="Organizer Email"
            type="email"
            value={values.organizer.email}
            onChange={(e) => onNestedChange('organizer', 'email', e.target.value)}
            placeholder="host@org.com"
            error={errors['organizer.email']}
          />
          <Input
            label="Organizer Phone"
            type="tel"
            value={values.organizer.phone}
            onChange={(e) => onNestedChange('organizer', 'phone', e.target.value)}
            placeholder="+91 9876543210"
            error={errors['organizer.phone']}
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-surface-border pt-5">
        <h3 className="text-sm font-semibold text-ink">Public Attendee Support Contact</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Support Email"
            type="email"
            value={values.contact.email}
            onChange={(e) => onNestedChange('contact', 'email', e.target.value)}
            placeholder="support@org.com"
            error={errors['contact.email']}
          />
          <Input
            label="Support Phone"
            type="tel"
            value={values.contact.phone}
            onChange={(e) => onNestedChange('contact', 'phone', e.target.value)}
            placeholder="+91 9876543210"
            error={errors['contact.phone']}
          />
        </div>
      </div>
    </div>
  );
}
