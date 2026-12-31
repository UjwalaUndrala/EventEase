
import React, { useEffect, useState } from 'react';
import { X, Users, RefreshCw, Search, CheckCircle } from 'lucide-react';
import organizerService from '../../services/organizerService';

const ParticipantsModal = ({ event, onClose }) => {
  const [participants, setParticipants] = useState([]);
  const [capacity, setCapacity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [processing, setProcessing] = useState('');

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await organizerService.getParticipants(event._id);

      setParticipants(data.participants || []);
      setCapacity(data.capacity || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load participants.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [event._id]);

  const handleCheckIn = async (ticketCode) => {
    try {
      setProcessing(ticketCode);
      setError('');

      await organizerService.checkInParticipant(ticketCode);

      await fetchParticipants();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to check in participant.'
      );
    } finally {
      setProcessing('');
    }
  };

  const filteredParticipants = participants.filter((item) => {
    const name =
      item.student?.name || item.studentSnapshot?.name || '';

    const email =
      item.student?.email || item.studentSnapshot?.email || '';

    return (
      name.toLowerCase().includes(search.toLowerCase()) ||
      email.toLowerCase().includes(search.toLowerCase()) ||
      item.ticketCode?.toLowerCase().includes(search.toLowerCase())
    );
  });

  const confirmed = participants.filter(
    item => item.status === 'confirmed'
  ).length;

  const attended = participants.filter(
    item => item.status === 'attended'
  ).length;

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">

        <div className="flex justify-between items-center p-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div>
            <h2 className="text-xl font-bold">Event Participants</h2>
            <p className="text-sm text-indigo-100 mt-1">
              {event.title}
            </p>
          </div>

          <button onClick={onClose} aria-label="Close">
            <X size={25} />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto">

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-blue-50 rounded-xl">
              <p className="text-sm text-slate-500">Total Registered</p>
              <h3 className="text-2xl font-bold">
                {participants.length}
              </h3>
            </div>

            <div className="p-4 bg-green-50 rounded-xl">
              <p className="text-sm text-slate-500">Confirmed</p>
              <h3 className="text-2xl font-bold">{confirmed}</h3>
            </div>

            <div className="p-4 bg-purple-50 rounded-xl">
              <p className="text-sm text-slate-500">Attended</p>
              <h3 className="text-2xl font-bold">{attended}</h3>
            </div>

            <div className="p-4 bg-orange-50 rounded-xl">
              <p className="text-sm text-slate-500">Capacity</p>
              <h3 className="text-2xl font-bold">{capacity}</h3>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 justify-between">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="absolute left-3 top-3 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, email or ticket..."
                className="w-full border rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              onClick={fetchParticipants}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-center py-8 text-slate-500">
              Loading participants...
            </p>
          ) : filteredParticipants.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <Users className="mx-auto mb-3" size={35} />
              No participants found.
            </div>
          ) : (
            <div className="overflow-x-auto border rounded-xl">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3 text-left">Student</th>
                    <th className="p-3 text-left">College</th>
                    <th className="p-3 text-left">Ticket Code</th>
                    <th className="p-3 text-left">Status</th>
                    <th className="p-3 text-left">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredParticipants.map(item => {
                    const name =
                      item.student?.name ||
                      item.studentSnapshot?.name ||
                      'Unknown';

                    const email =
                      item.student?.email ||
                      item.studentSnapshot?.email ||
                      'Not available';

                    const college =
                      item.student?.college ||
                      item.studentSnapshot?.college ||
                      'Not available';

                    return (
                      <tr key={item._id}>
                        <td className="p-3">
                          <p className="font-semibold">{name}</p>
                          <p className="text-xs text-slate-500">{email}</p>
                        </td>

                        <td className="p-3">{college}</td>

                        <td className="p-3 font-mono text-xs">
                          {item.ticketCode}
                        </td>

                        <td className="p-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            item.status === 'attended'
                              ? 'bg-green-100 text-green-700'
                              : item.status === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {item.status}
                          </span>
                        </td>

                        <td className="p-3">
                          {item.status === 'confirmed' ? (
                            <button
                              onClick={() => handleCheckIn(item.ticketCode)}
                              disabled={processing === item.ticketCode}
                              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              <CheckCircle size={15} />
                              {processing === item.ticketCode
                                ? 'Checking...'
                                : 'Check In'}
                            </button>
                          ) : item.status === 'attended' ? (
                            <span className="text-green-600 font-medium">
                              Checked In
                            </span>
                          ) : (
                            <span className="text-slate-400">Cancelled</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ParticipantsModal;
