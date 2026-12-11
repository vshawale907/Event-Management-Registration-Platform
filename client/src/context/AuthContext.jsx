import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { adminApi, authApi } from '../api';
import useToast from '../hooks/useToast';

export const AuthContext = createContext(null);

const IGNORED_401_PATHS = [
  '/auth/me',
  '/auth/login',
  '/auth/signup',
  '/admin/auth/login',
];

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();

  const orgRef = useRef(organization);
  const handlingExpiryRef = useRef(false);

  useEffect(() => {
    orgRef.current = organization;
    if (organization) {
      handlingExpiryRef.current = false;
    }
  }, [organization]);

  const restoreSession = useCallback(async () => {
    setLoading(true);
    try {
      const data = await authApi.getMe();
      setOrganization(data.organization || null);
    } catch {
      setOrganization(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    const handleUnauthorized = (event) => {
      const url = event.detail?.url || '';
      if (IGNORED_401_PATHS.some((path) => url.includes(path))) {
        return;
      }

      if (!orgRef.current || handlingExpiryRef.current) {
        return;
      }

      handlingExpiryRef.current = true;
      const wasAdmin =
        orgRef.current.role === 'admin' ||
        location.pathname.startsWith('/admin');

      setOrganization(null);
      toast.warning('Your session has expired. Please sign in again.');

      navigate(wasAdmin ? '/admin/login' : '/login', {
        replace: true,
        state: { from: location, sessionExpired: true },
      });
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, [location, navigate, toast]);

  const signup = useCallback(async (formData) => {
    const data = await authApi.signup(formData);
    setOrganization(data.organization);
    return data.organization;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    setOrganization(data.organization);
    return data.organization;
  }, []);

  const adminLogin = useCallback(async (credentials) => {
    const data = await adminApi.adminLogin(credentials);
    setOrganization(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setOrganization(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      organization,
      loading,
      isAuthenticated: Boolean(organization),
      isAdmin: organization?.role === 'admin',
      setOrganization,
      restoreSession,
      signup,
      login,
      adminLogin,
      logout,
    }),
    [organization, loading, restoreSession, signup, login, adminLogin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
