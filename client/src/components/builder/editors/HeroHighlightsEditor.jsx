import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Input, Textarea } from '../../ui';

export default function HeroHighlightsEditor({
  hero = {},
  highlights = [],
  onChangeHero,
  onChangeHighlights,
}) {
  const [draftHighlight, setDraftHighlight] = useState('');

  const handleAddHighlight = () => {
    const trimmed = draftHighlight.trim();
    if (!trimmed || highlights.length >= 20) return;
    onChangeHighlights([...highlights, trimmed]);
    setDraftHighlight('');
  };

  const handleEditHighlight = (idx, value) => {
    onChangeHighlights(highlights.map((item, i) => (i === idx ? value : item)));
  };

  const handleRemoveHighlight = (idx) => {
    onChangeHighlights(highlights.filter((_, i) => i !== idx));
  };

  return (
    <div className="card-surface space-y-5 p-5">
      <div>
        <h2 className="text-sm font-bold text-ink">Hero Banner &amp; Text</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Customize the top headline and banner visitors see first.
        </p>
      </div>

      <Input
        label="Hero Heading"
        value={hero.heading || ''}
        onChange={(e) => onChangeHero({ ...hero, heading: e.target.value })}
        placeholder="DevConf 2026"
      />

      <Textarea
        label="Hero Subheading"
        rows={3}
        value={hero.subheading || ''}
        onChange={(e) => onChangeHero({ ...hero, subheading: e.target.value })}
        placeholder="A short compelling tagline for your event..."
      />

      <Input
        label="Banner Image URL"
        value={hero.bannerImage || ''}
        onChange={(e) => onChangeHero({ ...hero, bannerImage: e.target.value })}
        placeholder="https://... or /uploads/..."
        hint="Leave blank to use a gradient generated from your primary color"
      />

      <div className="border-t border-surface-border pt-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle">
            Event Highlights ({highlights.length}/20)
          </h3>
        </div>

        {highlights.length > 0 && (
          <div className="mb-3 space-y-2">
            {highlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => handleEditHighlight(idx, e.target.value)}
                  className="block w-full rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveHighlight(idx)}
                  aria-label={`Remove highlight ${idx + 1}`}
                  className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={draftHighlight}
            onChange={(e) => setDraftHighlight(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddHighlight();
              }
            }}
            placeholder="e.g. Free Swag, Live Workshops..."
            className="block w-full rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-sm text-ink focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
          <Button
            size="sm"
            variant="outline"
            disabled={highlights.length >= 20}
            onClick={handleAddHighlight}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
