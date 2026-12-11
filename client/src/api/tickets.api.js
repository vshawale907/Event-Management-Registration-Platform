import apiClient from './client';

export const listTickets = async (eventId) => {
  const { data } = await apiClient.get(`/org/events/${eventId}/tickets`);
  return data.data;
};

export const createTicket = async (eventId, payload) => {
  const { data } = await apiClient.post(`/org/events/${eventId}/tickets`, payload);
  return data.data;
};

export const updateTicket = async (eventId, ticketId, payload) => {
  const { data } = await apiClient.put(
    `/org/events/${eventId}/tickets/${ticketId}`,
    payload
  );
  return data.data;
};

export const deleteTicket = async (eventId, ticketId) => {
  const { data } = await apiClient.delete(
    `/org/events/${eventId}/tickets/${ticketId}`
  );
  return data.data;
};
