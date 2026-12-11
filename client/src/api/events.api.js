import apiClient from './client';

export const listEvents = async (params = {}) => {
  const { data } = await apiClient.get('/org/events', { params });
  return data.data;
};

export const createEvent = async (payload) => {
  const { data } = await apiClient.post('/org/events', payload);
  return data.data;
};

export const getEvent = async (eventId) => {
  const { data } = await apiClient.get(`/org/events/${eventId}`);
  return data.data;
};

export const updateEvent = async (eventId, payload) => {
  const { data } = await apiClient.put(`/org/events/${eventId}`, payload);
  return data.data;
};

export const uploadEventMedia = async (eventId, formData) => {
  const { data } = await apiClient.post(`/org/events/${eventId}/media`, formData);
  return data.data;
};

export const updateEventStatus = async (eventId, action) => {
  const { data } = await apiClient.patch(`/org/events/${eventId}/status`, { action });
  return data.data;
};

export const deleteEvent = async (eventId) => {
  const { data } = await apiClient.delete(`/org/events/${eventId}`);
  return data.data;
};
