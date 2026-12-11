import { Input, Textarea } from '../../ui';

export default function AboutSectionEditor({ data = {}, onChange }) {
  return (
    <div className="space-y-4">
      <Input
        label="Section Title"
        value={data.title || ''}
        onChange={(e) => onChange({ ...data, title: e.target.value })}
        placeholder="About This Event"
      />
      <Textarea
        label="About Content"
        rows={5}
        required
        value={data.content || ''}
        onChange={(e) => onChange({ ...data, content: e.target.value })}
        placeholder="Share the mission, audience, and key takeaways..."
      />
      <Input
        label="Image URL (optional)"
        value={data.image || ''}
        onChange={(e) => onChange({ ...data, image: e.target.value })}
        placeholder="https://... or /uploads/..."
      />
    </div>
  );
}
