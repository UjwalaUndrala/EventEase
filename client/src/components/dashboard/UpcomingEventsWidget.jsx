import React from 'react';
import { Calendar, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { CategoryBadge } from '../common/Badge';
import { Link } from 'react-router-dom';

const UpcomingEventsWidget = ({ events = [], onSelectEvent, registeredEventIds = [] }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">Upcoming Events</h3>
          <p className="text-xs text-slate-400 font-medium">Discover top collegiate happenings this month</p>
        </div>
        <Link
          to="/dashboard/explore"
          className="text-xs font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
        >
          Explore All <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.slice(0, 3).map((event) => {
          const isRegistered = registeredEventIds.includes(event._id);
          return (
            <div
              key={event._id}
              className="border border-slate-100 rounded-2xl overflow-hidden hover:border-blue-200 hover:shadow-md transition-all flex flex-col justify-between group bg-slate-50/30"
            >
              <div>
                <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                  <img
                    src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80'}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <CategoryBadge category={event.category} />
                  </div>
                  {isRegistered && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500 text-white shadow-sm">
                      Enrolled
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block mb-1">
                    {event.college}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-2">
                    {event.title}
                  </h4>

                  <div className="space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>
                        {new Date(event.startDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{event.venue?.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  onClick={() => onSelectEvent(event)}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-white hover:bg-blue-600 hover:text-white text-slate-800 border border-slate-200 transition-colors shadow-sm flex items-center justify-center gap-1.5"
                >
                  <span>View Details</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UpcomingEventsWidget;
