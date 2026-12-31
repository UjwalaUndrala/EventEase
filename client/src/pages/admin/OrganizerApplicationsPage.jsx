
import React, { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { CheckCircle, XCircle, RefreshCw, Users } from 'lucide-react';

const OrganizerApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingId, setProcessingId] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/admin/organizers/pending');
      const data = response.data?.data ?? response.data;

      setApplications(data.organizers || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load organizer applications.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleAction = async (id, action) => {
    try {
      setProcessingId(id);
      setError('');

      await api.put(`/admin/organizers/${id}/${action}`);

      setApplications(prev => prev.filter(item => item._id !== id));

      alert(
        action === 'approve'
          ? 'Organizer application approved!'
          : 'Organizer application rejected!'
      );
    } catch (err) {
      setError(
        err.response?.data?.message || `Unable to ${action} application.`
      );
    } finally {
      setProcessingId('');
    }
  };

  return (
    <DashboardLayout title="Organizer Applications">
      <div className="space-y-6">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Organizer Applications
            </h1>
            <p className="text-slate-500 mt-1">
              Review and verify student organizer applications.
            </p>
          </div>

          <button
            onClick={fetchApplications}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-5">
          <div className="flex items-center gap-3">
            <Users className="text-blue-600" size={25} />
            <div>
              <p className="text-sm text-slate-500">Pending Applications</p>
              <h2 className="text-2xl font-bold">{applications.length}</h2>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-lg bg-red-50 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading applications...</p>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-xl border p-10 text-center">
            <Users className="mx-auto text-slate-400 mb-3" size={35} />
            <h3 className="font-semibold text-lg">No pending applications</h3>
            <p className="text-slate-500 mt-1">
              New student applications will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {applications.map(item => (
              <div
                key={item._id}
                className="bg-white border rounded-xl p-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">
                      {item.name}
                    </h3>
                    <p className="text-sm text-slate-500">{item.email}</p>
                    <p className="text-sm text-slate-600 mt-2">
                      College: {item.college}
                    </p>
                    <p className="text-sm text-slate-600">
                      Organization: {item.organizerApplication?.organizationName}
                    </p>
                    <p className="text-sm text-slate-600">
                      Designation: {item.organizerApplication?.designation}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      Applied: {
                        item.organizerApplication?.appliedAt
                          ? new Date(item.organizerApplication.appliedAt).toLocaleDateString()
                          : 'Not specified'
                      }
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleAction(item._id, 'approve')}
                      disabled={processingId === item._id}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                    >
                      <CheckCircle size={17} />
                      Approve
                    </button>

                    <button
                      onClick={() => handleAction(item._id, 'reject')}
                      disabled={processingId === item._id}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default OrganizerApplicationsPage;
