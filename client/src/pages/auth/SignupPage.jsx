import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ImagePlus, Trash2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { getErrorMessage, getFieldErrors } from '../../api';
import {
  validateImageFile,
  validateSignupField,
  validateSignupForm,
} from '../../utils/validators';
import { Button, Input, Textarea } from '../../components/ui';

export default function SignupPage() {
  const { signup } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    description: '',
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (formError) {
      setFormError('');
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    const message = validateSignupField(name, value);
    if (message) {
      setFieldErrors((prev) => ({ ...prev, [name]: message }));
    }
  };

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const fileError = validateImageFile(file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, logo: fileError }));
      event.target.value = '';
      return;
    }

    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    if (fieldErrors.logo) {
      setFieldErrors((prev) => ({ ...prev, logo: '' }));
    }
  };

  const handleRemoveLogo = () => {
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const validationErrors = validateSignupForm(values, logoFile);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', values.name.trim());
      formData.append('email', values.email.trim());
      if (values.phone.trim()) {
        formData.append('phone', values.phone.trim());
      }
      formData.append('password', values.password);
      if (values.description.trim()) {
        formData.append('description', values.description.trim());
      }
      if (logoFile) {
        formData.append('logo', logoFile);
      }

      await signup(formData);
      toast.success('Organization account created!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const mapped = getFieldErrors(error);
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      }
      setFormError(getErrorMessage(error, 'Failed to create account'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-surface p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-ink">Create organization account</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Sign up to publish events and manage free registrations.
        </p>
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {formError}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Organization Name"
          name="name"
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Acme Tech Collective"
          required
          error={fieldErrors.name}
        />

        <Input
          label="Email Address"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="events@acme.org"
          required
          error={fieldErrors.email}
        />

        <Input
          label="Phone Number"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="+91 9876543210"
          error={fieldErrors.phone}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Password <span className="text-red-600">*</span>
          </label>
          <div className="relative">
            <Input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="At least 8 characters"
              error={fieldErrors.password}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-2.5 text-ink-subtle hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <Textarea
          label="Organization Description"
          name="description"
          rows={3}
          value={values.description}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Tell attendees what your organization hosts..."
          error={fieldErrors.description}
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Organization Logo <span className="text-xs text-ink-subtle">(optional)</span>
          </label>
          {logoPreview ? (
            <div className="flex items-center gap-4 rounded-xl border border-surface-border bg-surface-muted p-3">
              <img
                src={logoPreview}
                alt="Organization logo preview"
                className="h-14 w-14 rounded-lg border border-surface-border bg-white object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">
                  {logoFile?.name}
                </p>
                <p className="text-xs text-ink-subtle">
                  {logoFile ? `${Math.round(logoFile.size / 1024)} KB` : ''}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemoveLogo}
                leftIcon={<Trash2 className="h-4 w-4" />}
              >
                Remove
              </Button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-surface-muted px-4 py-5 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
              <ImagePlus className="h-6 w-6 text-brand-600" />
              <span className="mt-2 text-sm font-medium text-ink">
                Click to upload logo
              </span>
              <span className="mt-0.5 text-xs text-ink-subtle">
                PNG, JPG, WebP or GIF up to 5 MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleLogoChange}
                className="sr-only"
              />
            </label>
          )}
          {fieldErrors.logo && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {fieldErrors.logo}
            </p>
          )}
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={submitting}
          className="mt-2"
        >
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}
