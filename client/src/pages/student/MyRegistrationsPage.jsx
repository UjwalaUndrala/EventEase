
import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import TicketModal from '../../components/common/TicketModal';
import { StatusBadge, CategoryBadge } from '../../components/common/Badge';
import {
  Ticket,
  Calendar,
  MapPin,
  XCircle,
  Loader2,
  AlertCircle,
  Download
} from 'lucide-react';
import { registrationService } from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../../services/api';

const MyRegistrationsPage = () => {
  const { isAuthenticated, loginAsDemoStudent } = useAuth();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchRegistrations = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const res = await registrationService.getMyRegistrations();
      setRegistrations(res.data?.registrations || []);
    } catch (err) {
      toast.error('Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [isAuthenticated]);

  const handleCancelRegistration = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this registration? Your seat will be released.'
      )
    ) {
      return;
    }

    setCancellingId(id);

    try {
      await registrationService.cancelRegistration(id);
      toast.success('Registration cancelled. Seat capacity released.');
      await fetchRegistrations();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Failed to cancel registration.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadCertificate = async (registrationId) => {
    try {
      setDownloadingId(registrationId);

      const response = await api.get(
        `/registrations/${registrationId}/certificate`,
        { responseType: 'blob' }
      );

      const blob = new Blob([response.data], {
        type: 'application/pdf'
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `EventEase-Certificate-${registrationId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      toast.success('Certificate downloaded successfully!');
    } catch (error) {
      toast.error('Failed to download certificate.');
      console.error('Certificate download error:', error);
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredRegistrations = registrations.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  return (
    <DashboardLayout title="My Registrations">
      <div className="space-y-6">

        {/* Header & Filter Tabs */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Registered Events & Passes
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-1">
              Access your digital e-tickets and manage attendance status
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl text-xs font-semibold">
            {['all', 'confirmed', 'attended', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Unauthenticated View */}
        {!isAuthenticated ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto">
            <Ticket className="w-12 h-12 text-blue-500 mx-auto mb-3" />

            <h3 className="text-base font-bold text-slate-900 mb-1">
              Sign In to View Registrations
            </h3>

            <p className="text-xs text-slate-400 mb-6">
              Connect with your student credentials or use demo mode to view ticket codes.
            </p>

            <button
              onClick={loginAsDemoStudent}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20"
            >
              Sign In as Demo Student
            </button>
          </div>
        ) : loading ? (
          <div className="py-20 flex justify-center items-center">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100 shadow-sm">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />

            <h4 className="text-sm font-bold text-slate-800">
              No {filter !== 'all' ? filter : ''} registrations found
            </h4>

            <p className="text-xs text-slate-400 mt-1">
              Explore campus events to register for upcoming hackathons and workshops.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredRegistrations.map((reg) => {
              const event = reg.event || {};
              const isCancelled = reg.status === 'cancelled';

              return (
                <div
                  key={reg._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <CategoryBadge category={event.category} />
                      <StatusBadge status={reg.status} />
                    </div>

                    <h3 className="text-base font-bold text-slate-900 line-clamp-1 mb-1">
                      {event.title}
                    </h3>

                    <p className="text-xs font-semibold text-blue-600 mb-3">
                      {event.college}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />

                        <span>
                          {event.startDate
                            ? new Date(event.startDate).toLocaleDateString(
                                'en-US',
                                {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric'
                                }
                              )
                            : 'TBD'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span className="truncate">
                          {event.venue?.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-50 pt-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Ticket Code
                      </span>

                      <span className="font-mono text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {reg.ticketCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">

                      {/* Certificate button only for attended students */}
                      {reg.status === 'attended' && (
                        <button
                          onClick={() => handleDownloadCertificate(reg._id)}
                          disabled={downloadingId === reg._id}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all disabled:opacity-50"
                        >
                          {downloadingId === reg._id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}

                          <span>Certificate</span>
                        </button>
                      )}

                      {!isCancelled && (
                        <button
                          onClick={() => handleCancelRegistration(reg._id)}
                          disabled={cancellingId === reg._id}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Cancel Registration"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedTicket(reg)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all active:scale-95"
                      >
                        <Ticket className="w-3.5 h-3.5" />
                        <span>View Pass</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TicketModal
        isOpen={!!selectedTicket}
        onClose={() => setSelectedTicket(null)}
        registration={selectedTicket}
      />
    </DashboardLayout>
  );
};

export default MyRegistrationsPage;
