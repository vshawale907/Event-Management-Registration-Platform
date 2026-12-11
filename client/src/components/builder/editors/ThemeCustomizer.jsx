import { Input, Select } from '../../ui';

const TEMPLATE_OPTIONS = [
  {
    id: 'modern',
    name: 'Modern Editorial',
    description: 'Clean full-bleed banner header and airy card sections.',
  },
  {
    id: 'bold',
    name: 'Bold Showcase',
    description: 'High-contrast dark split hero with framed media and accent borders.',
  },
];

const COLOR_PRESETS = [
  '#4f46e5',
  '#2563eb',
  '#7c3aed',
  '#0d9488',
  '#e11d48',
  '#ea580c',
];

const BACKGROUND_PRESETS = [
  { label: 'Pure White', value: '#ffffff' },
  { label: 'Soft Slate', value: '#f8fafc' },
  { label: 'Warm Cream', value: '#fffbeb' },
  { label: 'Cool Indigo Tint', value: '#eef2ff' },
];

const FONT_OPTIONS = [
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern)' },
  { value: 'Inter', label: 'Inter (Clean Sans)' },
  { value: 'Georgia, serif', label: 'Georgia (Editorial Serif)' },
  { value: 'Trebuchet MS, sans-serif', label: 'Trebuchet MS (Geometric)' },
  { value: 'JetBrains Mono, monospace', label: 'JetBrains Mono (Technical)' },
];

export default function ThemeCustomizer({
  template = 'modern',
  theme = {},
  onChange,
  onChangeTemplate,
}) {
  const primaryColor = theme.primaryColor || '#4f46e5';
  const background = theme.background || '#ffffff';
  const fontFamily = theme.fontFamily || 'Plus Jakarta Sans';

  const updateTheme = (patch) => {
    onChange({
      primaryColor,
      background,
      fontFamily,
      ...patch,
    });
  };

  return (
    <div className="card-surface space-y-5 p-5">
      <div>
        <h2 className="text-sm font-bold text-ink">Template &amp; Theme</h2>
        <p className="mt-0.5 text-xs text-ink-muted">
          Choose a layout template and customize accent color, background tone, and typography.
        </p>
      </div>

      {/* Template Switcher */}
      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-ink">
          Landing Template
        </label>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {TEMPLATE_OPTIONS.map((tpl) => {
            const active = template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChangeTemplate?.(tpl.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-500/15'
                    : 'border-surface-border bg-surface hover:border-slate-300'
                }`}
              >
                <p className="text-xs font-bold text-ink">{tpl.name}</p>
                <p className="mt-1 text-[11px] leading-snug text-ink-muted">
                  {tpl.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Color */}
      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-ink">
          Primary Accent Color
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_PRESETS.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => updateTheme({ primaryColor: hex })}
              aria-label={`Select color ${hex}`}
              style={{ backgroundColor: hex }}
              className={`h-7 w-7 rounded-full border-2 transition ${
                primaryColor.toLowerCase() === hex
                  ? 'scale-110 border-slate-900'
                  : 'border-white shadow-sm'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(primaryColor) ? primaryColor : '#4f46e5'}
            onChange={(e) => updateTheme({ primaryColor: e.target.value })}
            aria-label="Pick primary accent color"
            className="h-10 w-12 cursor-pointer rounded-lg border border-surface-border bg-surface p-1"
          />
          <Input
            value={primaryColor}
            onChange={(e) => updateTheme({ primaryColor: e.target.value })}
            placeholder="#4f46e5"
          />
        </div>
      </div>

      {/* Page Background */}
      <div className="space-y-2.5">
        <label className="block text-sm font-medium text-ink">
          Page Background
        </label>
        <div className="grid grid-cols-2 gap-2">
          {BACKGROUND_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => updateTheme({ background: preset.value })}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                background.toLowerCase() === preset.value
                  ? 'border-brand-500 bg-brand-50 text-brand-800'
                  : 'border-surface-border bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              <span
                style={{ backgroundColor: preset.value }}
                className="h-4 w-4 rounded border border-slate-300"
              />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(background) ? background : '#ffffff'}
            onChange={(e) => updateTheme({ background: e.target.value })}
            aria-label="Pick page background color"
            className="h-10 w-12 cursor-pointer rounded-lg border border-surface-border bg-surface p-1"
          />
          <Input
            value={background}
            onChange={(e) => updateTheme({ background: e.target.value })}
            placeholder="#ffffff"
          />
        </div>
      </div>

      {/* Font Family */}
      <Select
        label="Font Family"
        value={fontFamily}
        onChange={(e) => updateTheme({ fontFamily: e.target.value })}
        options={FONT_OPTIONS}
      />
    </div>
  );
}
