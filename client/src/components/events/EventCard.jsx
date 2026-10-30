import React from 'react';
import { Calendar, MapPin, Users, Bookmark, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CategoryBadge, ModeBadge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';

const EventCard = ({ event, onSelect, isRegistered = false }) => {
  const { isEventSaved, toggleSaveEvent } = useAuth();
  const saved = isEventSaved(event._id);

  const isFull = event.registeredCount >= event.capacity;
  const remaining = Math.max(0, event.capacity - event.registeredCount);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden group w-full min-w-0">
      {/* Top Banner & Badges */}
      <div>
        <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-slate-100">
          <img
            src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />

          {/* Badges */}
          <div className="absolute top-2.5 sm:top-3 left-2.5 sm:left-3 flex gap-1.5 flex-wrap max-w-[80%]">
            <CategoryBadge category={event.category} />
            <ModeBadge mode={event.venue?.mode} />
          </div>

          {/* Bookmark Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSaveEvent(event._id);
            }}
            className={`absolute top-2.5 sm:top-3 right-2.5 sm:right-3 p-2 rounded-full backdrop-blur-md transition-colors active:scale-90 ${
              saved
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white/80 text-slate-700 hover:bg-white hover:text-amber-500'
            }`}
            aria-label={saved ? 'Remove bookmark' : 'Bookmark event'}
          >
            <Bookmark className="w-3.5 h-3.5 fill-current" />
          </button>

          {/* Registered Badge overlay if already enrolled */}
          {isRegistered && (
            <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[11px] sm:text-xs font-bold shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Registered</span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1 truncate">
            {event.college}
          </p>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 mb-1.5">
            {event.title}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3 sm:mb-4">
            {event.shortDescription || event.description}
          </p>

          {/* Metadata info */}
          <div className="space-y-1.5 sm:space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="truncate">
                {new Date(event.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="truncate">{event.venue?.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 border-t border-slate-50 bg-slate-50/40 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10px] sm:text-[11px] text-slate-400 font-medium block">Spots Left</span>
          <p className={`text-xs font-bold truncate ${isFull ? 'text-rose-600' : 'text-slate-800'}`}>
            {isFull ? 'Full' : `${remaining} / ${event.capacity}`}
          </p>
        </div>

        <button
          onClick={() => onSelect(event)}
          className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 sm:py-2.5 rounded-xl bg-slate-900 text-white hover:bg-blue-600 transition-all active:scale-95 shadow-sm shrink-0"
        >
          <span>View Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export default EventCard;
