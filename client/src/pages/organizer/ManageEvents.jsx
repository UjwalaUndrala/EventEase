import React, { useState } from 'react';
import { Trash2, Edit, CheckCircle, XCircle, Clock } from 'lucide-react';
import organizerService from '../../services/organizerService';
import EditEventModal from './EditEventModal';
import ParticipantsModal from './ParticipantsModal';
import { Users } from 'lucide-react';

const ManageEvents = ({ events, loading, refresh }) => {
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [viewingEvent, setViewingEvent] = useState(null);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    setDeletingId(id);
    try {
      await organizerService.deleteEvent(id);
      await refresh();
    } catch (err) {
      console.error('Delete failed', err);
    } finally {
      setDeletingId(null);
    }
  };

  const statusLabel = (status) => {
    switch (status) {
      case 'draft':
        return <span className="px-2 py-0.5 bg-gray-200 text-gray-800 rounded">Draft</span>;
      case 'pending':
        return <span className="px-2 py-0.5 bg-yellow-200 text-yellow-800 rounded">Pending</span>;
      case 'published':
        return <span className="px-2 py-0.5 bg-green-200 text-green-800 rounded">Published</span>;
      case 'rejected':
        return <span className="px-2 py-0.5 bg-red-200 text-red-800 rounded">Rejected</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 bg-indigo-200 text-indigo-800 rounded">Cancelled</span>;
      case 'completed':
        return <span className="px-2 py-0.5 bg-purple-200 text-purple-800 rounded">Completed</span>;
      default:
        return <span>{status}</span>;
    }
  };

  if (loading) {
    return <p className="text-center py-4">Loading events…</p>;
  }

  if (!events || events.length === 0) {
    return <p className="text-center py-4">No events found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Title</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Category</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Start</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">End</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
            <th className="px-4 py-2 text-center text-sm font-medium text-gray-700">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {events.map((ev) => (
            <tr key={ev._id}>
              <td className="px-4 py-2 text-sm text-gray-800">{ev.title}</td>
              <td className="px-4 py-2 text-sm text-gray-600">{ev.category}</td>
              <td className="px-4 py-2 text-sm text-gray-600">
                {ev.startDate ? new Date(ev.startDate).toLocaleString() : ''}
              </td>
              <td className="px-4 py-2 text-sm text-gray-600">
                {ev.endDate ? new Date(ev.endDate).toLocaleString() : ''}
              </td>
              <td className="px-4 py-2 text-sm">{statusLabel(ev.status)}</td>
              <td className="px-4 py-2 text-center space-x-2">
                {ev.status === 'pending' && (
                  <>
                    <button
                      onClick={() => setEditingEvent(ev)}
                      className="p-1 text-blue-600 hover:text-blue-800"
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(ev._id)}
                      disabled={deletingId === ev._id}
                      className="p-1 text-red-600 hover:text-red-800"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
                {ev.status === 'published' && (
                  <CheckCircle size={16} className="text-green-600 inline" title="Published" />
                )}
                {ev.status === 'rejected' && (
                  <XCircle size={16} className="text-red-600 inline" title="Rejected" />
                )}
                {ev.status === 'pending' && (
                  <Clock size={16} className="text-yellow-600 inline" title="Pending" />
                )}
                {ev.status === 'published' && (
                  <button
                    onClick={() => setViewingEvent(ev)}
                    className="p-1 text-purple-600 hover:text-purple-800"
                    title="View Participants"
                  >
                    <Users size={18} />
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Edit modal */}
      {editingEvent && (
        <EditEventModal
          isOpen={!!editingEvent}
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSaved={async () => {
            await refresh();
            setEditingEvent(null);
          }}
        />
      )}
      {viewingEvent && (
        <ParticipantsModal
          event={viewingEvent}
          onClose={() => setViewingEvent(null)}
        />
      )}
    </div>
  );
};

export default ManageEvents;
