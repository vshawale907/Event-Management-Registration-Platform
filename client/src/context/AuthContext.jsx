import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, authApi } from '../api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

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
