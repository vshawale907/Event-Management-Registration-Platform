import apiClient from './client';

export const adminLogin = async (credentials) => {
  const { data } = await apiClient.post('/admin/auth/login', credentials);
  return data.data;
};

export const getAdminStats = async () => {
  const { data } = await apiClient.get('/admin/stats');
  return data.data;
};

export const listAdminOrgs = async (params = {}) => {
  const { data } = await apiClient.get('/admin/orgs', { params });
  return data.data;
};

export const setOrgActive = async (orgId, isActive) => {
  const { data } = await apiClient.patch(`/admin/orgs/${orgId}/active`, {
    isActive,
  });
  return data.data;
};

export const listAdminEvents = async (params = {}) => {
  const { data } = await apiClient.get('/admin/events', { params });
  return data.data;
};

export const setEventTakedown = async (eventId, isTakenDown) => {
  const { data } = await apiClient.patch(`/admin/events/${eventId}/takedown`, {
    isTakenDown,
  });
  return data.data;
};
