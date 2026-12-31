
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { eventService } from '../../services/eventService';
import EventDetailsModal from '../../components/common/EventDetailsModal';

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadEvent = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await eventService.getEventById(id);

        const eventData =
          response?.data?.event ??
          response?.data?.data?.event ??
          response?.data?.data ??
          response?.data ??
          response?.event ??
          response;

        if (!eventData || !eventData._id) {
          throw new Error('Event not found.');
        }

        setEvent(eventData);
      } catch (err) {
        console.error('Failed to load event:', err);
        setError(
          err.response?.data?.message ||
          err.message ||
          'Unable to load this event.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-600 font-medium">
          Loading event details...
        </p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-6">
        <h2 className="text-xl font-bold text-slate-800">
          Event Not Found
        </h2>

        <p className="text-slate-500 text-center">
          {error || 'This event may no longer be available.'}
        </p>

        <button
          onClick={() => navigate('/explore')}
          className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700"
        >
          Explore Events
        </button>
      </div>
    );
  }

  return (
    <EventDetailsModal
      isOpen={true}
      onClose={() => navigate('/explore')}
      event={event}
      isRegistered={false}
    />
  );
};

export default EventDetailsPage;
