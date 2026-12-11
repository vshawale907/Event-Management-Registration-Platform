import apiClient from './client';

export const getForm = async (eventId) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/form`);
  return data.data;
};

export const updateForm = async (eventId, fields) => {
  const { data } = await apiClient.put(`/org/events/${eventId}/form`, { fields });
  return data.data;
};
