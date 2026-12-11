import { useCallback, useEffect, useState } from 'react';
import { Eye, Users } from 'lucide-react';
import { getErrorMessage, manageApi } from '../../api';
import { formatDateTime } from '../../utils/formatters';
import { Badge, Button, EmptyState, SkeletonTable } from '../ui';

const PAGE_LIMIT = 15;

export default function ParticipantsTab({ eventId }) {
  const [participants, setParticipants] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchParticipants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await manageApi.listParticipants(eventId, {
        page,
        limit: PAGE_LIMIT,
      });
      setParticipants(data.participants || []);
      setPagination(
        data.pagination || {
          total: 0,
          page: 1,
          limit: PAGE_LIMIT,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load participants'));
    } finally {
      setLoading(false);
    }
  }, [eventId, page]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchParticipants}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <SkeletonTable rows={6} />
      ) : participants.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No participants yet"
          description="Attendees who register on your public event page will appear here."
        />
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-surface-border text-left text-sm">
              <thead className="bg-surface-subtle text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                <tr>
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Ticket</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border bg-white">
                {participants.map((row) => (
                  <tr
                    key={row._id}
                    className="transition hover:bg-surface-subtle/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-ink">
                        {row.registrationId}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink">
                        {row.participant?.name || '—'}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {row.participant?.email || '—'}
                        {row.participant?.phone ? ` · ${row.participant.phone}` : ''}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <Badge variant="brand">
                        {row.ticketCategory?.name || 'General'}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-ink-muted">
                      {formatDateTime(row.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-border bg-surface-subtle/40 px-4 py-3 text-xs text-ink-muted">
            <span>
              Page <strong className="text-ink">{pagination.page}</strong> of{' '}
              <strong className="text-ink">{pagination.totalPages}</strong> (
              {pagination.total} {pagination.total === 1 ? 'participant' : 'participants'})
            </span>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
