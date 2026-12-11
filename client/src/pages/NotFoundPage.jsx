import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import { Button } from '../components/ui';
import useAuth from '../hooks/useAuth';
import useDocumentMeta from '../hooks/useDocumentMeta';

export default function NotFoundPage() {
  const { isAuthenticated, isAdmin } = useAuth();

  useDocumentMeta({
    title: '404 — Page Not Found · EventCraft',
    description: 'The requested page could not be found.',
  });

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:py-24">
      <div className="card-surface p-8 sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-brand-600">
          Error 404
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-ink sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          The page or event URL you entered doesn&apos;t exist or may have been moved.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Go to Home
            </Button>
          </Link>
          {isAuthenticated ? (
            <Link to={isAdmin ? '/admin' : '/dashboard'}>
              <Button leftIcon={<LayoutDashboard className="h-4 w-4" />}>
                {isAdmin ? 'Admin Panel' : 'Organizer Dashboard'}
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button>Organizer Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
