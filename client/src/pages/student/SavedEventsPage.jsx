import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import EventCard from '../../components/events/EventCard';
import EventDetailsModal from '../../components/common/EventDetailsModal';
import { Bookmark, Compass, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { Link } from 'react-router-dom';

const SavedEventsPage = () => {
  const { savedEvents } = useAuth();
  const [allEvents, setAllEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eventsRes, regRes] = await Promise.all([
        eventService.getEvents({ limit: 50 }),
        registrationService.getMyRegistrations().catch(() => ({ data: { registrations: [] } }))
      ]);

      setAllEvents(eventsRes.data?.events || []);
      const regs = regRes.data?.registrations || [];
      setRegisteredIds(regs.filter((r) => r.status !== 'cancelled').map((r) => r.event?._id));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const savedList = allEvents.filter((ev) => savedEvents.includes(ev._id));

  return (
    <DashboardLayout title="Saved Events">
      <div className="space-y-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Your Bookmarked Events</h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Events you have saved for later review and registration
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
            {savedList.length} Saved
          </span>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : savedList.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-3">
              <Bookmark className="w-6 h-6 fill-current" />
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-1">No Saved Events</h3>
            <p className="text-xs text-slate-400 mb-6">
              Click the bookmark icon on any event card across the platform to save it here for quick access.
            </p>
            <Link
              to="/dashboard/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
            >
              <Compass className="w-4 h-4" />
              <span>Browse Events</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedList.map((ev) => (
              <EventCard
                key={ev._id}
                event={ev}
                onSelect={(event) => setSelectedEvent(event)}
                isRegistered={registeredIds.includes(ev._id)}
              />
            ))}
          </div>
        )}
      </div>

      <EventDetailsModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
        isRegistered={selectedEvent && registeredIds.includes(selectedEvent._id)}
        onRegistrationSuccess={loadData}
      />
    </DashboardLayout>
  );
};

export default SavedEventsPage;
