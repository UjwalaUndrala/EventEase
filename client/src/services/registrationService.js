import api from './api';

export const registrationService = {
  // Register logged-in student for an event
  registerForEvent: async (eventId) => {
    const response = await api.post('/registrations', { eventId });
    return response.data;
  },

  // Get all registrations for logged-in student
  getMyRegistrations: async () => {
    const response = await api.get('/registrations/my');
    return response.data;
  },

  // Cancel an existing registration
  cancelRegistration: async (registrationId) => {
    const response = await api.put(`/registrations/${registrationId}/cancel`);
    return response.data;
  }
};
