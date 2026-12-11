import { Input, Textarea } from '../../ui';
import ImageUploadField from '../ImageUploadField';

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
      <ImageUploadField
        label="Section Image (optional)"
        value={data.image || ''}
        onChange={(url) => onChange({ ...data, image: url })}
      />
    </div>
  );
}
