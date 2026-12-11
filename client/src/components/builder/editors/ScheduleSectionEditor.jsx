import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Textarea } from '../../ui';

export default function ScheduleSectionEditor({ data = {}, onChange }) {
  const items = data.items || [];

  const updateItem = (idx, patch) => {
    const next = items.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    onChange({ ...data, items: next });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [
        ...items,
        { time: '10:00 - 11:00', title: '', description: '', speaker: '' },
      ],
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
        placeholder="Event Schedule"
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Sessions ({items.length})
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={addItem}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add Session
          </Button>
        </div>

        {items.map((item, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-surface-border bg-surface-muted/60 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                Session {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove session ${idx + 1}`}
                className="rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Time"
                required
                value={item.time || ''}
                onChange={(e) => updateItem(idx, { time: e.target.value })}
                placeholder="10:00 - 11:00"
              />
              <Input
                label="Speaker (optional)"
                value={item.speaker || ''}
                onChange={(e) => updateItem(idx, { speaker: e.target.value })}
                placeholder="Speaker name"
              />
            </div>
            <Input
              label="Session Title"
              required
              value={item.title || ''}
              onChange={(e) => updateItem(idx, { title: e.target.value })}
              placeholder="Keynote Talk"
            />
            <Textarea
              label="Description"
              rows={2}
              value={item.description || ''}
              onChange={(e) => updateItem(idx, { description: e.target.value })}
              placeholder="Session summary..."
            />
          </div>
        ))}
      </div>
    </div>
  );
}
