import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import useToast from '../../hooks/useToast';
import { Button } from '../ui';

async function copyTextToClipboard(text) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === 'undefined') {
    throw new Error('Clipboard unavailable');
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Copy command failed');
  }
}

export default function CopyPublicLinkButton({
  slug,
  size = 'sm',
  variant = 'outline',
  label = 'Copy Public Link',
  compact = false,
  className = '',
}) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  if (!slug) {
    return null;
  }

  const origin =
    typeof window !== 'undefined' ? window.location.origin : '';
  const publicUrl = `${origin}/events/${slug}`;

  const handleCopy = async () => {
    try {
      await copyTextToClipboard(publicUrl);
      setCopied(true);
      toast.success('Public event link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy link automatically');
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={publicUrl}
        aria-label={`Copy public link for ${slug}`}
        className={[
          'inline-flex items-center gap-1 rounded-lg border border-surface-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-subtle',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {copied ? (
          <Check className="h-3 w-3 text-emerald-600" />
        ) : (
          <Copy className="h-3 w-3 text-ink-subtle" />
        )}
        <span>{copied ? 'Copied' : 'Copy Link'}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      onClick={handleCopy}
      title={publicUrl}
      className={className}
      leftIcon={
        copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )
      }
    >
      {copied ? 'Copied!' : label}
    </Button>
  );
}
