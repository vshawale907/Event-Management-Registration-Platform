import { useCallback, useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getErrorMessage, manageApi } from '../../api';
import { Button, EmptyState, SkeletonCard } from '../ui';

const DAY_RANGES = [7, 14, 30, 90];

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function RegistrationsTimelineChart({ eventId }) {
  const [days, setDays] = useState(30);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTimeline = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await manageApi.getEventTimeline(eventId, { days });
      const rows = (data.timeline || []).map((item) => ({
        ...item,
        label: formatShortDate(item.date),
      }));
      setTimeline(rows);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load registrations timeline'));
    } finally {
      setLoading(false);
    }
  }, [eventId, days]);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  const hasRegistrations = timeline.some((point) => (point.count || 0) > 0);

  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-ink">Registrations Over Time</h2>
          <p className="text-xs text-ink-muted">
            Daily signups and cumulative growth across the selected window.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-surface-border bg-surface-subtle p-1">
          {DAY_RANGES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setDays(option)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                days === option
                  ? 'bg-white text-brand-600 shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {option}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <SkeletonCard />
      ) : error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={fetchTimeline}>
            Retry
          </Button>
        </div>
      ) : !hasRegistrations ? (
        <EmptyState
          icon={BarChart3}
          title="No registrations in this period"
          description={`No registrations were recorded over the last ${days} days.`}
        />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={timeline}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id="regAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                minTickGap={16}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#e2e8f0',
                  fontSize: '12px',
                  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.08)',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Area
                type="monotone"
                dataKey="count"
                name="Daily Registrations"
                stroke="#4f46e5"
                strokeWidth={2}
                fill="url(#regAreaFill)"
              />
              <Line
                type="monotone"
                dataKey="cumulative"
                name="Cumulative Total"
                stroke="#0d9488"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
