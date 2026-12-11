import { CheckCircle2, Ticket } from 'lucide-react';
import { Badge } from '../ui';

export default function TicketSelector({
  tickets = [],
  selectedTicketId = '',
  onSelect,
  disabled = false,
  error = '',
  overallRemainingSeats,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">Select Ticket Category</h3>
          <p className="text-xs text-ink-muted">All registrations on this platform are 100% free.</p>
        </div>
        {typeof overallRemainingSeats === 'number' && (
          <span className="rounded-full bg-surface-subtle px-3 py-1 text-xs font-semibold text-ink-muted">
            {overallRemainingSeats} {overallRemainingSeats === 1 ? 'spot' : 'spots'} remaining overall
          </span>
        )}
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-surface-border bg-surface px-4 py-6 text-center text-sm text-ink-muted">
          No ticket categories have been published for this event yet.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Ticket categories">
          {tickets.map((ticket) => {
            const soldOut = Boolean(ticket.isSoldOut) || Number(ticket.remaining ?? 0) <= 0;
            const isDisabled = disabled || soldOut;
            const isSelected = selectedTicketId === ticket._id && !soldOut;

            return (
              <label
                key={ticket._id}
                className={[
                  'relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition',
                  isDisabled
                    ? 'cursor-not-allowed border-surface-border bg-slate-50 opacity-70'
                    : isSelected
                      ? 'border-brand-600 bg-brand-50/40 ring-2 ring-brand-500/20'
                      : 'border-surface-border bg-surface hover:border-brand-300 hover:bg-surface-subtle/50',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="ticketCategoryId"
                  value={ticket._id}
                  checked={isSelected}
                  disabled={isDisabled}
                  onChange={() => onSelect?.(ticket._id)}
                  className="sr-only"
                />

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 shrink-0 text-brand-600" />
                      <span className="text-sm font-bold text-ink">{ticket.name}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="success">Free</Badge>
                      {isSelected && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                    </div>
                  </div>
                  {ticket.description && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {ticket.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-surface-border/70 pt-2.5 text-xs">
                  {soldOut ? (
                    <span className="font-semibold text-red-600">Sold Out</span>
                  ) : (
                    <span className="font-semibold text-emerald-700">
                      {ticket.remaining} {ticket.remaining === 1 ? 'seat' : 'seats'} left
                    </span>
                  )}
                  {!isDisabled && (
                    <span className="font-medium text-brand-600">
                      {isSelected ? 'Selected' : 'Choose'}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
