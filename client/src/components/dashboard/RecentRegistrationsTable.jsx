import React from 'react';
import { Calendar, Ticket, ArrowUpRight, Clock, Building } from 'lucide-react';
import { StatusBadge, CategoryBadge } from '../common/Badge';
import { Link } from 'react-router-dom';

const RecentRegistrationsTable = ({ registrations = [], onSelectRegistration }) => {
  if (!registrations || registrations.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm text-center">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
          <Ticket className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-slate-800 mb-1">No Registrations Yet</h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
          You haven't registered for any events yet. Explore upcoming hackathons, workshops, and symposiums.
        </p>
        <Link
          to="/dashboard/explore"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-sm active:scale-95"
        >
          <span>Discover Events</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900">Recent Registrations</h3>
          <p className="text-[11px] sm:text-xs text-slate-400 font-medium">Your most recent event enrollments and ticket passes</p>
        </div>
        <Link
          to="/dashboard/registrations"
          className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
        >
          View All <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* MOBILE VIEW: Stacked Responsive Registration Cards (block md:hidden) */}
      <div className="block md:hidden divide-y divide-slate-100">
        {registrations.slice(0, 5).map((reg) => {
          const event = reg.event || {};
          return (
            <div key={reg._id} className="p-4 space-y-3 hover:bg-slate-50/50 transition-colors">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                    <img
                      src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=120&auto=format&fit=crop&q=80'}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2">
                      {event.title || 'Event Name'}
                    </h4>
                    <p className="text-[11px] text-blue-600 font-semibold truncate mt-0.5">
                      {event.college || 'Host College'}
                    </p>
                  </div>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={reg.status} />
                </div>
              </div>

              {/* Dates & Metadata */}
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Registration Date</span>
                  <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>
                      {new Date(reg.registrationDate || reg.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Event Date</span>
                  <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                    <Calendar className="w-3 h-3 text-blue-500 shrink-0" />
                    <span className="truncate">
                      {event.startDate
                        ? new Date(event.startDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric'
                          })
                        : 'TBD'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between pt-1">
                <span className="font-mono text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                  {reg.ticketCode}
                </span>

                <button
                  onClick={() => onSelectRegistration(reg)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 active:scale-95 transition-all shadow-sm"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>View Pass</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* DESKTOP/TABLET VIEW: Wide Table (hidden md:block) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase tracking-wider font-bold text-[11px]">
              <th className="py-3 px-6">Event Details</th>
              <th className="py-3 px-4">Registration Date</th>
              <th className="py-3 px-4">Event Date</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-6 text-right">Pass / Ticket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {registrations.slice(0, 5).map((reg) => {
              const event = reg.event || {};
              return (
                <tr key={reg._id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-100">
                        <img
                          src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=100&auto=format&fit=crop&q=80'}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="max-w-[200px] lg:max-w-xs">
                        <p className="font-bold text-slate-900 truncate">{event.title || 'Event'}</p>
                        <p className="text-[11px] text-slate-400 truncate">{event.college || 'College'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-slate-600">
                    {new Date(reg.registrationDate || reg.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </td>
                  <td className="py-4 px-4 text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      <span>
                        {event.startDate
                          ? new Date(event.startDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })
                          : 'TBD'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={reg.status} />
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => onSelectRegistration(reg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white transition-colors border border-blue-100 active:scale-95"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      <span>Pass</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentRegistrationsTable;
