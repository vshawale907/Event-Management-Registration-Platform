import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  Globe,
  Lock,
} from 'lucide-react';
import { eventsApi, getErrorMessage } from '../../api';
import useToast from '../../hooks/useToast';
import { Badge, Button, Modal } from '../ui';
import CopyPublicLinkButton from './CopyPublicLinkButton';

const STATUS_DESCRIPTIONS = {
  draft: 'Only visible to your organization. Publish to generate a public link.',
  published: 'Live on your public URL and open for free registrations (subject to dates and capacity).',
  closed: 'Public landing page stays visible, but new registrations are stopped.',
  cancelled: 'This event has been cancelled and cannot be published again.',
};

export default function PublishControls({
  event,
  onEventUpdated,
  extraActions = null,
}) {
  const toast = useToast();
  const [busyAction, setBusyAction] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  if (!event) return null;

  const isTakenDown = Boolean(event.isTakenDown);
  const canPublish =
    (event.status === 'draft' || event.status === 'closed') && !isTakenDown;
  const canUnpublish = event.status === 'published' || event.status === 'closed';
  const canClose = event.status === 'published';
  const canCancel = event.status !== 'cancelled';
  const hasPublicUrl = event.status !== 'draft' && Boolean(event.slug) && !isTakenDown;

  const runAction = async (action, successMessage) => {
    setBusyAction(action);
    setActionError('');
    try {
      const data = await eventsApi.updateEventStatus(event._id, action);
      onEventUpdated?.(data.event);
      toast.success(successMessage);
      setCancelConfirmOpen(false);
    } catch (err) {
      const msg = getErrorMessage(err, `Failed to ${action} event`);
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyAction('');
    }
  };

  return (
    <div className="card-surface p-4 sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Publishing Status
            </span>
            <Badge status={event.status}>{event.status}</Badge>
            {isTakenDown && <Badge variant="danger">Taken Down by Admin</Badge>}
          </div>
          <p className="text-xs text-ink-muted">
            {isTakenDown
              ? 'An administrator has taken down this event. Public access and publishing are disabled.'
              : STATUS_DESCRIPTIONS[event.status] || ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasPublicUrl && (
            <>
              <Link to={`/events/${event.slug}`} target="_blank" rel="noreferrer">
                <Button
                  size="sm"
                  variant="outline"
                  rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                >
                  Open Public Page
                </Button>
              </Link>
              <CopyPublicLinkButton slug={event.slug} />
            </>
          )}

          {extraActions}

          {canPublish && (
            <Button
              size="sm"
              loading={busyAction === 'publish'}
              disabled={Boolean(busyAction)}
              onClick={() =>
                runAction(
                  'publish',
                  event.status === 'closed'
                    ? 'Event registrations reopened!'
                    : 'Event published!'
                )
              }
              leftIcon={
                event.status === 'closed' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )
              }
            >
              {event.status === 'closed' ? 'Reopen Publishing' : 'Publish Event'}
            </Button>
          )}

          {canClose && (
            <Button
              size="sm"
              variant="outline"
              loading={busyAction === 'close'}
              disabled={Boolean(busyAction)}
              onClick={() => runAction('close', 'Registrations closed')}
              leftIcon={<Lock className="h-3.5 w-3.5" />}
            >
              Close Registrations
            </Button>
          )}

          {canUnpublish && (
            <Button
              size="sm"
              variant="outline"
              loading={busyAction === 'unpublish'}
              disabled={Boolean(busyAction)}
              onClick={() => runAction('unpublish', 'Event moved back to draft')}
              leftIcon={<EyeOff className="h-3.5 w-3.5" />}
            >
              Unpublish
            </Button>
          )}

          {canCancel && (
            <Button
              size="sm"
              variant="danger"
              disabled={Boolean(busyAction)}
              onClick={() => setCancelConfirmOpen(true)}
              leftIcon={<Ban className="h-3.5 w-3.5" />}
            >
              Cancel Event
            </Button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {actionError}
          </span>
          {/ticket category/i.test(actionError) && (
            <Link
              to={`/events/${event._id}/tickets`}
              className="font-semibold underline hover:text-red-900"
            >
              Configure Tickets →
            </Link>
          )}
        </div>
      )}

      <Modal
        open={cancelConfirmOpen}
        onClose={() => !busyAction && setCancelConfirmOpen(false)}
        title="Cancel This Event?"
        description="Cancelling stops all registrations permanently and cannot be undone."
        footer={
          <>
            <Button
              variant="outline"
              disabled={Boolean(busyAction)}
              onClick={() => setCancelConfirmOpen(false)}
            >
              Keep Event
            </Button>
            <Button
              variant="danger"
              loading={busyAction === 'cancel'}
              onClick={() => runAction('cancel', 'Event cancelled')}
            >
              Yes, Cancel Event
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Visitors visiting the public link for <strong className="text-ink">{event.name}</strong>{' '}
          will see a notice that the event was cancelled.
        </p>
      </Modal>
    </div>
  );
}
