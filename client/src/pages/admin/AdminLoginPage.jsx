import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Shield } from 'lucide-react';
import { getErrorMessage, getFieldErrors } from '../../api';
import { Button, Input } from '../../components/ui';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { validateLoginForm } from '../../utils/validators';

export default function AdminLoginPage() {
  const { adminLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sessionExpired = Boolean(location.state?.sessionExpired);

  const handleChange = (field, value) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setServerError('');
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setServerError('');
    const validationErrors = validateLoginForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      await adminLogin({
        email: values.email.trim(),
        password: values.password,
      });
      toast.success('Signed in as administrator');
      navigate('/admin', { replace: true });
    } catch (err) {
      const mapped = getFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      }
      setServerError(getErrorMessage(err, 'Invalid administrator credentials'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
          <Shield className="h-3.5 w-3.5 text-brand-300" />
          <span>Platform Administration</span>
        </div>
        <h1 className="text-2xl font-bold text-ink">Admin Sign In</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Sign in with a platform administrator account to moderate organizations and events.
        </p>
      </div>

      {sessionExpired && !serverError && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          Your administrator session expired. Please sign in again.
        </div>
      )}

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Admin Email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={(e) => handleChange('email', e.target.value)}
          placeholder="admin@eventplatform.local"
          error={errors.email}
        />

        <Input
          label="Password"
          type="password"
          required
          autoComplete="current-password"
          value={values.password}
          onChange={(e) => handleChange('password', e.target.value)}
          placeholder="Enter admin password"
          error={errors.password}
        />

        <Button type="submit" fullWidth loading={submitting}>
          Sign In to Admin Panel
        </Button>
      </form>

      <p className="text-center text-xs text-ink-muted">
        Looking for organization login?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:underline">
          Go to Organizer Login
        </Link>
      </p>
    </div>
  );
}
