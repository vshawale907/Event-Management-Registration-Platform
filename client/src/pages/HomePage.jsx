import { Link } from 'react-router-dom';
import { Calendar, Layers, Ticket, Users } from 'lucide-react';

const FEATURES = [
  {
    icon: Layers,
    title: 'No-Code Landing Builder',
    description: 'Compose Hero, About, Schedule, Speakers, Sponsors, Venue, FAQs, and Contact sections with live preview.',
  },
  {
    icon: Ticket,
    title: 'Free Ticket Tiers',
    description: 'Set category capacities with atomic seat reservation and real-time availability tracking.',
  },
  {
    icon: Users,
    title: 'Dynamic Registration Forms',
    description: 'Collect custom attendee answers, send instant confirmations, and export participant CSVs.',
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900 px-6 py-14 text-white shadow-elevated sm:px-12">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-100">
            <Calendar className="h-3.5 w-3.5" />
            Free Event Platform
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Launch your event page &amp; collect registrations in minutes.
          </h1>
          <p className="mt-4 text-base text-indigo-100 sm:text-lg">
            Create an organization account, customize your landing page, configure ticket categories and dynamic forms, and manage attendees from one dashboard.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-indigo-50"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Organizer Login
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card-surface p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Icon className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
