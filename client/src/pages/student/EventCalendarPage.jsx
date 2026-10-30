import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Calendar, ChevronLeft, ChevronRight, Clock, MapPin, Ticket } from 'lucide-react';
import { registrationService } from '../../services/registrationService';
import { eventService } from '../../services/eventService';
import { CategoryBadge, StatusBadge } from '../../components/common/Badge';
import TicketModal from '../../components/common/TicketModal';

const EventCalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [evRes, regRes] = await Promise.all([
          eventService.getEvents({ limit: 50 }),
          registrationService.getMyRegistrations().catch(() => ({ data: { registrations: [] } }))
        ]);
        setEvents(evRes.data?.events || []);
        setRegistrations(regRes.data?.registrations || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Find events on a specific day
  const getEventsForDay = (day) => {
    return events.filter((ev) => {
      const d = new Date(ev.startDate);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  return (
    <DashboardLayout title="Event Calendar">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Calendar Grid */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {monthNames[month]} {year}
              </h2>
              <p className="text-xs text-slate-400">Scheduled college events & hackathons</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 uppercase mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Calendar Days */}
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-20 bg-slate-50/40 rounded-xl" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayEvents = getEventsForDay(day);
              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <div
                  key={`day-${day}`}
                  className={`h-20 p-1.5 rounded-xl border flex flex-col justify-between transition-colors ${
                    isToday
                      ? 'border-blue-500 bg-blue-50/20'
                      : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isToday ? 'bg-blue-600 text-white' : 'text-slate-700'
                    }`}
                  >
                    {day}
                  </span>

                  <div className="space-y-1 overflow-hidden">
                    {dayEvents.slice(0, 1).map((ev) => (
                      <div
                        key={ev._id}
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100/80 text-blue-800 truncate"
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 1 && (
                      <span className="text-[9px] font-bold text-slate-400 block text-right">
                        +{dayEvents.length - 1} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar Schedule List */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">Your Schedule</h3>
            <p className="text-xs text-slate-400 mb-4">Confirmed event entries</p>

            {registrations.filter((r) => r.status === 'confirmed').length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No active upcoming events scheduled.</p>
            ) : (
              <div className="space-y-3">
                {registrations
                  .filter((r) => r.status === 'confirmed')
                  .slice(0, 4)
                  .map((reg) => (
                    <div
                      key={reg._id}
                      className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white transition-colors"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <CategoryBadge category={reg.event?.category} />
                        <span className="text-[10px] font-bold text-blue-600">
                          {reg.ticketCode}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                        {reg.event?.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {reg.event?.startDate
                          ? new Date(reg.event.startDate).toLocaleDateString()
                          : 'TBD'}
                      </p>
                      <button
                        onClick={() => setSelectedTicket(reg)}
                        className="mt-2 text-[11px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        <Ticket className="w-3 h-3" /> View E-Ticket
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        registration={selectedTicket}
      />
    </DashboardLayout>
  );
};

export default EventCalendarPage;
