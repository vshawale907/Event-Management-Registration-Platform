import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Spinner } from '../components/ui';

export function ProtectedRoute({ roles = null, redirectTo = '/login' }) {
  const { organization, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" label="Restoring session..." />
      </div>
    );
  }

  if (!organization) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(organization.role)) {
    const fallback = organization.role === 'admin' ? '/admin' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { organization, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" label="Loading..." />
      </div>
    );
  }

  if (organization) {
    const defaultDestination =
      organization.role === 'admin' ? '/admin' : '/dashboard';
    const from = location.state?.from?.pathname;
    const destination =
      from && !['/login', '/signup', '/admin/login'].includes(from)
        ? from
        : defaultDestination;
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
