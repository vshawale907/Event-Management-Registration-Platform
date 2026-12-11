import { Plus, Trash2 } from 'lucide-react';
import { Button, Input } from '../../ui';
import ImageUploadField from '../ImageUploadField';

export default function SponsorsSectionEditor({ data = {}, onChange }) {
  const items = data.items || [];

  const updateItem = (idx, patch) => {
    onChange({
      ...data,
      items: items.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [...items, { name: '', tier: 'Gold', logo: '', website: '' }],
    });
  };

  const removeItem = (idx) => {
    onChange({ ...data, items: items.filter((_, i) => i !== idx) });
  };

  return (
    <div className="space-y-4">
      <Input
        label="Section Title"
        value={data.title || ''}
        onChange={(e) => onChange({ ...data, title: e.target.value })}
        placeholder="Sponsors & Partners"
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Sponsors ({items.length})
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={addItem}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Sponsor
          </Button>
        </div>

        {items.map((sponsor, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-surface-border bg-surface-muted/60 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                Sponsor {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove sponsor ${idx + 1}`}
                className="rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Sponsor Name"
                required
                value={sponsor.name || ''}
                onChange={(e) => updateItem(idx, { name: e.target.value })}
                placeholder="CloudCo"
              />
              <Input
                label="Tier"
                value={sponsor.tier || ''}
                onChange={(e) => updateItem(idx, { tier: e.target.value })}
                placeholder="Gold, Silver, Community..."
              />
            </div>
            <ImageUploadField
              label="Logo (optional)"
              value={sponsor.logo || ''}
              onChange={(url) => updateItem(idx, { logo: url })}
              previewShape="logo"
            />
            <Input
              label="Website URL (optional)"
              type="url"
              value={sponsor.website || ''}
              onChange={(e) => updateItem(idx, { website: e.target.value })}
              placeholder="https://sponsor.example.com"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
