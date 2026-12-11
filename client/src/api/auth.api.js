import apiClient from './client';

export const signup = async (formData) => {
  const { data } = await apiClient.post('/auth/signup', formData);
  return data.data;
};

export const login = async (credentials) => {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data.data;
};

export const logout = async () => {
  const { data } = await apiClient.post('/auth/logout');
  return data.data;
};

export const getMe = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data;
};

export const getHealth = async () => {
  const { data } = await apiClient.get('/health');
  return data.data;
};
