import apiClient from './client';
import { API_BASE_URL } from '../utils/assets';

export const getPublicEvent = async (slug) => {
  const { data } = await apiClient.get(`/public/events/${slug}`);
  return data.data;
};

export const registerForEvent = async (slug, payload) => {
  const { data } = await apiClient.post(`/public/events/${slug}/register`, payload);
  return data.data;
};

export const getRegistration = async (registrationId) => {
  const { data } = await apiClient.get(`/public/registrations/${registrationId}`);
  return data.data;
};

export const getTicketQrUrl = (registrationId) => {
  return `${API_BASE_URL}/public/registrations/${encodeURIComponent(registrationId)}/ticket`;
};
