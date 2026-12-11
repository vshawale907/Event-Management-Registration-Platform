import { useCallback, useEffect, useState } from 'react';
import { Download, Eye, FilterX, Search, Users } from 'lucide-react';
import { getErrorMessage, manageApi } from '../../api';
import useToast from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';
import { Badge, Button, EmptyState, Input, Select, SkeletonTable } from '../ui';
import ParticipantDetailDrawer from './ParticipantDetailDrawer';

const PAGE_LIMIT = 15;

function parseFilenameFromDisposition(disposition, fallbackName) {
  const match = /filename="?([^";\n]+)"?/i.exec(disposition || '');
  return match?.[1] || fallbackName;
}

export default function ParticipantsTab({
  eventId,
  eventSlug,
  ticketCategories = [],
}) {
  const toast = useToast();
  const [participants, setParticipants] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    totalPages: 1,
  });
  const [selectedParticipantId, setSelectedParticipantId] = useState(null);
  const [exporting, setExporting] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [ticketFilter, setTicketFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [dateError, setDateError] = useState('');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasActiveFilters = Boolean(searchQuery || ticketFilter || fromDate || toDate);

  const buildFilterParams = useCallback(() => {
    const params = {};
    if (searchQuery) params.search = searchQuery;
    if (ticketFilter) params.ticket = ticketFilter;
    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;
    return params;
  }, [searchQuery, ticketFilter, fromDate, toDate]);

  const fetchParticipants = useCallback(async () => {
    if (fromDate && toDate && fromDate > toDate) {
      setDateError('"To" date must be on or after "From" date.');
      return;
    }

    setDateError('');
    setLoading(true);
    setError('');
    try {
      const data = await manageApi.listParticipants(eventId, {
        ...buildFilterParams(),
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
  }, [eventId, page, fromDate, toDate, buildFilterParams]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setTicketFilter('');
    setFromDate('');
    setToDate('');
    setDateError('');
    setPage(1);
  };

  const handleExportCsv = async () => {
    if (fromDate && toDate && fromDate > toDate) {
      setDateError('"To" date must be on or after "From" date.');
      return;
    }

    setExporting(true);
    try {
      const response = await manageApi.exportParticipantsCsv(
        eventId,
        buildFilterParams()
      );
      const blob =
        response.data instanceof Blob
          ? response.data
          : new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const fallback = `${eventSlug || eventId}-participants.csv`;
      const filename = parseFilenameFromDisposition(
        response.headers?.['content-disposition'],
        fallback
      );

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to export participants CSV'));
    } finally {
      setExporting(false);
    }
  };

  const ticketOptions = ticketCategories.map((tier) => ({
    value: tier._id,
    label: tier.name,
  }));

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="card-surface p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Registered Participants</h2>
            <p className="text-xs text-ink-muted">
              Search attendees, filter by ticket or registration date, or export matching rows.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            loading={exporting}
            disabled={Boolean(dateError)}
            onClick={handleExportCsv}
            leftIcon={<Download className="h-4 w-4" />}
          >
            {hasActiveFilters ? 'Export Filtered CSV' : 'Export CSV'}
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 md:col-span-5">
            <div className="flex-1">
              <Input
                label="Search participants"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Name, email, phone, or EVT-..."
              />
            </div>
            <div className="pt-6">
              <Button type="submit" variant="outline" leftIcon={<Search className="h-4 w-4" />}>
                Search
              </Button>
            </div>
          </form>

          <div className="md:col-span-3">
            <Select
              label="Ticket Category"
              value={ticketFilter}
              onChange={(e) => {
                setTicketFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All ticket categories"
              options={ticketOptions}
            />
          </div>

          <div className="md:col-span-2">
            <Input
              label="From date"
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="md:col-span-2">
            <Input
              label="To date"
              type="date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        {(dateError || hasActiveFilters) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border/70 pt-3">
            {dateError ? (
              <p role="alert" className="text-xs font-medium text-red-600">
                {dateError}
              </p>
            ) : (
              <p className="text-xs text-ink-muted">
                Showing {pagination.total} matching{' '}
                {pagination.total === 1 ? 'participant' : 'participants'}
              </p>
            )}

            {hasActiveFilters && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleClearFilters}
                leftIcon={<FilterX className="h-3.5 w-3.5" />}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>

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
          title={hasActiveFilters ? 'No matching participants' : 'No participants yet'}
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query, ticket filter, or date range.'
              : 'Attendees who register on your public event page will appear here.'
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : null
          }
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
                    onClick={() => setSelectedParticipantId(row._id)}
                    className="cursor-pointer transition hover:bg-surface-subtle/60"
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
                    <td
                      className="whitespace-nowrap px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedParticipantId(row._id)}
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

      <ParticipantDetailDrawer
        eventId={eventId}
        participantId={selectedParticipantId}
        onClose={() => setSelectedParticipantId(null)}
      />
    </div>
  );
}
