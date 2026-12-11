import apiClient from './client';

export const getLanding = async (eventId) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/landing`);
  return data.data;
};

export const updateLanding = async (eventId, payload) => {
  const { data } = await apiClient.put(`/org/events/${eventId}/landing`, payload);
  return data.data;
};
