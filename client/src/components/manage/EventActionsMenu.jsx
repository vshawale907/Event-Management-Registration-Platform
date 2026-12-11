import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ban,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  EyeOff,
  Globe,
  Lock,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';
import { eventsApi, getErrorMessage } from '../../api';
import useToast from '../../hooks/useToast';
import CopyPublicLinkButton from '../events/CopyPublicLinkButton';
import { Button, Modal } from '../ui';

const CONFIRM_CONFIG = {
  publish: {
    title: 'Publish Event?',
    description:
      'Your event page will become publicly accessible and open for free registrations (within your configured registration dates and ticket capacity).',
    confirmLabel: 'Publish Event',
    variant: 'primary',
    successMessage: 'Event published!',
  },
  reopen: {
    title: 'Reopen Event Registrations?',
    description:
      'Your event status will return to Published so attendees can register again if seats remain.',
    confirmLabel: 'Reopen Publishing',
    variant: 'primary',
    successMessage: 'Event registrations reopened!',
  },
  unpublish: {
    title: 'Move Event Back to Draft?',
    description:
      'The public link will return 404 until you publish this event again. Existing registrations are preserved.',
    confirmLabel: 'Move to Draft',
    variant: 'primary',
    successMessage: 'Event moved back to draft',
  },
  close: {
    title: 'Close Registrations?',
    description:
      'Your public landing page will remain visible, but the registration form will display a Closed notice.',
    confirmLabel: 'Close Registrations',
    variant: 'primary',
    successMessage: 'Registrations closed',
  },
  cancel: {
    title: 'Cancel This Event?',
    description:
      'Cancelling permanently disables registrations and cannot be undone.',
    confirmLabel: 'Yes, Cancel Event',
    variant: 'danger',
    successMessage: 'Event cancelled',
  },
  delete: {
    title: 'Delete Event Permanently?',
    description:
      'This will permanently delete this event along with all ticket categories, registration form configuration, landing page, uploaded media, and participant registrations.',
    confirmLabel: 'Delete Permanently',
    variant: 'danger',
    successMessage: 'Event deleted',
  },
};

export default function EventActionsMenu({ event, onEventUpdated }) {
  const navigate = useNavigate();
  const toast = useToast();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmKey, setConfirmKey] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  if (!event) return null;

  const isTakenDown = Boolean(event.isTakenDown);
  const canPublish = event.status === 'draft' && !isTakenDown;
  const canReopen = event.status === 'closed' && !isTakenDown;
  const canUnpublish = event.status === 'published' || event.status === 'closed';
  const canClose = event.status === 'published';
  const canCancel = event.status !== 'cancelled';
  const hasPublicUrl = event.status !== 'draft' && Boolean(event.slug) && !isTakenDown;

  const openConfirm = (key) => {
    setMenuOpen(false);
    setConfirmKey(key);
  };

  const handleConfirm = async () => {
    if (!confirmKey || submitting) return;
    const cfg = CONFIRM_CONFIG[confirmKey];
    setSubmitting(true);
    try {
      if (confirmKey === 'delete') {
        await eventsApi.deleteEvent(event._id);
        toast.success(cfg.successMessage);
        setConfirmKey(null);
        navigate('/events');
        return;
      }

      const apiAction = confirmKey === 'reopen' ? 'publish' : confirmKey;
      const data = await eventsApi.updateEventStatus(event._id, apiAction);
      onEventUpdated?.(data.event);
      toast.success(cfg.successMessage);
      setConfirmKey(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Action failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const activeConfig = confirmKey ? CONFIRM_CONFIG[confirmKey] : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {hasPublicUrl && (
        <>
          <CopyPublicLinkButton slug={event.slug} />
          <Link to={`/events/${event.slug}`} target="_blank" rel="noreferrer">
            <Button
              size="sm"
              variant="outline"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
            >
              Public Page
            </Button>
          </Link>
        </>
      )}

      {canPublish && (
        <Button
          size="sm"
          onClick={() => openConfirm('publish')}
          leftIcon={<Globe className="h-3.5 w-3.5" />}
        >
          Publish
        </Button>
      )}

      <div ref={menuRef} className="relative">
        <Button
          size="sm"
          variant="outline"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          onClick={() => setMenuOpen((prev) => !prev)}
          leftIcon={<MoreHorizontal className="h-4 w-4" />}
          rightIcon={<ChevronDown className="h-3.5 w-3.5" />}
        >
          Actions
        </Button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-surface-border bg-white p-1.5 shadow-lg"
          >
            {canPublish && (
              <button
                type="button"
                role="menuitem"
                onClick={() => openConfirm('publish')}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
              >
                <Globe className="h-4 w-4 text-emerald-600" />
                <span>Publish Event</span>
              </button>
            )}

            {canReopen && (
              <button
                type="button"
                role="menuitem"
                onClick={() => openConfirm('reopen')}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Reopen Registrations</span>
              </button>
            )}

            {canClose && (
              <button
                type="button"
                role="menuitem"
                onClick={() => openConfirm('close')}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
              >
                <Lock className="h-4 w-4 text-amber-600" />
                <span>Close Registrations</span>
              </button>
            )}

            {canUnpublish && (
              <button
                type="button"
                role="menuitem"
                onClick={() => openConfirm('unpublish')}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-ink transition hover:bg-surface-subtle"
              >
                <EyeOff className="h-4 w-4 text-ink-subtle" />
                <span>Unpublish to Draft</span>
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                role="menuitem"
                onClick={() => openConfirm('cancel')}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-amber-700 transition hover:bg-amber-50"
              >
                <Ban className="h-4 w-4" />
                <span>Cancel Event</span>
              </button>
            )}

            <div className="my-1 border-t border-surface-border" />

            <button
              type="button"
              role="menuitem"
              onClick={() => openConfirm('delete')}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Event</span>
            </button>
          </div>
        )}
      </div>

      <Modal
        open={Boolean(activeConfig)}
        onClose={() => !submitting && setConfirmKey(null)}
        title={activeConfig?.title || ''}
        description={activeConfig?.description || ''}
        footer={
          <>
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => setConfirmKey(null)}
            >
              Cancel
            </Button>
            <Button
              variant={activeConfig?.variant || 'primary'}
              loading={submitting}
              onClick={handleConfirm}
            >
              {activeConfig?.confirmLabel || 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Event: <strong className="text-ink">{event.name}</strong>
        </p>
      </Modal>
    </div>
  );
}
