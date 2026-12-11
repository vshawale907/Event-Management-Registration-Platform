import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AuthLayout from '../components/layout/AuthLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import { GuestRoute, ProtectedRoute } from './ProtectedRoute';
import HomePage from '../pages/HomePage';
import PlaceholderPage from '../pages/PlaceholderPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public shell */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/events/:slug"
          element={<PlaceholderPage title="Public Event Page" description="Published event landing page & registration." />}
        />
        <Route
          path="/registrations/:registrationId"
          element={<PlaceholderPage title="Registration Confirmation" description="Attendee ticket confirmation & QR pass." />}
        />
        <Route
          path="*"
          element={<PlaceholderPage title="404 — Page Not Found" description="The page you are looking for does not exist." />}
        />
      </Route>

      {/* Auth shell (guests only) */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={<PlaceholderPage title="Organizer Login" description="Sign in to manage your organization events." />}
          />
          <Route
            path="/signup"
            element={<PlaceholderPage title="Organizer Signup" description="Create an organization account." />}
          />
          <Route
            path="/admin/login"
            element={<PlaceholderPage title="Admin Login" description="Platform administrator sign in." />}
          />
        </Route>
      </Route>

      {/* Organization protected dashboard shell */}
      <Route element={<ProtectedRoute roles={['org', 'admin']} redirectTo="/login" />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={<PlaceholderPage title="Dashboard" description="Organization totals, upcoming events & recent registrations." />}
          />
          <Route
            path="/events"
            element={<PlaceholderPage title="Events" description="All organization events." />}
          />
          <Route
            path="/events/new"
            element={<PlaceholderPage title="Create Event" description="Multi-step event creation wizard." />}
          />
          <Route
            path="/events/:id/manage"
            element={<PlaceholderPage title="Manage Event" description="Stats, participants, CSV export & actions." />}
          />
          <Route
            path="/events/:id/tickets"
            element={<PlaceholderPage title="Tickets & Capacity" description="Manage ticket categories and registration window." />}
          />
          <Route
            path="/events/:id/form"
            element={<PlaceholderPage title="Form Builder" description="Configure dynamic registration fields." />}
          />
          <Route
            path="/events/:id/landing"
            element={<PlaceholderPage title="Landing Page Builder" description="No-code landing page editor with live preview." />}
          />
        </Route>

        <Route
          path="/events/:id/preview"
          element={<PlaceholderPage title="Landing Page Preview" description="Full-page preview of event landing page." />}
        />
      </Route>

      {/* Admin-only routes */}
      <Route element={<ProtectedRoute roles={['admin']} redirectTo="/admin/login" />}>
        <Route element={<DashboardLayout />}>
          <Route
            path="/admin"
            element={<PlaceholderPage title="Admin Panel" description="Platform moderation and analytics." />}
          />
        </Route>
      </Route>
    </Routes>
  );
}
