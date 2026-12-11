import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';
import { Skeleton } from '../ui';
import { formatDateTime } from '../../utils/formatters';

export default function RecentRegistrationsPanel({
  registrations = [],
  loading = false,
}) {
  return (
    <section className="card-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-4">
        <h2 className="text-base font-semibold text-ink">Recent Registrations</h2>
        <span className="text-xs text-ink-subtle">Latest 10 attendees</span>
      </div>

      {loading ? (
        <div className="divide-y divide-surface-border">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="grid gap-4 px-5 py-4 sm:grid-cols-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      ) : registrations.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-ink-muted">
          No registrations collected yet. Publish an event and share its public link to start collecting signups.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-surface-border text-left text-sm">
            <thead className="bg-surface-muted text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-5 py-3">Participant</th>
                <th className="px-5 py-3">Event</th>
                <th className="px-5 py-3">Ticket</th>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {registrations.map((reg) => (
                <tr key={reg._id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-ink">
                      {reg.participant?.name || 'Attendee'}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {reg.participant?.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    {reg.event?._id ? (
                      <Link
                        to={`/events/${reg.event._id}/manage`}
                        className="font-medium text-brand-600 hover:text-brand-700"
                      >
                        {reg.event.name}
                      </Link>
                    ) : (
                      <span className="text-ink-muted">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-surface-subtle px-2 py-0.5 text-xs font-medium text-ink-muted">
                      <Ticket className="h-3 w-3" />
                      {reg.ticketCategory?.name || 'Free'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700">
                      {reg.registrationId}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-ink-muted">
                    {formatDateTime(reg.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
