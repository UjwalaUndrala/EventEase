
import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { CheckCircle, XCircle, RefreshCw, CalendarDays } from 'lucide-react';

const EventApprovalsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState('');

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/events/pending');
      const data = response.data?.data ?? response.data;

      setEvents(data.events || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load pending events.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleAction = async (id, action) => {
    try {
      setProcessingId(id);
      setError('');

      await api.put(`/admin/events/${id}/${action}`);

      setEvents(prev => prev.filter(event => event._id !== id));

      alert(
        action === 'approve'
          ? 'Event approved and published!'
          : 'Event rejected!'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${action} event.`
      );
    } finally {
      setProcessingId('');
    }
  };

  return (
    <DashboardLayout title="Event Approvals">
      <div className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Event Approvals
            </h1>
            <p className="text-slate-500 mt-1">
              Review events submitted by organizers.
            </p>
          </div>

          <button
            onClick={fetchEvents}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-5">
          <div className="flex items-center gap-3">
            <CalendarDays className="text-blue-600" size={25} />
            <div>
              <p className="text-sm text-slate-500">Pending Events</p>
              <h2 className="text-2xl font-bold">{events.length}</h2>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-50 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <CalendarDays className="mx-auto text-slate-400 mb-3" size={35} />
            <h3 className="font-semibold text-lg">No pending events</h3>
            <p className="text-slate-500 mt-1">
              New event submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map(event => (
              <div
                key={event._id}
                className="bg-white border rounded-xl p-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">
                      {event.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2">
                      {event.description}
                    </p>
                    <p className="text-sm text-slate-600 mt-2">
                      Organizer: {event.organizer?.name || 'Unknown'}
                    </p>
                    <p className="text-sm text-slate-600">
                      College: {event.organizer?.college || 'Not specified'}
                    </p>
                    <p className="text-sm text-slate-600">
                      Date: {event.startDate
                        ? new Date(event.startDate).toLocaleDateString()
                        : 'Not specified'}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Status: {event.status}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleAction(event._id, 'approve')}
                      disabled={processingId === event._id}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={17} />
                      Approve
                    </button>

                    <button
                      onClick={() => handleAction(event._id, 'reject')}
                      disabled={processingId === event._id}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default EventApprovalsPage;
