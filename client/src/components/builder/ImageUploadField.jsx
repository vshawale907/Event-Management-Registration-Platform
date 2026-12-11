import { useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import * as orgApi from '../../api/org.api';
import { useToast } from '../../hooks/useToast';
import { resolveAssetUrl } from '../../utils/assets';
import { validateImageFile } from '../../utils/validators';
import { Input } from '../ui';

export default function ImageUploadField({
  label = 'Image',
  value = '',
  onChange,
  placeholder = 'https://... or /uploads/...',
  hint,
  previewShape = 'banner',
}) {
  const inputRef = useRef(null);
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      showToast(validationError, 'error');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const data = await orgApi.uploadAsset(file);
      const uploadedUrl = data?.url || '';
      if (uploadedUrl) {
        onChange(uploadedUrl);
        showToast('Image uploaded', 'success');
      }
    } catch (err) {
      const msg = err?.message || 'Failed to upload image.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  const resolvedPreview = value ? resolveAssetUrl(value) : '';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-slate-500" />
            )}
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                setError('');
                onChange('');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 transition hover:bg-rose-100"
              aria-label={`Remove ${label}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {resolvedPreview ? (
        <div
          className={`overflow-hidden rounded-lg border border-slate-200 bg-slate-100 ${
            previewShape === 'avatar'
              ? 'h-16 w-16 rounded-full'
              : previewShape === 'logo'
                ? 'flex h-16 w-36 items-center justify-center bg-white p-2'
                : 'h-28 w-full'
          }`}
        >
          <img
            src={resolvedPreview}
            alt={label}
            className={
              previewShape === 'logo'
                ? 'max-h-full max-w-full object-contain'
                : 'h-full w-full object-cover'
            }
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-500">
          <ImageIcon className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Upload PNG/JPG/WebP/GIF (max 5 MB) or paste an image URL below.</span>
        </div>
      )}

      <Input
        value={value}
        onChange={(e) => {
          setError('');
          onChange(e.target.value);
        }}
        placeholder={placeholder}
        error={error}
        hint={hint}
      />
    </div>
  );
}
