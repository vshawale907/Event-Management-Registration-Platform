import apiClient from './client';

export const getEventStats = async (eventId) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/stats`);
  return data.data;
};

export const getEventTimeline = async (eventId, params = {}) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/stats/timeline`, {
    params,
  });
  return data.data;
};

export const listParticipants = async (eventId, params = {}) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/participants`, {
    params,
  });
  return data.data;
};

export const getParticipantDetail = async (eventId, regId) => {
  const { data } = await apiClient.get(
    `/org/events/${eventId}/participants/${regId}`
  );
  return data.data;
};

export const exportParticipantsCsv = async (eventId, params = {}) => {
  const response = await apiClient.get(
    `/org/events/${eventId}/participants/export`,
    {
      params,
      responseType: 'blob',
    }
  );
  return response;
};
