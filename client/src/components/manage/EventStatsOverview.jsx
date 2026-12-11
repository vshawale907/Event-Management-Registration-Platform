import { Link } from 'react-router-dom';
import { Activity, Percent, Ticket, Users } from 'lucide-react';
import { Button, EmptyState, StatCard } from '../ui';

export default function EventStatsOverview({
  event,
  stats,
  onViewParticipants,
}) {
  const totals = stats?.totals || {
    totalRegistrations: 0,
    maxRegistrations: event?.maxRegistrations ?? null,
    totalAllocatedTickets: 0,
    remainingSeats: 0,
    capacityUtilizationPercent: 0,
    registrationsLast24h: 0,
    registrationsLast7d: 0,
  };
  const breakdown = stats?.ticketBreakdown || [];

  const effectiveCapacityLabel = totals.maxRegistrations
    ? `of ${totals.maxRegistrations} event cap (${totals.totalAllocatedTickets} allocated)`
    : `${totals.totalAllocatedTickets} allocated across tickets`;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Registrations"
          value={totals.totalRegistrations}
          hint={effectiveCapacityLabel}
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Remaining Seats"
          value={totals.remainingSeats}
          hint={
            totals.remainingSeats === 0
              ? 'No seats left'
              : 'Available across open tiers'
          }
          icon={Ticket}
          tone={totals.remainingSeats === 0 ? 'amber' : 'emerald'}
        />
        <StatCard
          label="Capacity Utilization"
          value={`${totals.capacityUtilizationPercent}%`}
          hint="Filled vs. effective capacity"
          icon={Percent}
          tone="brand"
        />
        <StatCard
          label="Last 24h / 7d"
          value={`${totals.registrationsLast24h} / ${totals.registrationsLast7d}`}
          hint="Recent registration momentum"
          icon={Activity}
          tone="slate"
        />
      </div>

      {/* Per-ticket category breakdown */}
      <div className="card-surface p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink">Ticket Tier Breakdown</h2>
            <p className="text-xs text-ink-muted">
              Claimed free passes and remaining capacity per category.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onViewParticipants && (
              <Button size="sm" variant="outline" onClick={onViewParticipants}>
                View Participants ({totals.totalRegistrations})
              </Button>
            )}
            <Link to={`/events/${event._id}/tickets`}>
              <Button size="sm" variant="outline">
                Manage Tickets
              </Button>
            </Link>
          </div>
        </div>

        {breakdown.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No ticket categories yet"
            description="Create at least one free ticket category before publishing this event."
            action={
              <Link to={`/events/${event._id}/tickets`}>
                <Button size="sm">Add Ticket Category</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {breakdown.map((tier) => (
              <div
                key={tier._id}
                className="rounded-xl border border-surface-border bg-surface-subtle/60 p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">{tier.name}</p>
                    <p className="text-xs text-ink-muted">
                      {tier.sold} claimed · {tier.remaining} remaining of {tier.quantity}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-ink ring-1 ring-surface-border">
                    {tier.percentSold}% full
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all"
                    style={{ width: `${Math.min(100, tier.percentSold || 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
