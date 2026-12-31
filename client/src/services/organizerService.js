
import api from './api';

const organizerService = {
  getStats: async () => {
    const response = await api.get('/organizers/dashboard/stats');
    return response.data?.data ?? response.data;
  },

  getEvents: async () => {
    const response = await api.get('/organizers/events');
    const data = response.data?.data ?? response.data;
    return data.events || [];
  },

  createEvent: async (payload) => {
    const response = await api.post('/events', payload);
    return response.data?.data ?? response.data;
  },

  updateEvent: async (id, payload) => {
    const response = await api.put(`/events/${id}`, payload);
    return response.data?.data ?? response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  getParticipants: async (eventId) => {
    const response = await api.get(`/registrations/event/${eventId}`);
    return response.data?.data ?? response.data;
  },

  checkInParticipant: async (ticketCode) => {
    const response = await api.put(
      `/registrations/${encodeURIComponent(ticketCode)}/checkin`
    );
    return response.data?.data ?? response.data;
  }
};

export default organizerService;
