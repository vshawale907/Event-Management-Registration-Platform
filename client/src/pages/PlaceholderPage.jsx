import { Link } from 'react-router-dom';

export default function PlaceholderPage({ title, description }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="card-surface p-8">
        <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Route Skeleton
        </span>
        <h1 className="mt-4 text-2xl font-bold text-ink">{title}</h1>
        {description && (
          <p className="mt-2 text-sm text-ink-muted">{description}</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link to="/" className="font-medium text-brand-600 hover:text-brand-700">
            Home
          </Link>
          <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
            Login
          </Link>
          <Link to="/signup" className="font-medium text-brand-600 hover:text-brand-700">
            Signup
          </Link>
          <Link to="/dashboard" className="font-medium text-brand-600 hover:text-brand-700">
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
