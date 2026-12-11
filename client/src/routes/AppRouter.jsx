import { Route, Routes } from 'react-router-dom';
import HomePage from '../pages/HomePage';
import PlaceholderPage from '../pages/PlaceholderPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route
        path="/events/:slug"
        element={<PlaceholderPage title="Public Event Page" description="Published event landing page & registration." />}
      />
      <Route
        path="/registrations/:registrationId"
        element={<PlaceholderPage title="Registration Confirmation" description="Attendee ticket confirmation & QR pass." />}
      />

      {/* Auth routes */}
      <Route
        path="/login"
        element={<PlaceholderPage title="Organizer Login" description="Sign in to manage your organization events." />}
      />
      <Route
        path="/signup"
        element={<PlaceholderPage title="Organizer Signup" description="Create an organization account." />}
      />

      {/* Organization dashboard & event management */}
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
      <Route
        path="/events/:id/preview"
        element={<PlaceholderPage title="Landing Page Preview" description="Full-page preview of event landing page." />}
      />

      {/* Admin routes */}
      <Route
        path="/admin/login"
        element={<PlaceholderPage title="Admin Login" description="Platform administrator sign in." />}
      />
      <Route
        path="/admin"
        element={<PlaceholderPage title="Admin Panel" description="Platform moderation and analytics." />}
      />

      {/* 404 */}
      <Route
        path="*"
        element={<PlaceholderPage title="404 — Page Not Found" description="The page you are looking for does not exist." />}
      />
    </Routes>
  );
}
