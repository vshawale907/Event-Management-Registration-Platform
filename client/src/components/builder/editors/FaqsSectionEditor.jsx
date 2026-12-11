import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Textarea } from '../../ui';

export default function FaqsSectionEditor({ data = {}, onChange }) {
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
      items: [...items, { question: '', answer: '' }],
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
        placeholder="Frequently Asked Questions"
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Questions ({items.length})
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={addItem}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add FAQ
          </Button>
        </div>

        {items.map((faq, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-xl border border-surface-border bg-surface-muted/60 p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">
                FAQ {idx + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                aria-label={`Remove FAQ ${idx + 1}`}
                className="rounded p-1 text-ink-subtle hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Input
              label="Question"
              required
              value={faq.question || ''}
              onChange={(e) => updateItem(idx, { question: e.target.value })}
              placeholder="Who should attend?"
            />
            <Textarea
              label="Answer"
              required
              rows={2}
              value={faq.answer || ''}
              onChange={(e) => updateItem(idx, { answer: e.target.value })}
              placeholder="Developers, designers, and students..."
            />
          </div>
        ))}
      </div>
    </div>
  );
}
