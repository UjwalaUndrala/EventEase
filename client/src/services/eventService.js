import api from './api';

export const eventService = {
  // Get events with optional filters (search, category, college, mode, page, limit)
  getEvents: async (params = {}) => {
    const response = await api.get('/events', { params });
    return response.data;
  },

  // Get single event by ID
  getEventById: async (id) => {
    const response = await api.get(`/events/${id}`);
    return response.data;
  }
};
