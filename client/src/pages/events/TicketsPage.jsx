import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  Plus,
  Ticket,
  Trash2,
} from 'lucide-react';
import {
  eventsApi,
  getErrorMessage,
  getFieldErrors,
  ticketsApi,
} from '../../api';
import useToast from '../../hooks/useToast';
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Modal,
  SkeletonCard,
  Textarea,
} from '../../components/ui';
import RegistrationSettingsCard from '../../components/forms/RegistrationSettingsCard';

const EMPTY_TICKET_FORM = { name: '', description: '', quantity: '' };

export default function TicketsPage() {
  const { id: eventId } = useParams();
  const toast = useToast();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create / Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [ticketValues, setTicketValues] = useState(EMPTY_TICKET_FORM);
  const [ticketErrors, setTicketErrors] = useState({});
  const [ticketServerError, setTicketServerError] = useState('');
  const [savingTicket, setSavingTicket] = useState(false);

  // Delete confirmation modal state
  const [deletingTicket, setDeletingTicket] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [evData, tData] = await Promise.all([
        eventsApi.getEvent(eventId),
        ticketsApi.listTickets(eventId),
      ]);
      setEvent(evData.event);
      setTickets(tData.tickets || []);
      setSettings(tData.settings || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load ticket categories'));
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalAllocated = tickets.reduce((sum, t) => sum + (t.quantity || 0), 0);

  const openCreateModal = () => {
    setEditingTicket(null);
    setTicketValues(EMPTY_TICKET_FORM);
    setTicketErrors({});
    setTicketServerError('');
    setModalOpen(true);
  };

  const openEditModal = (ticket) => {
    setEditingTicket(ticket);
    setTicketValues({
      name: ticket.name || '',
      description: ticket.description || '',
      quantity: String(ticket.quantity ?? ''),
    });
    setTicketErrors({});
    setTicketServerError('');
    setModalOpen(true);
  };

  const validateTicketValues = () => {
    const errors = {};
    const name = ticketValues.name.trim();
    const qty = Number(ticketValues.quantity);

    if (!name) errors.name = 'Ticket category name is required';
    else if (name.length < 2) errors.name = 'Name must be at least 2 characters';
    else if (name.length > 100) errors.name = 'Name cannot exceed 100 characters';

    if (ticketValues.description.length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    }

    if (!ticketValues.quantity || !Number.isInteger(qty) || qty < 1) {
      errors.quantity = 'Quantity must be a whole number >= 1';
    } else if (editingTicket && qty < (editingTicket.sold || 0)) {
      errors.quantity = `Quantity cannot be less than sold tickets (${editingTicket.sold})`;
    } else if (event?.maxRegistrations) {
      const otherQty = editingTicket
        ? totalAllocated - editingTicket.quantity
        : totalAllocated;
      if (otherQty + qty > event.maxRegistrations) {
        errors.quantity = `Total allocated (${otherQty + qty}) exceeds event limit (${event.maxRegistrations})`;
      }
    }

    return errors;
  };

  const handleSaveTicket = async (e) => {
    e.preventDefault();
    setTicketServerError('');
    const validation = validateTicketValues();
    if (Object.keys(validation).length > 0) {
      setTicketErrors(validation);
      return;
    }

    setTicketErrors({});
    setSavingTicket(true);

    const payload = {
      name: ticketValues.name.trim(),
      description: ticketValues.description.trim(),
      quantity: Number(ticketValues.quantity),
    };

    try {
      if (editingTicket) {
        await ticketsApi.updateTicket(eventId, editingTicket._id, payload);
        toast.success('Ticket category updated');
      } else {
        await ticketsApi.createTicket(eventId, payload);
        toast.success('Ticket category created');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        setTicketErrors(mapped);
      }
      setTicketServerError(getErrorMessage(err, 'Failed to save ticket category'));
    } finally {
      setSavingTicket(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTicket) return;
    setDeleting(true);
    try {
      await ticketsApi.deleteTicket(eventId, deletingTicket._id);
      toast.success('Ticket category deleted');
      setDeletingTicket(null);
      await loadData();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete ticket category'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={`/events/${eventId}/manage`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Event</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-ink">
              Tickets &amp; Capacity
            </h1>
            {event && <Badge status={event.status}>{event.status}</Badge>}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            {event ? event.name : 'Configure free ticket categories and capacity.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to={`/events/${eventId}/form`}>
            <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Next: Form Builder
            </Button>
          </Link>
          <Button
            onClick={openCreateModal}
            disabled={loading || Boolean(error)}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Add Ticket Category
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={loadData}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="space-y-6">
          {event && (
            <RegistrationSettingsCard
              event={event}
              totalAllocated={totalAllocated}
              onUpdated={loadData}
            />
          )}

          <section className="space-y-4">
          <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
            <span>
              {tickets.length} ticket categor{tickets.length === 1 ? 'y' : 'ies'} ·{' '}
              {totalAllocated} seats allocated
              {settings?.maxRegistrations
                ? ` of ${settings.maxRegistrations} max`
                : ' (unlimited event cap)'}
            </span>
          </div>

          {tickets.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="No ticket categories yet"
              description="Add at least one free ticket category (e.g. General Admission, VIP, Student) before publishing your event."
              action={
                <Button onClick={openCreateModal} leftIcon={<Plus className="h-4 w-4" />}>
                  Add First Ticket Category
                </Button>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {tickets.map((ticket) => {
                const sold = ticket.sold || 0;
                const remaining = Math.max(0, ticket.quantity - sold);
                const percent =
                  ticket.quantity > 0
                    ? Math.min(100, Math.round((sold / ticket.quantity) * 100))
                    : 0;

                return (
                  <div key={ticket._id} className="card-surface flex flex-col justify-between p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h2 className="text-base font-bold text-ink">
                              {ticket.name}
                            </h2>
                            <Badge variant="success">Free</Badge>
                          </div>
                          {ticket.description && (
                            <p className="mt-1 text-xs text-ink-muted">
                              {ticket.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(ticket)}
                            aria-label={`Edit ${ticket.name}`}
                            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-surface-subtle hover:text-ink"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingTicket(ticket)}
                            aria-label={`Delete ${ticket.name}`}
                            disabled={sold > 0}
                            title={
                              sold > 0
                                ? 'Cannot delete a category with existing registrations'
                                : 'Delete ticket category'
                            }
                            className="rounded-lg p-1.5 text-ink-subtle transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 space-y-1.5">
                        <div className="flex justify-between text-xs text-ink-muted">
                          <span>
                            {sold} claimed · {remaining} remaining
                          </span>
                          <span className="font-semibold text-ink">
                            {ticket.quantity} total
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                          <div
                            className="h-full rounded-full bg-brand-600 transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </section>
        </div>
      )}

      {/* Add / Edit Ticket Modal */}
      <Modal
        open={modalOpen}
        onClose={() => !savingTicket && setModalOpen(false)}
        title={editingTicket ? 'Edit Ticket Category' : 'Add Ticket Category'}
        description="All event tickets are free; capacity is enforced atomically."
      >
        <form onSubmit={handleSaveTicket} noValidate className="space-y-4">
          {ticketServerError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {ticketServerError}
            </div>
          )}

          <Input
            label="Category Name"
            value={ticketValues.name}
            onChange={(e) => {
              setTicketValues((p) => ({ ...p, name: e.target.value }));
              setTicketErrors((p) => ({ ...p, name: '' }));
            }}
            placeholder="General Admission"
            required
            error={ticketErrors.name}
          />

          <Textarea
            label="Description"
            rows={3}
            value={ticketValues.description}
            onChange={(e) => {
              setTicketValues((p) => ({ ...p, description: e.target.value }));
              setTicketErrors((p) => ({ ...p, description: '' }));
            }}
            placeholder="Optional perks or instructions for this ticket tier..."
            error={ticketErrors.description}
          />

          <Input
            label="Seat Quantity"
            type="number"
            min={editingTicket ? Math.max(1, editingTicket.sold || 0) : 1}
            value={ticketValues.quantity}
            onChange={(e) => {
              setTicketValues((p) => ({ ...p, quantity: e.target.value }));
              setTicketErrors((p) => ({ ...p, quantity: '' }));
            }}
            placeholder="100"
            required
            hint={
              editingTicket
                ? `Already claimed: ${editingTicket.sold || 0}`
                : event?.maxRegistrations
                  ? `Remaining unallocated event capacity: ${Math.max(
                      0,
                      event.maxRegistrations - totalAllocated
                    )}`
                  : ''
            }
            error={ticketErrors.quantity}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              disabled={savingTicket}
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={savingTicket}>
              {editingTicket ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingTicket)}
        onClose={() => !deleting && setDeletingTicket(null)}
        title="Delete Ticket Category"
        size="sm"
        footer={
          <>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setDeletingTicket(null)}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleConfirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-sm text-ink-muted">
          Are you sure you want to delete{' '}
          <strong className="text-ink">{deletingTicket?.name}</strong>? This action
          cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
