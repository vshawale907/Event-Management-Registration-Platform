import { Link, Outlet } from 'react-router-dom';
import { CalendarDays, CheckCircle2 } from 'lucide-react';

const HIGHLIGHTS = [
  'Publish custom event landing pages with zero code',
  'Manage free ticket categories with atomic capacity control',
  'Collect dynamic attendee forms and export CSVs anytime',
];

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-surface-muted lg:grid lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-950 p-10 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2.5 font-bold text-white">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
            <CalendarDays className="h-5 w-5" />
          </span>
          <span className="text-xl tracking-tight">EventCraft</span>
        </Link>

        <div className="max-w-md space-y-6">
          <h1 className="text-3xl font-extrabold leading-tight">
            Everything your organization needs to run seamless free events.
          </h1>
          <ul className="space-y-3 text-sm text-indigo-100">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-200" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-indigo-200/80">
          Addon Shareware Event Management &amp; Registration Platform
        </p>
      </aside>

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="mb-6 lg:hidden">
          <Link to="/" className="flex items-center gap-2 font-bold text-ink">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span className="text-lg">EventCraft</span>
          </Link>
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
