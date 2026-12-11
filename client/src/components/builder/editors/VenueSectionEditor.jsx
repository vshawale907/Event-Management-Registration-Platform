import { Input, Textarea } from '../../ui';

export default function VenueSectionEditor({ data = {}, onChange }) {
  return (
    <div className="space-y-4">
      <Input
        label="Section Title"
        value={data.title || ''}
        onChange={(e) => onChange({ ...data, title: e.target.value })}
        placeholder="Venue & Directions"
      />
      <Input
        label="Venue Name"
        value={data.name || ''}
        onChange={(e) => onChange({ ...data, name: e.target.value })}
        placeholder="Bengaluru Convention Centre"
      />
      <Textarea
        label="Address"
        rows={2}
        value={data.address || ''}
        onChange={(e) => onChange({ ...data, address: e.target.value })}
        placeholder="123 Tech Park Road, Bengaluru"
      />
      <Input
        label="Map URL (optional)"
        type="url"
        value={data.mapUrl || ''}
        onChange={(e) => onChange({ ...data, mapUrl: e.target.value })}
        placeholder="https://maps.google.com/..."
      />
      <Textarea
        label="Arrival / Access Instructions"
        rows={2}
        value={data.instructions || ''}
        onChange={(e) => onChange({ ...data, instructions: e.target.value })}
        placeholder="Parking, gate number, or virtual link instructions..."
      />
    </div>
  );
}
