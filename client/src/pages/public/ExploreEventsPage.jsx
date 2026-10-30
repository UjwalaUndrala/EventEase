import React, { useState, useEffect } from 'react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import DashboardLayout from '../../components/layout/DashboardLayout';
import EventCard from '../../components/events/EventCard';
import EventDetailsModal from '../../components/common/EventDetailsModal';
import { Search, Filter, Loader2, Compass } from 'lucide-react';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { useLocation } from 'react-router-dom';

const categories = [
  { id: 'all', label: 'All Categories' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'coding', label: 'Coding' },
  { id: 'symposium', label: 'Symposiums' },
  { id: 'cultural', label: 'Cultural' },
  { id: 'webinar', label: 'Webinars' }
];

const ExploreEventsPage = () => {
  const location = useLocation();
  const isDashboardView = location.pathname.startsWith('/dashboard');

  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('all');
  const [college, setCollege] = useState('');

  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (category !== 'all') params.category = category;
      if (mode !== 'all') params.mode = mode;
      if (search.trim()) params.search = search.trim();
      if (college.trim()) params.college = college.trim();

      const [evRes, regRes] = await Promise.all([
        eventService.getEvents(params),
        registrationService.getMyRegistrations().catch(() => ({ data: { registrations: [] } }))
      ]);

      setEvents(evRes.data?.events || []);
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
  }, [category, mode]);

  const content = (
    <div className="space-y-6">
      {/* Search & Filter Controls */}
      <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by title, keywords or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadData()}
              className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Filter by College..."
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadData()}
              className="text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-44"
            />

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">All Modes</option>
              <option value="offline">In-Person (Offline)</option>
              <option value="online">Online / Virtual</option>
              <option value="hybrid">Hybrid</option>
            </select>

            <button
              onClick={loadData}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm shrink-0"
            >
              Search
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                category === c.id
                  ? 'bg-slate-900 text-white shadow-sm font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="py-20 flex justify-center items-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm max-w-md mx-auto">
          <Compass className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 mb-1">No Matching Events Found</h3>
          <p className="text-xs text-slate-400 mb-4">
            Try adjusting your search criteria or resetting filters to see all available campus events.
          </p>
          <button
            onClick={() => {
              setCategory('all');
              setSearch('');
              setCollege('');
              setMode('all');
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <EventCard
              key={ev._id}
              event={ev}
              onSelect={(event) => setSelectedEvent(event)}
              isRegistered={registeredIds.includes(ev._id)}
            />
          ))}
        </div>
      )}

      {/* Event Details & Registration Modal */}
      <EventDetailsModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
        isRegistered={selectedEvent && registeredIds.includes(selectedEvent._id)}
        onRegistrationSuccess={loadData}
      />
    </div>
  );

  if (isDashboardView) {
    return <DashboardLayout title="Explore Events">{content}</DashboardLayout>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <PublicNavbar />
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-black text-slate-900">Explore Campus Events</h1>
          <p className="text-xs text-slate-500">Discover and register for inter-college events</p>
        </div>
        {content}
      </main>
    </div>
  );
};

export default ExploreEventsPage;
