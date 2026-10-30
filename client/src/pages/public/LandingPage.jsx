import React, { useState, useEffect } from 'react';
import PublicNavbar from '../../components/layout/PublicNavbar';
import EventCard from '../../components/events/EventCard';
import EventDetailsModal from '../../components/common/EventDetailsModal';
import { 
  Search, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Award, 
  Users, 
  ArrowRight, 
  ShieldCheck, 
  Compass, 
  Laptop,
  CheckCircle2
} from 'lucide-react';
import { eventService } from '../../services/eventService';
import { registrationService } from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const categories = [
  { id: 'all', label: 'All Events' },
  { id: 'hackathon', label: 'Hackathons' },
  { id: 'workshop', label: 'Workshops' },
  { id: 'coding', label: 'Coding Contests' },
  { id: 'symposium', label: 'Symposiums' },
  { id: 'cultural', label: 'Cultural Fests' },
  { id: 'webinar', label: 'Webinars' }
];

const LandingPage = () => {
  const { isAuthenticated, loginAsDemoStudent } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [registeredIds, setRegisteredIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const [res, regRes] = await Promise.all([
        eventService.getEvents(params),
        registrationService.getMyRegistrations().catch(() => ({ data: { registrations: [] } }))
      ]);

      setEvents(res.data?.events || []);
      const regs = regRes.data?.registrations || [];
      setRegisteredIds(regs.filter((r) => r.status !== 'cancelled').map((r) => r.event?._id));
    } catch (err) {
      console.error('Failed to load landing events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadEvents();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-brand-500 selection:text-white">
      {/* Indigo/Violet Navbar */}
      <PublicNavbar />

      <main>
        {/* Photographic Hero Section */}
        <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
          {/* Subtle Ambient Background Gradients */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-tr from-brand-600/25 via-accent-600/20 to-pink-600/10 blur-[130px] rounded-full pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Headlines & CTA */}
              <div className="lg:col-span-7 text-left space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-semibold backdrop-blur-md">
                  <Sparkles className="w-4 h-4 text-brand-400" />
                  <span>The Central Hub for Multi-College Events</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
                  Discover Campus Events,{' '}
                  <span className="bg-gradient-to-r from-brand-400 via-indigo-200 to-accent-400 bg-clip-text text-transparent">
                    Hackathons & Workshops.
                  </span>
                </h1>

                <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl">
                  Connect with collegiate competitions, tech symposiums, coding battles, and cultural fests across premier universities with unified one-click registrations.
                </p>

                {/* Instant Search Bar */}
                <form
                  onSubmit={handleSearchSubmit}
                  className="bg-slate-900/90 p-2 rounded-2xl border border-indigo-900/60 shadow-2xl backdrop-blur-md flex flex-col sm:flex-row gap-2 max-w-xl"
                >
                  <div className="flex-1 flex items-center px-3 relative">
                    <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search events, colleges, or topics..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none py-2"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white text-xs font-bold transition-all shadow-lg shadow-brand-500/25 active:scale-95"
                  >
                    Find Events
                  </button>
                </form>

                {/* Quick Platform Metrics */}
                <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-800/80 max-w-lg">
                  <div>
                    <span className="text-2xl font-black text-white">50+</span>
                    <p className="text-xs text-slate-400 font-medium">Partner Colleges</p>
                  </div>
                  <div>
                    <span className="text-2xl font-black text-brand-400">100%</span>
                    <p className="text-xs text-slate-400 font-medium">Verified Events</p>
                  </div>
                  <div>
                    <span className="text-2xl font-black text-accent-400">Digital</span>
                    <p className="text-xs text-slate-400 font-medium">Instant E-Tickets</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Photographic Montage */}
              <div className="lg:col-span-5 relative">
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  {/* Primary Large Image */}
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-indigo-900/50">
                    <img
                      src="https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&auto=format&fit=crop&q=80"
                      alt="College Hackathon"
                      className="w-full h-80 sm:h-96 object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
                    
                    {/* Floating Info Pill */}
                    <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-white/10 shadow-xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400">Featured Contest</span>
                          <h4 className="text-sm font-bold text-white">HackNova National 2026</h4>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                          ₹1.5L Prize Pool
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Secondary Overlapping Card */}
                  <div className="hidden sm:flex items-center gap-3 absolute -bottom-6 -left-6 p-4 rounded-2xl bg-slate-900/90 border border-indigo-800/80 shadow-2xl backdrop-blur-md">
                    <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center font-bold">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">Guaranteed Certificates</p>
                      <p className="text-[10px] text-slate-400">Directly on attendance</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter Section */}
        <section id="categories" className="py-8 bg-slate-900/40 border-y border-indigo-950/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none justify-start lg:justify-center">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    selectedCategory === cat.id
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-500/30'
                      : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Events Section */}
        <section className="py-16 bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
                  Live Opportunities
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  Featured Campus Events
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Verified college hackathons, technical workshops, and cultural symposiums
                </p>
              </div>

              <Link
                to="/explore"
                className="inline-flex items-center gap-2 text-xs font-bold text-brand-400 hover:text-brand-300 transition-colors"
              >
                <span>Browse All {events.length} Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-80 bg-slate-900/60 rounded-2xl animate-pulse border border-slate-800" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="bg-slate-900/40 rounded-3xl p-12 text-center border border-slate-800 max-w-md mx-auto">
                <Compass className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-white mb-1">No Events Found</h3>
                <p className="text-xs text-slate-400 mb-4">
                  No published events match the selected category. Try selecting another filter.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onSelect={(ev) => setSelectedEvent(ev)}
                    isRegistered={registeredIds.includes(event._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 bg-slate-900/60 border-t border-indigo-950/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-400">
              Streamlined Experience
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 mb-12">
              How EventEase Works
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-slate-900/80 p-8 rounded-2xl border border-indigo-950 shadow-xl text-left">
                <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center font-black text-lg mb-4 border border-brand-500/20">
                  1
                </div>
                <h3 className="text-base font-bold text-white mb-2">Explore & Filter</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Search through events by college, category, or attendance mode. Compare dates, deadlines, and prize pools.
                </p>
              </div>

              <div className="bg-slate-900/80 p-8 rounded-2xl border border-indigo-950 shadow-xl text-left">
                <div className="w-12 h-12 rounded-2xl bg-accent-500/10 text-accent-400 flex items-center justify-center font-black text-lg mb-4 border border-accent-500/20">
                  2
                </div>
                <h3 className="text-base font-bold text-white mb-2">Instant E-Ticket Pass</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Register with 1-click. Receive a verified alphanumeric digital ticket with venue details and schedule.
                </p>
              </div>

              <div className="bg-slate-900/80 p-8 rounded-2xl border border-indigo-950 shadow-xl text-left">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-black text-lg mb-4 border border-emerald-500/20">
                  3
                </div>
                <h3 className="text-base font-bold text-white mb-2">Attend & Track Metrics</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Manage all registrations in your royal-blue student dashboard, analyze trends, and verify attendance.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-indigo-950/80 bg-slate-950 py-10 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-brand-600 flex items-center justify-center text-white text-xs font-bold">
              EE
            </div>
            <span className="font-bold text-slate-300">EventEase Platform</span>
            <span>• College Event Discovery & Management</span>
          </div>

          <p>© 2026 EventEase. Local MongoDB Community Server.</p>
        </div>
      </footer>

      {/* Event Details & Registration Modal */}
      <EventDetailsModal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        event={selectedEvent}
        isRegistered={selectedEvent && registeredIds.includes(selectedEvent._id)}
        onRegistrationSuccess={loadEvents}
      />
    </div>
  );
};

export default LandingPage;
