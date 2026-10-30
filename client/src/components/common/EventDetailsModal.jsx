import React, { useState } from 'react';
import Modal from './Modal';
import { 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Trophy, 
  ShieldAlert, 
  Mail, 
  Phone, 
  Bookmark, 
  CheckCircle2, 
  Sparkles,
  Building
} from 'lucide-react';
import { CategoryBadge, ModeBadge } from './Badge';
import { registrationService } from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const EventDetailsModal = ({ isOpen, onClose, event, isRegistered = false, onRegistrationSuccess }) => {
  const { isAuthenticated, isEventSaved, toggleSaveEvent, loginAsDemoStudent } = useAuth();
  const [registering, setRegistering] = useState(false);

  if (!event) return null;

  const saved = isEventSaved(event._id);
  const isFull = event.registeredCount >= event.capacity;
  const isExpired = new Date(event.registrationDeadline) < new Date();
  const remainingSeats = Math.max(0, event.capacity - event.registeredCount);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in or use demo login to register for events.');
      return;
    }

    setRegistering(true);
    try {
      const res = await registrationService.registerForEvent(event._id);
      toast.success(res.message || 'Registration confirmed! E-ticket generated.');
      if (onRegistrationSuccess) {
        onRegistrationSuccess(res.data?.registration);
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete registration.');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Event Details" maxWidth="max-w-3xl">
      <div className="space-y-6">
        {/* Banner with Tags */}
        <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-slate-200">
          <img
            src={event.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
          
          <div className="absolute top-4 left-4 flex gap-2">
            <CategoryBadge category={event.category} />
            <ModeBadge mode={event.venue?.mode} />
          </div>

          <button
            onClick={() => toggleSaveEvent(event._id)}
            className={`absolute top-4 right-4 p-2.5 rounded-full backdrop-blur-md transition-all ${
              saved 
                ? 'bg-amber-500 text-white shadow-md' 
                : 'bg-white/80 text-slate-700 hover:bg-white hover:text-amber-500'
            }`}
            title={saved ? 'Remove from saved' : 'Save event'}
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 text-xs text-slate-200 mb-1">
              <Building className="w-3.5 h-3.5" />
              <span>{event.college}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
              {event.title}
            </h2>
          </div>
        </div>

        {/* Overview Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs">
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-blue-600 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Event Date</p>
              <p className="text-slate-600">
                {new Date(event.startDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-rose-500 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Venue / Location</p>
              <p className="text-slate-600 truncate max-w-[180px]">{event.venue?.location}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Users className="w-4 h-4 text-emerald-600 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900">Capacity & Seats</p>
              <p className="text-slate-600">
                {remainingSeats > 0 ? `${remainingSeats} spots left` : 'Sold Out'} ({event.registeredCount}/{event.capacity})
              </p>
            </div>
          </div>
        </div>

        {/* Capacity Bar */}
        <div>
          <div className="flex justify-between text-xs font-medium text-slate-500 mb-1.5">
            <span>Registration Progress</span>
            <span>{Math.round((event.registeredCount / event.capacity) * 100)}% Filled</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFull ? 'bg-rose-500' : 'bg-blue-600'
              }`}
              style={{ width: `${Math.min(100, (event.registeredCount / event.capacity) * 100)}%` }}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">About This Event</h4>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
            {event.description}
          </p>
        </div>

        {/* Prizes Section (if any) */}
        {event.prizes && event.prizes.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              Prizes & Rewards
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {event.prizes.map((p, idx) => (
                <div key={idx} className="bg-amber-50/60 border border-amber-200/60 p-2.5 rounded-lg text-xs flex items-center justify-between">
                  <span className="font-bold text-amber-900">{p.position}</span>
                  <span className="text-amber-800">{p.reward}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Rules Section (if any) */}
        {event.rules && event.rules.length > 0 && (
          <div>
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-blue-500" />
              Guidelines & Rules
            </h4>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-600">
              {event.rules.map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer Registration Bar */}
        <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            <span className="block">Deadline: <strong>{new Date(event.registrationDeadline).toLocaleDateString()}</strong></span>
            <span>Fee: <strong>{event.registrationFee === 0 ? 'Free Entry' : `₹${event.registrationFee}`}</strong></span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors w-full sm:w-auto"
            >
              Cancel
            </button>

            {isRegistered ? (
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 w-full sm:w-auto justify-center">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Already Registered
              </div>
            ) : isFull ? (
              <button
                disabled
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-slate-200 text-slate-500 cursor-not-allowed w-full sm:w-auto"
              >
                Seats Full
              </button>
            ) : isExpired ? (
              <button
                disabled
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-rose-100 text-rose-600 cursor-not-allowed w-full sm:w-auto"
              >
                Registration Closed
              </button>
            ) : !isAuthenticated ? (
              <button
                onClick={loginAsDemoStudent}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95 transition-all w-full sm:w-auto justify-center"
              >
                <Sparkles className="w-4 h-4" />
                Demo Sign In & Register
              </button>
            ) : (
              <button
                onClick={handleRegister}
                disabled={registering}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50 w-full sm:w-auto justify-center"
              >
                {registering ? 'Confirming...' : 'Register Now'}
              </button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default EventDetailsModal;
