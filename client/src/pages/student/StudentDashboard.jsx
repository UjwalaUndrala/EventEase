import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import StatCard from '../../components/dashboard/StatCard';
import RegistrationTrendsChart from '../../components/dashboard/RegistrationTrendsChart';
import CategoryDistributionChart from '../../components/dashboard/CategoryDistributionChart';
import RecentRegistrationsTable from '../../components/dashboard/RecentRegistrationsTable';
import UpcomingEventsWidget from '../../components/dashboard/UpcomingEventsWidget';
import TicketModal from '../../components/common/TicketModal';
import EventDetailsModal from '../../components/common/EventDetailsModal';
import { 
  Ticket, 
  CalendarClock, 
  CheckCircle, 
  Bookmark, 
  Loader2, 
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { registrationService } from '../../services/registrationService';
import { eventService } from '../../services/eventService';

const StudentDashboard = () => {
  const { user, isAuthenticated, savedEvents, loginAsDemoStudent } = useAuth();
  
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch public events
      const eventsRes = await eventService.getEvents({ limit: 12 });
      const fetchedEvents = eventsRes.data?.events || [];
      setEvents(fetchedEvents);

      // 2. Fetch student registrations if authenticated
      if (isAuthenticated) {
        const regRes = await registrationService.getMyRegistrations();
        setRegistrations(regRes.data?.registrations || []);
      } else {
        setRegistrations([]);
      }
    } catch (err) {
      console.error('Error fetching student dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [isAuthenticated]);

  // Derived statistics
  const totalRegistrations = registrations.length;
  
  const upcomingRegistrations = registrations.filter((r) => {
    const eventDate = r.event?.startDate ? new Date(r.event.startDate) : null;
    return eventDate && eventDate > new Date() && r.status === 'confirmed';
  }).length;

  const completedEvents = registrations.filter((r) => {
    const eventDate = r.event?.startDate ? new Date(r.event.startDate) : null;
    return (eventDate && eventDate <= new Date()) || r.status === 'attended';
  }).length;

  const savedCount = savedEvents.length;

  // Registered event IDs set for quick lookup
  const registeredEventIds = registrations
    .filter((r) => r.status !== 'cancelled')
    .map((r) => r.event?._id);

  // Compute registration trends across months from real registrations
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendCounts = {};
  
  registrations.forEach((r) => {
    const d = new Date(r.registrationDate || r.createdAt);
    const monthKey = monthNames[d.getMonth()];
    trendCounts[monthKey] = (trendCounts[monthKey] || 0) + 1;
  });

  const trendsData = Object.keys(trendCounts).length > 0 
    ? Object.keys(trendCounts).map((k) => ({ name: k, registrations: trendCounts[k] }))
    : [
        { name: 'Aug', registrations: 1 },
        { name: 'Sep', registrations: 2 },
        { name: 'Oct', registrations: 3 },
        { name: 'Nov', registrations: 2 }
      ];

  // Category distribution from registered events
  const categoryCounts = {};
  registrations.forEach((r) => {
    const cat = r.event?.category || 'other';
    const formatted = cat.charAt(0).toUpperCase() + cat.slice(1);
    categoryCounts[formatted] = (categoryCounts[formatted] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryCounts).length > 0
    ? Object.keys(categoryCounts).map((k) => ({ name: k, value: categoryCounts[k] }))
    : [
        { name: 'Hackathon', value: 2 },
        { name: 'Workshop', value: 1 },
        { name: 'Coding', value: 1 }
      ];

  return (
    <DashboardLayout title="Student Dashboard">
      <div className="space-y-5 sm:space-y-8 w-full min-w-0">
        {/* Unauthenticated Demo Banner Notice */}
        {!isAuthenticated && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl p-4 sm:p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <div className="flex items-center gap-2 font-black text-sm sm:text-base mb-0.5">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 shrink-0" />
                <span>Viewing in Guest Preview Mode</span>
              </div>
              <p className="text-[11px] sm:text-xs text-blue-100 max-w-xl leading-relaxed">
                Sign in to manage your real registrations, download passes, and track personal attendance metrics.
              </p>
            </div>
            <button
              onClick={loginAsDemoStudent}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white text-blue-600 font-bold text-xs hover:bg-blue-50 transition-all shadow-md shrink-0 active:scale-95 text-center"
            >
              Sign In as Demo Student
            </button>
          </div>
        )}

        {/* Section A: Statistics Cards - 2-Column Responsive Grid on Mobile */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <StatCard
            title="Total Registrations"
            value={totalRegistrations}
            icon={Ticket}
            theme="blue"
            change={totalRegistrations > 0 ? '+100%' : null}
            trend="up"
            subtitle="Campus enrollments"
          />

          <StatCard
            title="Upcoming Events"
            value={upcomingRegistrations || (events.length > 0 ? events.length : 0)}
            icon={CalendarClock}
            theme="emerald"
            subtitle="Scheduled sessions"
          />

          <StatCard
            title="Completed Events"
            value={completedEvents}
            icon={CheckCircle}
            theme="purple"
            subtitle="Verified attendance"
          />

          <StatCard
            title="Saved Events"
            value={savedCount}
            icon={Bookmark}
            theme="amber"
            subtitle="Bookmarked events"
          />
        </div>

        {/* Section B: Analytics Charts Grid - Stacks Cleanly on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 w-full min-w-0">
          <div className="lg:col-span-2 min-w-0">
            <RegistrationTrendsChart data={trendsData} />
          </div>
          <div className="min-w-0">
            <CategoryDistributionChart categoriesData={categoryChartData} />
          </div>
        </div>

        {/* Section C: Recent Registrations Table / Mobile Cards */}
        <div className="w-full min-w-0">
          <RecentRegistrationsTable
            registrations={registrations}
            onSelectRegistration={(reg) => setSelectedTicket(reg)}
          />
        </div>

        {/* Section D: Upcoming Events Grid */}
        <div className="w-full min-w-0">
          <UpcomingEventsWidget
            events={events}
            registeredEventIds={registeredEventIds}
            onSelectEvent={(ev) => setSelectedEvent(ev)}
          />
        </div>
      </div>

      {/* Ticket Pass Modal */}
      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        registration={selectedTicket}
      />

      {/* Event Details & Registration Modal */}
      <EventDetailsModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
        isRegistered={selectedEvent && registeredEventIds.includes(selectedEvent._id)}
        onRegistrationSuccess={() => {
          fetchDashboardData();
        }}
      />
    </DashboardLayout>
  );
};

export default StudentDashboard;
