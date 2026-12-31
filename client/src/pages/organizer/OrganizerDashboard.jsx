// Organizer Dashboard – shows statistics and event management for the logged‑in organizer
import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import { CalendarClock, CheckCircle, XCircle, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import organizerService from '../../services/organizerService';
import ManageEvents from './ManageEvents';
import CreateEventModal from './CreateEventModal';

const OrganizerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalEvents: 0, pending: 0, published: 0, rejected: 0, totalRegistrations: 0 });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const fetchStats = async () => {
    try {
      const data = await organizerService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch organizer stats', err);
    }
  };

  const fetchEvents = async () => {
    try {
      const data = await organizerService.getEvents();
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch organizer events', err);
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchEvents()]);
    setLoading(false);
  };

  useEffect(() => {
    // Guard: ensure we have a logged‑in organizer
    if (user && user.role === 'organizer') {
      refreshAll();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
  const openCreateModal = () => setShowCreate(true);

  window.addEventListener('eventease:create-event', openCreateModal);

  return () => {
    window.removeEventListener('eventease:create-event', openCreateModal);
  };
}, []);

  return (
    <DashboardLayout title="Organizer Dashboard">
      <div className="space-y-6">
        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="Total Events"
            value={stats.totalEvents}
            icon={CalendarClock}
            theme="indigo"
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={CalendarClock}
            theme="yellow"
          />
          <StatCard
            title="Published"
            value={stats.published}
            icon={CheckCircle}
            theme="green"
          />
          <StatCard
            title="Rejected"
            value={stats.rejected}
            icon={XCircle}
            theme="red"
          />
          <StatCard
            title="Registrations"
            value={stats.totalRegistrations}
            icon={Users}
            theme="purple"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end">
          <button
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            onClick={() => setShowCreate(true)}
          >
            + Create Event
          </button>
        </div>

        {/* Event list */}
        <ManageEvents
          events={events}
          loading={loading}
          refresh={refreshAll}
        />
      </div>

      {/* Create modal */}
      <CreateEventModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={refreshAll}
      />
    </DashboardLayout>
  );
};

export default OrganizerDashboard;
