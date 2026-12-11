import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Textarea } from '../../ui';
import ImageUploadField from '../ImageUploadField';

export default function SpeakersSectionEditor({ data = {}, onChange }) {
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
      items: [...items, { name: '', role: '', company: '', bio: '', avatar: '' }],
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
        placeholder="Speakers"
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Speakers ({items.length})
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={addItem}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Speaker
          </Button>
        </div>

        {items.map((speaker, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-surface-border bg-surface-muted/60 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                Speaker {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove speaker ${idx + 1}`}
                className="rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Input
              label="Full Name"
              required
              value={speaker.name || ''}
              onChange={(e) => updateItem(idx, { name: e.target.value })}
              placeholder="Dr. Ananya Rao"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Role / Title"
                value={speaker.role || ''}
                onChange={(e) => updateItem(idx, { role: e.target.value })}
                placeholder="Staff Engineer"
              />
              <Input
                label="Company"
                value={speaker.company || ''}
                onChange={(e) => updateItem(idx, { company: e.target.value })}
                placeholder="Acme Cloud"
              />
            </div>
            <Textarea
              label="Bio"
              rows={2}
              value={speaker.bio || ''}
              onChange={(e) => updateItem(idx, { bio: e.target.value })}
              placeholder="Short speaker bio..."
            />
            <ImageUploadField
              label="Avatar (optional)"
              value={speaker.avatar || ''}
              onChange={(url) => updateItem(idx, { avatar: url })}
              previewShape="avatar"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
