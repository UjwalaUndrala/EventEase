import React from 'react';
import Modal from './Modal';
import { Calendar, MapPin, QrCode, Printer, CheckCircle, Ticket, Building, User } from 'lucide-react';
import { CategoryBadge, StatusBadge } from './Badge';

const TicketModal = ({ isOpen, onClose, registration }) => {
  if (!registration) return null;

  const event = registration.event || {};
  const student = registration.studentSnapshot || {};

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Event E-Ticket & Pass" maxWidth="max-w-xl">
      <div className="space-y-6">
        {/* Pass Card Container */}
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-6 shadow-sm relative overflow-hidden">
          {/* Top Decorative Header */}
          <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                EE
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold">EventPass Verified</span>
                <p className="text-sm font-bold text-slate-800">EventEase College Platform</p>
              </div>
            </div>
            <StatusBadge status={registration.status} />
          </div>

          {/* Event Info */}
          <div className="mb-5">
            <div className="mb-2">
              <CategoryBadge category={event.category} />
            </div>
            <h4 className="text-xl font-extrabold text-slate-900 leading-tight mb-2">
              {event.title}
            </h4>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Host: <strong className="text-slate-800">{event.college}</strong></span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  {new Date(event.startDate).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })} • {new Date(event.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{event.venue?.location || 'Campus Auditorium'} {event.venue?.address ? `(${event.venue.address})` : ''}</span>
              </div>
            </div>
          </div>

          {/* Perforated divider */}
          <div className="relative my-4">
            <div className="border-t border-dashed border-slate-300" />
            <div className="absolute -left-9 -top-3 w-6 h-6 rounded-full bg-slate-900" />
            <div className="absolute -right-9 -top-3 w-6 h-6 rounded-full bg-slate-900" />
          </div>

          {/* Attendee Info & Barcode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-2">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Attendee Details</span>
              <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {student.name}
              </p>
              <p className="text-xs text-slate-500">{student.email}</p>
              <p className="text-xs text-slate-500">{student.college}</p>
              {student.department && <p className="text-[11px] text-slate-400">{student.department}</p>}
            </div>

            <div className="bg-slate-100/80 p-3 rounded-xl border border-slate-200 text-center flex flex-col items-center justify-center">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-1">Ticket Reference</span>
              <div className="font-mono text-base font-black tracking-wider text-blue-700 bg-white px-3 py-1 rounded-md border border-blue-200 w-full shadow-sm">
                {registration.ticketCode}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium mt-1.5">
                <CheckCircle className="w-3 h-3" />
                <span>Confirmed & Verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 active:scale-95 transition-all"
          >
            <Printer className="w-4 h-4" />
            Print Pass
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default TicketModal;
