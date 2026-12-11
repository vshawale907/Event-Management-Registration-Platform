import { Input } from '../../ui';

const SOCIAL_PLATFORMS = ['twitter', 'linkedin', 'instagram', 'youtube'];

export default function ContactSectionEditor({ data = {}, onChange }) {
  const socialLinks = data.socialLinks || {};

  const handleSocialChange = (platform, value) => {
    const next = { ...socialLinks };
    if (!value.trim()) {
      delete next[platform];
    } else {
      next[platform] = value;
    }
    onChange({ ...data, socialLinks: next });
  };

  return (
    <div className="space-y-4">
      <Input
        label="Section Title"
        value={data.title || ''}
        onChange={(e) => onChange({ ...data, title: e.target.value })}
        placeholder="Contact Organizers"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          value={data.email || ''}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
          placeholder="support@event.com"
        />
        <Input
          label="Phone"
          type="tel"
          value={data.phone || ''}
          onChange={(e) => onChange({ ...data, phone: e.target.value })}
          placeholder="+91 9876543210"
        />
      </div>
      <Input
        label="Website URL"
        type="url"
        value={data.website || ''}
        onChange={(e) => onChange({ ...data, website: e.target.value })}
        placeholder="https://event.example.com"
      />

      <div className="border-t border-surface-border pt-3">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Social Links (optional)
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {SOCIAL_PLATFORMS.map((platform) => (
            <Input
              key={platform}
              label={platform.charAt(0).toUpperCase() + platform.slice(1)}
              type="url"
              value={socialLinks[platform] || ''}
              onChange={(e) => handleSocialChange(platform, e.target.value)}
              placeholder={`https://${platform}.com/...`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
